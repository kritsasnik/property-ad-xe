export interface AutocompleteResult {
  placeId: string;
  mainText: string;
  secondaryText: string;
}

export interface Property {
  id: number;
  title: string;
  type: 'rent' | 'buy' | 'exchange' | 'donation';
  area: string;
  placeId: string;
  price: number;
  description?: string;
  createdAt: string;
}

export interface ApiError {
  error?: string;
  errors?: string[];
}
