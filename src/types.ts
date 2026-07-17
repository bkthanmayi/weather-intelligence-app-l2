export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  country_code?: string;
  timezone?: string;
}

export interface CurrentWeather {
  temperature: number;
  windspeed: number;
  weathercode: number;
  time: string;
}

export interface DailyForecast {
  time: string[];
  weathercode: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum: number[];
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  timezone: string;
  current: CurrentWeather;
  daily: DailyForecast;
  location: {
    name: string;
    admin1?: string;
    country: string;
    countryCode?: string;
  };
}

export interface RecommendationItem {
  id: string;
  category: "operations" | "transit" | "clothing" | "activities";
  title: string;
  severity: "info" | "warning" | "alert";
  suggestion: string;
  rationale: string;
}

export interface WeatherCondition {
  label: string;
  description: string;
  bgGradient: string;
  borderColor: string;
  accentColor: string;
  iconName: string;
}
