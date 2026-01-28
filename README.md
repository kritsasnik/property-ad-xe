# XE Property Listings

A property classified ads application.

## Requirements

- Node.js >= 20.19.0 or >= 22.12.0
- npm >= 10

## Project Structure

```
xe-test/
├── xe-front/    # React frontend
├── server/      # Express backend
```

---

# Frontend (xe-front)

React + TypeScript + Vite + Tailwind CSS

## Installation

```bash
cd xe-front
npm install
```

## Run

```bash
npm run dev
```

Runs on: `http://localhost:5173`

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview build |
| `npm run lint` | Run ESLint |

## Tech & Versions

| Package | Version |

| React | 19.2.0 
| TypeScript | 5.9.3 
| Vite | 7.2.4 
| Tailwind CSS | 4.1.18 
| React Hook Form | 5.2.2 
| Zod | 4.3.6 
| Lodash debounce | 4.0.8 

---

# Backend (server)

Express + SQLite

## Installation

```bash
cd server
npm install
```

## Run

```bash
node index.js       # Run server
npm start           # Same as above
npm run dev         # Auto-restart on file changes
```

Runs on: `http://localhost:3001`

## API Endpoints

### Autocomplete

```
GET /api/autocomplete?input=<query>
```

- Minimum 3 characters required
- Results cached for 10 minutes

**Response:**
```json
[
  { "placeId": "abc123", "mainText": "Athens", "secondaryText": "Greece" }
]
```

### Properties

```
GET    /api/properties       # List all
GET    /api/properties/:id   # Get one
POST   /api/properties       # Create
```

**Create Property Body:**
```json
{
  "title": "Modern Apartment",
  "type": "rent | buy | exchange | donation",
  "area": "Athens, Greece",
  "placeId": "abc123",
  "price": 850,
  "description": "Optional"
}
```

**Validation:**
- `title`: required, max 155 chars
- `type`: required, one of rent/buy/exchange/donation
- `area`: required
- `placeId`: required
- `price`: required, positive number

## Database

SQLite file: `server/properties.db`

**Schema:**
```sql
CREATE TABLE properties (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  area TEXT NOT NULL,
  placeId TEXT NOT NULL,
  price REAL NOT NULL,
  description TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

- Auto-created on first run
- To reset: delete `properties.db` and restart

## Tech

- Express
- better-sqlite3
- node-cache (autocomplete caching)
