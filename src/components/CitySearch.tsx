import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, Loader2, Sparkles } from "lucide-react";
import { CitySuggestion } from "../types";
import { fetchCityCoordinates } from "../utils/weatherUtils";

interface CitySearchProps {
  onSelectCity: (city: CitySuggestion) => void;
  isLoading: boolean;
}

const POPULAR_CITIES: CitySuggestion[] = [
  { name: "New York", country: "United States", latitude: 40.7128, longitude: -74.006 },
  { name: "London", country: "United Kingdom", latitude: 51.5074, longitude: -0.1278 },
  { name: "Tokyo", country: "Japan", latitude: 35.6762, longitude: 139.6503 },
  { name: "Sydney", country: "Australia", latitude: -33.8688, longitude: 151.2093 },
  { name: "Paris", country: "France", latitude: 48.8566, longitude: 2.3522 },
  { name: "Cairo", country: "Egypt", latitude: 30.0444, longitude: 31.2357 },
  { name: "Mumbai", country: "India", latitude: 19.076, longitude: 72.8777 },
];

export default function CitySearch({ onSelectCity, isLoading }: CitySearchProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle typing search
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.trim().length > 2) {
        setIsSearching(true);
        const results = await fetchCityCoordinates(query);
        setSuggestions(results);
        setShowDropdown(true);
        setIsSearching(false);
      } else {
        setSuggestions([]);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelect = (city: CitySuggestion) => {
    onSelectCity(city);
    setQuery("");
    setShowDropdown(false);
  };

  return (
    <div id="city-search" className="w-full max-w-2xl mx-auto space-y-4">
      <div ref={dropdownRef} className="relative">
        <div className="relative flex items-center bg-white/70 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500 transition-all duration-300">
          <Search className="absolute left-4 w-5 h-5 text-slate-400" />
          <input
            id="city-search-input"
            type="text"
            className="w-full pl-12 pr-10 py-3.5 bg-transparent rounded-2xl text-slate-800 placeholder-slate-400 outline-none text-base font-medium"
            placeholder="Search any city worldwide (e.g. Amsterdam, Tokyo...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (suggestions.length > 0) setShowDropdown(true);
            }}
          />
          {isSearching && <Loader2 className="absolute right-4 w-5 h-5 text-indigo-500 animate-spin" />}
        </div>

        {/* Suggestion Dropdown */}
        {showDropdown && suggestions.length > 0 && (
          <div
            id="search-suggestions"
            className="absolute z-50 w-full mt-2 bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-150 shadow-xl overflow-hidden max-h-72 overflow-y-auto divide-y divide-slate-100"
          >
            {suggestions.map((city, idx) => (
              <button
                key={`${city.latitude}-${city.longitude}-${idx}`}
                onClick={() => handleSelect(city)}
                className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-all text-left text-slate-700"
              >
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-800">{city.name}</span>
                    {city.admin1 && <span className="text-xs text-slate-400 ml-1">({city.admin1})</span>}
                  </div>
                </div>
                <span className="text-xs font-semibold px-2 py-1 bg-slate-100 text-slate-500 rounded">
                  {city.country}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Popular Cities Chips */}
      <div id="popular-chips" className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-tight mr-1">Popular:</span>
        {POPULAR_CITIES.map((city) => (
          <button
            key={city.name}
            id={`chip-${city.name.toLowerCase().replace(/\s+/g, "-")}`}
            onClick={() => onSelectCity(city)}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/50 backdrop-blur-sm border border-slate-200/50 hover:bg-white hover:border-indigo-500/20 text-slate-700 text-xs font-semibold rounded-full shadow-sm hover:shadow transition-all disabled:opacity-50"
          >
            <MapPin className="w-3 h-3 text-indigo-500" />
            {city.name}
          </button>
        ))}
      </div>
    </div>
  );
}
