import React from "react";
import { CurrentWeather, DailyForecast } from "../types";
import { getWeatherCondition } from "../utils/weatherUtils";
import { Wind, Droplets, Sun, Navigation, CloudRain, Thermometer } from "lucide-react";

interface CurrentWeatherCardProps {
  city: string;
  country: string;
  current: CurrentWeather;
  daily: DailyForecast;
}

export default function CurrentWeatherCard({ city, country, current, daily }: CurrentWeatherCardProps) {
  const condition = getWeatherCondition(current.weatherCode, current.isDay);
  const IconComponent = condition.icon;

  const stats = [
    {
      id: "stat-apparent",
      label: "Feels Like",
      value: `${Math.round(current.apparentTemperature)}°C`,
      sub: `Today's high ${Math.round(daily.temperatureMax[0])}°C`,
      icon: Thermometer,
      iconColor: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
    {
      id: "stat-wind",
      label: "Wind Speed",
      value: `${current.windSpeed} km/h`,
      sub: "Gentle breeze",
      icon: Wind,
      iconColor: "text-sky-500",
      bgColor: "bg-sky-500/10",
    },
    {
      id: "stat-humidity",
      label: "Humidity",
      value: `${current.humidity}%`,
      sub: `Dew point matches`,
      icon: Droplets,
      iconColor: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      id: "stat-uv",
      label: "UV Index",
      value: `${current.uvIndex}`,
      sub: current.uvIndex > 5 ? "Very high risk" : current.uvIndex > 2 ? "Moderate" : "Safe/Low",
      icon: Sun,
      iconColor: "text-rose-500",
      bgColor: "bg-rose-500/10",
    },
  ];

  return (
    <div id="current-weather-card" className="w-full grid lg:grid-cols-5 gap-6">
      {/* Primary Hero Ambient Card */}
      <div
        id="hero-ambient-panel"
        className={`lg:col-span-2 relative p-8 rounded-3xl bg-gradient-to-br ${condition.themeClass} ${condition.textTheme} overflow-hidden shadow-lg transition-all duration-700 flex flex-col justify-between min-h-[340px]`}
      >
        {/* Abstract shape decoration */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-white/10 rounded-full blur-2xl -mr-12 -mt-12 transition-all"></div>

        {/* Header and location info */}
        <div className="relative">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1.5 rounded-full backdrop-blur-md">
              Current Weather
            </span>
            <span className="text-xs font-semibold bg-black/10 px-2.5 py-1 rounded-full">
              {current.isDay ? "Daytime ☀️" : "Nighttime 🌙"}
            </span>
          </div>

          <div className="mt-6">
            <h2 id="location-title" className="text-3xl font-extrabold tracking-tight">
              {city}
            </h2>
            <p id="location-country" className="opacity-80 text-sm font-semibold">
              {country}
            </p>
          </div>
        </div>

        {/* Main Temperature and Icon Display */}
        <div className="relative my-6 flex items-center justify-between">
          <div>
            <div id="hero-temp" className="text-6xl font-black tracking-tighter leading-none flex items-start">
              {Math.round(current.temperature)}
              <span className="text-3xl font-medium mt-1">°C</span>
            </div>
            <p id="weather-description" className="text-lg font-bold mt-2 opacity-95">
              {condition.label}
            </p>
          </div>
          <div className="p-4 bg-white/15 backdrop-blur-md rounded-2xl border border-white/10 shrink-0 shadow-inner">
            <IconComponent className="w-16 h-16 stroke-[1.5]" />
          </div>
        </div>

        {/* Low and high stats */}
        <div className="relative pt-4 border-t border-white/10 flex justify-between text-xs font-semibold opacity-90">
          <span>Min: {Math.round(daily.temperatureMin[0])}°C</span>
          <span>Max: {Math.round(daily.temperatureMax[0])}°C</span>
          <span>Precipitation: {current.precipitation} mm</span>
        </div>
      </div>

      {/* Details bento grid */}
      <div id="details-bento-grid" className="lg:col-span-3 grid grid-cols-2 gap-4">
        {stats.map((stat) => {
          const StatIcon = stat.icon;
          return (
            <div
              key={stat.id}
              id={stat.id}
              className="p-5 bg-white/80 backdrop-blur-md border border-slate-200/50 rounded-2xl shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-tight">{stat.label}</span>
                <div className={`p-2 rounded-xl ${stat.bgColor}`}>
                  <StatIcon className={`w-5 h-5 ${stat.iconColor}`} />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-black text-slate-800 tracking-tight">{stat.value}</span>
                <p className="text-xs text-slate-400 font-medium mt-0.5">{stat.sub}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
