import React, { useState, useEffect } from "react";
import { WeatherData, GeocodingResult } from "./types";
import { generateRecommendations } from "./utils/weatherUtils";
import CurrentWeather from "./components/CurrentWeather";
import ForecastGrid from "./components/ForecastGrid";
import WeatherChart from "./components/WeatherChart";
import Recommendations from "./components/Recommendations";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  CloudSun,
  Loader2,
  AlertCircle,
  History,
  Globe2,
  Clock,
  Sparkles,
  ArrowRight,
  ExternalLink,
  BookOpen
} from "lucide-react";

const QUICK_START_CITIES = [
  { name: "New York", country: "United States", code: "US" },
  { name: "Tokyo", country: "Japan", code: "JP" },
  { name: "London", country: "United Kingdom", code: "GB" },
  { name: "Paris", country: "France", code: "FR" },
  { name: "Sydney", country: "Australia", code: "AU" },
  { name: "Singapore", country: "Singapore", code: "SG" },
];

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0); // 0: Geocoding, 1: Forecasting, 2: Compiling recommendations
  const [error, setError] = useState<string | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [searchHistory, setSearchHistory] = useState<GeocodingResult[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Real-time UTC & Local Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Hydrate search history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("weather_intelligence_history");
    if (saved) {
      try {
        setSearchHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Automatically load the first city in history or default to London if empty, to provide instant utility
  useEffect(() => {
    const saved = localStorage.getItem("weather_intelligence_history");
    if (saved) {
      try {
        const history = JSON.parse(saved);
        if (history && history.length > 0) {
          fetchWeatherByResult(history[0]);
          return;
        }
      } catch (e) {
        // Fallback
      }
    }
    // Default to Paris, France if no history
    fetchWeatherByCity("Paris");
  }, []);

  const saveHistory = (newHistory: GeocodingResult[]) => {
    setSearchHistory(newHistory);
    localStorage.setItem("weather_intelligence_history", JSON.stringify(newHistory));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    fetchWeatherByCity(searchQuery);
  };

  const fetchWeatherByCity = async (cityName: string) => {
    setIsLoading(true);
    setLoadingStep(0);
    setError(null);
    try {
      const encodedCity = encodeURIComponent(cityName.trim());
      const geocodingUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodedCity}&count=1&language=en&format=json`;

      const geocodingResponse = await fetch(geocodingUrl);
      if (!geocodingResponse.ok) {
        throw new Error("Failed to contact the geocoding registry database.");
      }

      const geocodingData = await geocodingResponse.json();
      if (!geocodingData.results || geocodingData.results.length === 0) {
        throw new Error("City not found. Please verify the spelling and try again.");
      }

      const result: GeocodingResult = geocodingData.results[0];
      await fetchWeatherByResult(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while fetching meteorological telemetry.");
      setIsLoading(false);
    }
  };

  const fetchWeatherByResult = async (result: GeocodingResult) => {
    setIsLoading(true);
    setLoadingStep(1);
    setError(null);
    try {
      const { latitude, longitude, name, admin1, country, country_code, timezone } = result;
      const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;

      const forecastResponse = await fetch(forecastUrl);
      if (!forecastResponse.ok) {
        throw new Error("Failed to contact the live atmospheric forecast server.");
      }

      const forecastData = await forecastResponse.json();
      setLoadingStep(2);

      // Assemble structured data
      const weatherDataObj: WeatherData = {
        latitude,
        longitude,
        timezone: forecastData.timezone || timezone || "UTC",
        current: forecastData.current_weather,
        daily: forecastData.daily,
        location: {
          name,
          admin1,
          country,
          countryCode: country_code,
        },
      };

      // Slight delay to ensure the animations feel premium and visible
      setTimeout(() => {
        setWeatherData(weatherDataObj);
        setIsLoading(false);

        // Update persistence lists
        setSearchHistory((prev) => {
          const filtered = prev.filter((item) => item.name.toLowerCase() !== result.name.toLowerCase());
          const updated = [result, ...filtered].slice(0, 5);
          localStorage.setItem("weather_intelligence_history", JSON.stringify(updated));
          return updated;
        });
      }, 400);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred compiling the forecast dataset.");
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("weather_intelligence_history");
  };

  // Recommendations mapping
  const recommendations = weatherData ? generateRecommendations(weatherData) : [];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col" id="app-wrapper">
      {/* Upper Tech Bar / Utility Header */}
      <header className="bg-slate-900 text-slate-100 border-b border-slate-800 py-4 px-6 sticky top-0 z-40 shadow-sm" id="app-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="p-2.5 bg-gradient-to-tr from-sky-400 to-indigo-600 rounded-2xl shadow-inner text-white flex items-center justify-center">
              <CloudSun className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-lg tracking-tight">Weather Intelligence App</h1>
                <span className="text-[10px] font-bold bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded-full border border-sky-500/30">
                  v2.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono tracking-wider">PREDICTIVE ATOMOSPHERIC ENGINE</p>
            </div>
          </div>

          {/* Active Clock & Coordinates */}
          <div className="hidden md:flex items-center gap-6 text-xs text-slate-400 border-l border-slate-800 pl-6">
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">System Time</span>
              <div className="flex items-center gap-1.5 font-mono text-slate-300">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                {currentTime.toLocaleTimeString("en-US", { hour12: false })}
              </div>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Core Gateway</span>
              <span className="font-mono text-slate-300">ONLINE // DIRECT</span>
            </div>
          </div>

          {/* Inline Header Search Bar */}
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-[280px] lg:w-[320px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all duration-200 placeholder-slate-500"
              id="header-city-search-input"
            />
          </form>

        </div>
      </header>

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-6" id="app-main-content">
        
        {/* Loading Overlay */}
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-md flex items-center justify-center p-4"
              id="loading-overlay"
            >
              <div className="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full shadow-2xl border border-slate-100 text-center space-y-6">
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-100 border-t-sky-500 animate-spin" />
                  <Sparkles className="w-6 h-6 text-indigo-500 animate-pulse" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-slate-800">Processing Meteorological Query</h3>
                  
                  {/* Step progress labels */}
                  <div className="text-xs text-slate-500 min-h-[40px] flex items-center justify-center px-4 font-mono">
                    {loadingStep === 0 && (
                      <span className="animate-pulse">Consulting coordinates geocoding registry...</span>
                    )}
                    {loadingStep === 1 && (
                      <span className="animate-pulse">Downloading high-resolution 7-day forecast telemetry...</span>
                    )}
                    {loadingStep === 2 && (
                      <span className="animate-pulse">Compiling decision-support planning recommendations...</span>
                    )}
                  </div>
                </div>

                {/* Simulated Step Indicator Bar */}
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-indigo-600 rounded-full transition-all duration-300"
                    style={{ width: `${((loadingStep + 1) / 3) * 100}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Strategic Dashboard layout */}
        <AnimatePresence mode="wait">
          {error ? (
            /* Error Fallback View */
            <motion.div
              key="error-state"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-xl mx-auto py-12"
              id="error-state-panel"
            >
              <div className="bg-white rounded-3xl border border-rose-100 p-8 shadow-sm space-y-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center mx-auto text-rose-500 shadow-sm">
                  <AlertCircle className="w-8 h-8" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-800 tracking-tight">Geographical Lookup Failed</h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-sm mx-auto">
                    {error}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-left space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Pro Tips & Alternatives</span>
                  <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                    <li>Verify spelling (e.g., "Paris", "New York", "San Francisco")</li>
                    <li>Try adding the country context separated by space (e.g., "Vancouver Canada")</li>
                    <li>Ensure there are no leading or trailing special characters</li>
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      setError(null);
                      setSearchQuery("");
                    }}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors duration-200"
                  >
                    Clear & Retry
                  </button>
                  <button
                    onClick={() => {
                      setError(null);
                      fetchWeatherByCity("Paris");
                    }}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors duration-200 border border-slate-200"
                  >
                    Load Default (Paris)
                  </button>
                </div>
              </div>
            </motion.div>
          ) : weatherData ? (
            /* Active Live Weather Dashboard */
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              id="dashboard-grid"
            >
              
              {/* Left Column (Current weather, 7-Day strategic rows) */}
              <div className="lg:col-span-5 space-y-6 flex flex-col">
                {/* Search History/Recent Hubs bar */}
                {searchHistory.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 overflow-x-auto py-1">
                      <History className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="uppercase tracking-wider mr-1">Recents:</span>
                      <div className="flex items-center gap-1.5">
                        {searchHistory.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => fetchWeatherByResult(item)}
                            className="bg-slate-50 hover:bg-slate-100 border border-slate-150 px-2.5 py-1 rounded-md text-slate-700 hover:text-slate-900 font-medium transition-colors cursor-pointer text-xs flex items-center gap-1 flex-shrink-0"
                          >
                            <Globe2 className="w-3 h-3 text-slate-400" />
                            {item.name}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={clearHistory}
                      className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest flex-shrink-0 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}

                {/* Primary Weather Telemetry Card */}
                <CurrentWeather data={weatherData} />

                {/* 7-Day Forecast Grid */}
                <div className="flex-1 bg-white border border-slate-100 rounded-3xl p-5 md:p-6 shadow-sm">
                  <ForecastGrid dailyData={weatherData.daily} />
                </div>
              </div>

              {/* Right Column (Analytics Chart, Recommendation bento box) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Interactive Chart */}
                <WeatherChart dailyData={weatherData.daily} />

                {/* Strategic Bento Recommendations */}
                <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 md:p-8 text-slate-100 shadow-md">
                  <Recommendations items={recommendations} />
                </div>

              </div>

            </motion.div>
          ) : (
            /* True Zero State (Unlikely as Paris loads on start, but acts as safe backup state) */
            <motion.div
              key="zero-state"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-2xl mx-auto py-16 text-center space-y-8"
              id="zero-state-panel"
            >
              <div className="space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-md">
                  <CloudSun className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-display font-bold tracking-tight text-slate-800">Weather Intelligence Platform</h2>
                <p className="text-slate-500 max-w-md mx-auto text-sm leading-relaxed">
                  Enter any global municipality to initiate satellite geocoding lookups and parse complete 7-day meteorological decision vectors.
                </p>
              </div>

              {/* Centered Large Search Input */}
              <form onSubmit={handleSearchSubmit} className="relative max-w-lg mx-auto shadow-md rounded-2xl">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Enter city (e.g. San Francisco, Tokyo, Zurich)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl pl-12 pr-28 py-4 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 placeholder-slate-400"
                  id="zero-city-search-input"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-colors duration-200 flex items-center gap-1 cursor-pointer"
                >
                  Analyze <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Quick Start Hubs */}
              <div className="space-y-4 pt-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                  Select a Global Hub
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl mx-auto" id="quick-start-hubs">
                  {QUICK_START_CITIES.map((city) => (
                    <button
                      key={city.name}
                      onClick={() => fetchWeatherByCity(city.name)}
                      className="bg-white hover:bg-slate-50 border border-slate-250/60 p-4 rounded-xl text-left transition-all duration-200 hover:border-indigo-400 hover:shadow-sm cursor-pointer group flex flex-col justify-between h-[75px]"
                    >
                      <span className="text-sm font-bold text-slate-800 group-hover:text-indigo-600">
                        {city.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">
                        {city.country} ({city.code})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Structured Informational Footer */}
      <footer className="bg-white border-t border-slate-100 py-8 px-6 text-center text-xs text-slate-400 mt-12" id="app-footer">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-400 font-medium">
            Weather Intelligence App © 2026. Made with Open-Meteo Geocoding & Forecast Registries.
          </p>
          <div className="flex items-center gap-4 text-slate-400 font-semibold">
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-600 flex items-center gap-1 transition-colors"
            >
              <Globe2 className="w-3.5 h-3.5" /> API License
            </a>
            <span className="text-slate-200">|</span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Client-Side Analytics Engine
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
