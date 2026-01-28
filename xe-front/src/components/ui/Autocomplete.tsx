import { useState, useEffect, useRef, useCallback } from "react";
import debounce from "lodash.debounce";
import { fetchAutocomplete } from "../../services/api";
import type { AutocompleteResult } from "../../types";

interface AutocompleteProps {
  label: string;
  placeholder?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  onSelect: (result: AutocompleteResult) => void;
  required?: boolean;
}

export function Autocomplete({
  label,
  placeholder,
  error,
  value,
  onChange,
  onSelect,
  required,
}: AutocompleteProps) {
  const [results, setResults] = useState<AutocompleteResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced API call
  const debouncedFetch = useCallback(
    debounce(async (query: string) => {
      if (query.length < 3) {
        setResults([]);
        setIsOpen(false);
        return;
      }

      setIsLoading(true);
      setApiError(null);

      try {
        const data = await fetchAutocomplete(query);
        setResults(data);
        setIsOpen(data.length > 0);
      } catch (err) {
        console.error("Autocomplete error:", err);
        setApiError("Failed to fetch suggestions");
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300),
    [],
  );

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      debouncedFetch.cancel();
    };
  }, [debouncedFetch]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    debouncedFetch(newValue);
  };

  const handleSelect = (result: AutocompleteResult) => {
    setIsOpen(false);
    setResults([]);
    onSelect(result);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && results.length > 0 && (
        <ul className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          {results.map((result) => (
            <li
              key={result.placeId}
              onClick={() => handleSelect(result)}
              className="px-3 py-2 cursor-pointer hover:bg-blue-50 border-b border-gray-100 last:border-b-0"
            >
              <div className="font-medium text-gray-800">{result.mainText}</div>
              <div className="text-sm text-gray-500">
                {result.secondaryText}
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Error messages */}
      {apiError && <p className="text-red-500 text-sm mt-1">{apiError}</p>}
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
}
