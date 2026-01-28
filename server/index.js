import express from "express";
import cors from "cors";
import NodeCache from "node-cache";
import Database from "better-sqlite3";

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Cache for autocomplete results (TTL: 10 minutes)
const autocompleteCache = new NodeCache({ stdTTL: 600 });

// Initialize SQLite database
const db = new Database("properties.db");

// Create properties table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    area TEXT NOT NULL,
    placeId TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// ============================================
// AUTOCOMPLETE ENDPOINT (with caching)
// ============================================
app.get("/api/autocomplete", async (req, res) => {
  const { input } = req.query;

  if (!input || input.length < 3) {
    return res
      .status(400)
      .json({ error: "Input must be at least 3 characters" });
  }

  // Check cache first
  const cacheKey = input.toLowerCase();
  const cachedResult = autocompleteCache.get(cacheKey);

  if (cachedResult) {
    console.log(`Cache hit for: ${input}`);
    return res.json(cachedResult);
  }

  // Fetch from external API
  try {
    const apiUrl = `https://oapaiqtgkr6wfbum252tswprwa0ausnb.lambda-url.eu-central-1.on.aws/?input=${encodeURIComponent(input)}`;
    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }

    const data = await response.json();

    // Store in cache
    autocompleteCache.set(cacheKey, data);
    console.log(`Cache miss, fetched and cached: ${input}`);

    res.json(data);
  } catch (error) {
    console.error("Autocomplete API error:", error.message);
    res.status(500).json({ error: "Failed to fetch autocomplete results" });
  }
});

// ============================================
// PROPERTIES ENDPOINTS
// ============================================

// Create a new property ad
app.post("/api/properties", (req, res) => {
  const { title, type, area, placeId, price, description } = req.body;

  // Validation
  const errors = [];

  if (!title || title.trim() === "") {
    errors.push("Title is required");
  } else if (title.length > 155) {
    errors.push("Title must be 155 characters or less");
  }

  if (!type || !["rent", "buy", "exchange", "donation"].includes(type)) {
    errors.push("Type must be one of: rent, buy, exchange, donation");
  }

  if (!area || area.trim() === "") {
    errors.push("Area is required");
  }

  if (!placeId || placeId.trim() === "") {
    errors.push("Place ID is required (select an area from autocomplete)");
  }

  if (!price || isNaN(price) || price <= 0) {
    errors.push("Price must be a positive number");
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  // Insert into database
  try {
    const stmt = db.prepare(`
      INSERT INTO properties (title, type, area, placeId, price, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      title.trim(),
      type,
      area.trim(),
      placeId,
      price,
      description?.trim() || null,
    );

    res.status(201).json({
      message: "Property ad created successfully",
      id: result.lastInsertRowid,
    });
  } catch (error) {
    console.error("Database error:", error.message);
    res.status(500).json({ error: "Failed to save property ad" });
  }
});

// Get all property ads
app.get("/api/properties", (_, res) => {
  try {
    const stmt = db.prepare("SELECT * FROM properties ORDER BY createdAt DESC");
    const properties = stmt.all();
    res.json(properties);
  } catch (error) {
    console.error("Database error:", error.message);
    res.status(500).json({ error: "Failed to fetch properties" });
  }
});

// Get a single property ad
app.get("/api/properties/:id", (req, res) => {
  const { id } = req.params;

  try {
    const stmt = db.prepare("SELECT * FROM properties WHERE id = ?");
    const property = stmt.get(id);

    if (!property) {
      return res.status(404).json({ error: "Property not found" });
    }

    res.json(property);
  } catch (error) {
    console.error("Database error:", error.message);
    res.status(500).json({ error: "Failed to fetch property" });
  }
});

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log("Available endpoints:");
  console.log("  GET  /api/autocomplete?input=<query>");
  console.log("  POST /api/properties");
  console.log("  GET  /api/properties");
  console.log("  GET  /api/properties/:id");
});
