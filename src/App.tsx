/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { CloudSun, Sparkles, MapPin, Loader2, Landmark, RefreshCw, RefreshCcw } from "lucide-react";
import { WeatherData, CitySuggestion, WeatherInsight } from "./types";
import { fetchWeatherData } from "./utils/weatherUtils";
import CitySearch from "./components/CitySearch";
import CurrentWeatherCard from "./components/CurrentWeatherCard";
import ForecastViews from "./components/ForecastViews";
import GeminiInsightPanel from "./components/GeminiInsightPanel";

const DEFAULT_CITY: CitySuggestion = {
  name: "Amsterdam",
  country: "Netherlands",
  latitude: 52.3676,
  longitude: 4.9041,
};

export default function App() {
  const [selectedCity, setSelectedCity] = useState<CitySuggestion>(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [insight, setInsight] = useState<WeatherInsight | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [insightError, setInsightError] = useState<string | null>(null);

  // Function to load All data for a selected city
  const handleLoadWeather = async (city: CitySuggestion) => {
    setIsLoadingWeather(true);
    setWeatherError(null);
    setInsightError(null);
    setWeatherData(null);
    setInsight(null);

    try {
      // 1. Fetch meteo weather data directly client-side for zero latency
      const data = await fetchWeatherData(city.name, city.country, city.latitude, city.longitude);
      setWeatherData(data);
      setIsLoadingWeather(false);

      // 2. Trigger AI insights concurrently
      setIsLoadingInsight(true);
      try {
        const response = await fetch("/api/weather/insight", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ weatherData: data }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to generate AI reflections.");
        }

        const insightData: WeatherInsight = await response.json();
        setInsight(insightData);
      } catch (err: any) {
        console.error("AI Insight fetch failure:", err);
        setInsightError(err.message || "Could not retrieve personalized suggestions.");
      } finally {
        setIsLoadingInsight(false);
      }
    } catch (err: any) {
      console.error("Weather fetch failure:", err);
      setWeatherError(err.message || "Failed to download local weather. Please verify connection.");
      setIsLoadingWeather(false);
    }
  };

  // Perform initial fetch
  useEffect(() => {
    handleLoadWeather(selectedCity);
  }, [selectedCity.name, selectedCity.latitude, selectedCity.longitude]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 transition-colors duration-500">
      {/* Visual Accent top ribbon */}
      <div className="h-2 bg-gradient-to-r from-amber-400 via-indigo-600 to-fuchsia-500 w-full"></div>

      {/* Primary Container / Wrapper */}
      <main className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-8">
        
        {/* Header Block with Premium Typography */}
        <header id="app-header" className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-tr from-indigo-500 to-violet-600 text-white rounded-2xl shadow-lg shadow-indigo-500/20 shrink-0">
              <CloudSun className="w-8 h-8 stroke-[1.5]" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
                Atmosphere <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent font-medium text-lg px-2 py-0.5 bg-slate-100 rounded-lg">AI</span>
              </h1>
              <p className="text-xs text-slate-400 font-bold tracking-widest uppercase mt-0.5">
                Precision Weather & Lifestyle companion
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 self-start md:self-auto">
            <a 
              href="https://open-meteo.com/" 
              target="_blank" 
              rel="noreferrer" 
              className="text-[10px] font-bold text-slate-400 hover:text-slate-600 transition bg-slate-100 hover:bg-slate-200/60 px-3 py-1.5 rounded-lg uppercase tracking-wider shrink-0"
            >
              Data by Open-Meteo
            </a>
            <button
              id="refresh-weather-btn"
              onClick={() => handleLoadWeather(selectedCity)}
              disabled={isLoadingWeather}
              title="Refresh Current Forecast"
              className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-700 rounded-xl shadow-sm transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingWeather ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </header>

        {/* Global search system */}
        <div id="search-section" className="relative z-20">
          <CitySearch onSelectCity={setSelectedCity} isLoading={isLoadingWeather} />
        </div>

        {/* Error Notification layout */}
        {weatherError && (
          <div id="weather-error-banner" className="p-6 bg-rose-50 border border-rose-200 rounded-3xl flex items-start gap-4">
            <div className="p-2 bg-rose-100 rounded-xl text-rose-600 font-bold">⚠️</div>
            <div>
              <h3 className="font-extrabold text-rose-900 text-base">Weather forecast error</h3>
              <p className="text-sm font-semibold text-rose-700 mt-1">{weatherError}</p>
              <button
                onClick={() => handleLoadWeather(selectedCity)}
                className="mt-3 px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow transition"
              >
                Retry Request
              </button>
            </div>
          </div>
        )}

        {/* Dynamic Interactive Dashboard Content */}
        <section id="dashboard-content" className="space-y-8">
          
          {isLoadingWeather ? (
            /* Ambient Placeholder skeleton when loading meteorology weather data */
            <div id="weather-skeleton" className="space-y-6">
              <div className="w-full h-80 bg-slate-100 animate-pulse rounded-3xl"></div>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="h-44 bg-slate-100 animate-pulse rounded-2xl md:col-span-2"></div>
                <div className="h-44 bg-slate-100 animate-pulse rounded-2xl"></div>
              </div>
            </div>
          ) : (
            weatherData && (
              <div id="active-forecast-dashboard" className="transition-opacity duration-300 space-y-8 animate-fade-in">
                
                {/* 1. Main bento: Hero condition & bento stats */}
                <CurrentWeatherCard
                  city={weatherData.city}
                  country={weatherData.country}
                  current={weatherData.current}
                  daily={weatherData.daily}
                />

                {/* 2. Personalized Gemini weather companion panel */}
                <GeminiInsightPanel
                  insight={insight}
                  isLoading={isLoadingInsight}
                  error={insightError}
                />

                {/* 3. Hourly & 7-Day Forecast Tabs views */}
                <ForecastViews
                  hourly={weatherData.hourly}
                  daily={weatherData.daily}
                />

              </div>
            )
          )}
        </section>

        {/* Aesthetic pairing of subtle disclaimer footer */}
        <footer id="dashboard-footer" className="text-center pt-8 border-t border-slate-200/60 pb-4">
          <p className="text-xs font-semibold text-slate-400">
            © 2026 Atmosphere AI. Powered securely by Gemini LLMs. Built offline-capable with client geopoint feeds.
          </p>
        </footer>

      </main>
    </div>
  );
}
