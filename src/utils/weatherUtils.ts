import { CurrentWeather, DailyForecast, HourlyForecast, WeatherData, CitySuggestion } from "../types";
import {
  Sun,
  Cloud,
  CloudRain,
  Snowflake,
  CloudLightning,
  CloudFog,
  CloudDrizzle,
  CloudSun,
  Moon,
  CloudMoon,
  Compass,
  LucideIcon,
} from "lucide-react";

export interface WeatherConditionInfo {
  label: string;
  icon: LucideIcon;
  themeClass: string; // Tailwind gradient starting and ending classes
  textTheme: string;  // Light or Dark theme texts
  bgOverlay: string;  // Solid subtle background tint
}

export function getWeatherCondition(code: number, isDay: boolean = true): WeatherConditionInfo {
  // Clear Sky
  if (code === 0) {
    return {
      label: "Clear",
      icon: isDay ? Sun : Moon,
      themeClass: isDay
        ? "from-amber-400 via-orange-400 to-rose-500"
        : "from-indigo-950 via-slate-900 to-blue-950",
      textTheme: "text-white",
      bgOverlay: isDay ? "bg-amber-50" : "bg-indigo-950/20",
    };
  }

  // Mainly Clear, Partly Cloudy, Cloudy
  if (code >= 1 && code <= 3) {
    return {
      label: code === 1 ? "Mainly Clear" : code === 2 ? "Partly Cloudy" : "Overcast",
      icon: isDay ? CloudSun : CloudMoon,
      themeClass: isDay
        ? "from-sky-400 via-blue-400 to-slate-400"
        : "from-slate-800 via-slate-900 to-zinc-950",
      textTheme: isDay ? "text-slate-900" : "text-white",
      bgOverlay: isDay ? "bg-sky-50" : "bg-slate-900/30",
    };
  }

  // Fog & Depositing Rime Fog
  if (code === 45 || code === 48) {
    return {
      label: "Foggy",
      icon: CloudFog,
      themeClass: isDay
        ? "from-slate-300 via-teal-100 to-zinc-300"
        : "from-slate-800 via-zinc-900 to-slate-950",
      textTheme: isDay ? "text-slate-800" : "text-white",
      bgOverlay: "bg-slate-100/50",
    };
  }

  // Drizzle
  if (code === 51 || code === 53 || code === 55 || code === 56 || code === 57) {
    return {
      label: "Drizzle",
      icon: CloudDrizzle,
      themeClass: isDay
        ? "from-blue-300 via-indigo-200 to-slate-300"
        : "from-blue-950 via-indigo-950 to-slate-900",
      textTheme: isDay ? "text-slate-900" : "text-white",
      bgOverlay: "bg-blue-50/40",
    };
  }

  // Heavy Rain / Showers
  if (code === 61 || code === 63 || code === 65 || code === 66 || code === 67 || (code >= 80 && code <= 82)) {
    return {
      label: "Rainy",
      icon: CloudRain,
      themeClass: "from-blue-600 via-indigo-700 to-slate-800",
      textTheme: "text-white",
      bgOverlay: "bg-blue-950/10",
    };
  }

  // Snow
  if (code === 71 || code === 73 || code === 75 || code === 77 || code === 85 || code === 86) {
    return {
      label: "Snowy",
      icon: Snowflake,
      themeClass: "from-emerald-100 via-sky-100 to-blue-200 text-slate-800",
      textTheme: "text-slate-800",
      bgOverlay: "bg-sky-50/50",
    };
  }

  // Thunderstorms
  if (code === 95 || code === 96 || code === 99) {
    return {
      label: "Thunderstorm",
      icon: CloudLightning,
      themeClass: "from-stone-900 via-slate-800 to-fuchsia-950",
      textTheme: "text-white",
      bgOverlay: "bg-purple-950/10",
    };
  }

  // Default / Catch-All
  return {
    label: "Weather",
    icon: Compass,
    themeClass: "from-slate-400 to-slate-600",
    textTheme: "text-white",
    bgOverlay: "bg-slate-50",
  };
}

export async function fetchCityCoordinates(cityName: string): Promise<CitySuggestion[]> {
  const cleanQuery = encodeURIComponent(cityName.trim());
  if (!cleanQuery) return [];

  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${cleanQuery}&count=8&language=en&format=json`
    );
    if (!res.ok) throw new Error("Failed to search city");
    const data = await res.json();
    if (!data.results) return [];

    return data.results.map((item: any) => ({
      name: item.name,
      country: item.country || "",
      admin1: item.admin1 || "",
      latitude: item.latitude,
      longitude: item.longitude,
    }));
  } catch (error) {
    console.error("Error geocoding city:", error);
    return [];
  }
}

export async function fetchWeatherData(
  city: string,
  country: string,
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,uv_index&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max&timezone=auto`;

  const res = await fetch(weatherUrl);
  if (!res.ok) throw new Error("Failed to load weather data");
  const data = await res.json();

  const current = data.current;
  const daily = data.daily;
  const hourly = data.hourly;

  const currentWeather: CurrentWeather = {
    temperature: current.temperature_2m,
    windSpeed: current.wind_speed_10m,
    weatherCode: current.weather_code,
    isDay: current.is_day === 1,
    humidity: current.relative_humidity_2m,
    uvIndex: current.uv_index ?? 0,
    apparentTemperature: current.apparent_temperature ?? current.temperature_2m,
    precipitation: current.precipitation ?? 0,
  };

  const dailyForecast: DailyForecast = {
    time: daily.time,
    weatherCode: daily.weather_code,
    temperatureMax: daily.temperature_2m_max,
    temperatureMin: daily.temperature_2m_min,
    precipitationProbability: daily.precipitation_probability_max ?? Array(7).fill(0),
    uvIndexMax: daily.uv_index_max ?? Array(7).fill(0),
  };

  const hourlyForecast: HourlyForecast = {
    time: hourly.time.slice(0, 24), // First 24 hours
    temperature: hourly.temperature_2m.slice(0, 24),
    weatherCode: hourly.weather_code.slice(0, 24),
    precipitationProbability: hourly.precipitation_probability.slice(0, 24),
  };

  return {
    city,
    country,
    latitude,
    longitude,
    current: currentWeather,
    daily: dailyForecast,
    hourly: hourlyForecast,
  };
}
