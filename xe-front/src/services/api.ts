import type { AutocompleteResult, Property } from "../types";

const API_BASE_URL = "http://localhost:3001/api";

export async function fetchAutocomplete(
  input: string,
): Promise<AutocompleteResult[]> {
  // if (input.length < 3) {
  //   return [];
  // }

  const response = await fetch(
    `${API_BASE_URL}/autocomplete?input=${encodeURIComponent(input)}`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch autocomplete results");
  }

  return response.json();
}

export async function createProperty(
  data: Omit<Property, "id" | "createdAt">,
): Promise<{ message: string; id: number }> {
  const response = await fetch(`${API_BASE_URL}/properties`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(
      error.errors?.join(", ") || error.error || "Failed to create property",
    );
  }

  return response.json();
}

export async function fetchProperties(): Promise<Property[]> {
  const response = await fetch(`${API_BASE_URL}/properties`);

  if (!response.ok) {
    throw new Error("Failed to fetch properties");
  }

  return response.json();
}

export async function fetchProperty(id: number): Promise<Property> {
  const response = await fetch(`${API_BASE_URL}/properties/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch property");
  }

  return response.json();
}
