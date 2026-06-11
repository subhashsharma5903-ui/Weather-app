export interface CurrentWeather {
  temperature: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
  humidity: number;
  uvIndex: number;
  apparentTemperature: number;
  precipitation: number;
}

export interface DailyForecast {
  time: string[];
  weatherCode: number[];
  temperatureMax: number[];
  temperatureMin: number[];
  precipitationProbability: number[];
  uvIndexMax: number[];
}

export interface HourlyForecast {
  time: string[];
  temperature: number[];
  weatherCode: number[];
  precipitationProbability: number[];
}

export interface WeatherData {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  current: CurrentWeather;
  daily: DailyForecast;
  hourly: HourlyForecast;
}

export interface CitySuggestion {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface WeatherInsight {
  summary: string;
  clothingAdvice: string;
  activityScore: number;
  outdoorActivities: string[];
  funFact: string;
}
