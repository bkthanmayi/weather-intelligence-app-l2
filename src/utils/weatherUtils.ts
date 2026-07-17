import { WeatherCondition, RecommendationItem, DailyForecast, WeatherData } from "../types";

/**
 * Maps WMO weather codes to human-readable labels, descriptions, and color schemes.
 * Code definitions: https://open-meteo.com/en/docs
 */
export function getWeatherCondition(code: number): WeatherCondition {
  switch (code) {
    case 0:
      return {
        label: "Clear Sky",
        description: "Expect fully clear, bright, and sunny conditions.",
        bgGradient: "from-amber-50 to-orange-100",
        borderColor: "border-amber-200",
        accentColor: "text-amber-600 bg-amber-50",
        iconName: "Sun",
      };
    case 1:
      return {
        label: "Mainly Clear",
        description: "Mostly sunny with a few passing, light clouds.",
        bgGradient: "from-amber-50/50 to-amber-100/30",
        borderColor: "border-amber-100",
        accentColor: "text-amber-500 bg-amber-50",
        iconName: "SunDim",
      };
    case 2:
      return {
        label: "Partly Cloudy",
        description: "A balanced mix of sun and cloud cover.",
        bgGradient: "from-sky-50 to-blue-100/50",
        borderColor: "border-sky-100",
        accentColor: "text-sky-600 bg-sky-50",
        iconName: "CloudSun",
      };
    case 3:
      return {
        label: "Overcast",
        description: "Thick cloud cover with minimal daylight penetration.",
        bgGradient: "from-slate-100 to-slate-200/60",
        borderColor: "border-slate-200",
        accentColor: "text-slate-600 bg-slate-100",
        iconName: "Cloud",
      };
    case 45:
    case 48:
      return {
        label: "Foggy",
        description: "Heavy fog or depositing rime fog; significantly reduced visibility.",
        bgGradient: "from-zinc-100 to-zinc-200",
        borderColor: "border-zinc-200",
        accentColor: "text-zinc-600 bg-zinc-100",
        iconName: "CloudFog",
      };
    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
      return {
        label: "Light Drizzle",
        description: "Persistent light drizzle or misty rain.",
        bgGradient: "from-teal-50 to-cyan-100/40",
        borderColor: "border-teal-150",
        accentColor: "text-teal-600 bg-teal-50",
        iconName: "CloudDrizzle",
      };
    case 61:
    case 63:
      return {
        label: "Moderate Rain",
        description: "Continuous light to moderate rain showers.",
        bgGradient: "from-blue-50 to-blue-100",
        borderColor: "border-blue-200",
        accentColor: "text-blue-600 bg-blue-50",
        iconName: "CloudRain",
      };
    case 65:
      return {
        label: "Heavy Rain",
        description: "Intense, heavy rain showers. Risk of localized pooling.",
        bgGradient: "from-blue-100 to-indigo-100",
        borderColor: "border-blue-300",
        accentColor: "text-indigo-600 bg-indigo-50",
        iconName: "CloudRainWind",
      };
    case 66:
    case 67:
      return {
        label: "Freezing Rain",
        description: "Rain falling in sub-freezing temperatures, causing immediate ice glaze.",
        bgGradient: "from-blue-50 to-slate-100",
        borderColor: "border-cyan-300",
        accentColor: "text-cyan-700 bg-cyan-50",
        iconName: "Snowflake",
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        label: "Snowfall",
        description: "Accumulating snow showers with winter conditions.",
        bgGradient: "from-sky-50 to-indigo-50",
        borderColor: "border-sky-200",
        accentColor: "text-sky-600 bg-sky-50",
        iconName: "Snowflake",
      };
    case 80:
    case 81:
    case 82:
      return {
        label: "Rain Showers",
        description: "Sudden, heavy convective rain showers.",
        bgGradient: "from-sky-100 to-indigo-100/50",
        borderColor: "border-sky-300",
        accentColor: "text-blue-600 bg-blue-100/50",
        iconName: "CloudRain",
      };
    case 85:
    case 86:
      return {
        label: "Snow Showers",
        description: "Sudden flurries of heavy snow showers.",
        bgGradient: "from-indigo-50 to-slate-100",
        borderColor: "border-indigo-200",
        accentColor: "text-indigo-600 bg-indigo-50",
        iconName: "Snowflake",
      };
    case 95:
    case 96:
    case 99:
      return {
        label: "Thunderstorm",
        description: "Severe electrical storm with lightning and heavy rain showers.",
        bgGradient: "from-purple-50 to-violet-100",
        borderColor: "border-purple-200",
        accentColor: "text-purple-600 bg-purple-50",
        iconName: "CloudLightning",
      };
    default:
      return {
        label: "Unknown Weather",
        description: "Undocumented WMO weather code sequence.",
        bgGradient: "from-neutral-50 to-neutral-100",
        borderColor: "border-neutral-200",
        accentColor: "text-neutral-600 bg-neutral-100",
        iconName: "HelpCircle",
      };
  }
}

/**
 * Formats a raw YYYY-MM-DD date string into a clean, human-readable format.
 */
export function formatDate(dateStr: string, options: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }): string {
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    // Avoid timezone offset issues by creating the date in local timezone
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.toLocaleDateString("en-US", options);
  }
  return dateStr;
}

/**
 * Generates dynamic, highly contextual, and actionable recommendations based on daily weather metrics.
 */
export function generateRecommendations(weatherData: WeatherData): RecommendationItem[] {
  const recommendations: RecommendationItem[] = [];
  const { daily, current } = weatherData;

  // Find extreme weather metrics in the 7-day forecast
  let maxTemp = -999;
  let minTemp = 999;
  let maxPrecipitation = 0;
  let maxPrecipDayIndex = -1;
  let extremeHeatDayIndex = -1;
  let extremeColdDayIndex = -1;
  let hasStorm = false;
  let stormDayIndex = -1;
  let hasSnow = false;
  let snowDayIndex = -1;
  let hasFog = false;

  for (let i = 0; i < daily.time.length; i++) {
    const code = daily.weathercode[i];
    const tMax = daily.temperature_2m_max[i];
    const tMin = daily.temperature_2m_min[i];
    const precip = daily.precipitation_sum[i];

    if (tMax > maxTemp) {
      maxTemp = tMax;
      if (tMax >= 32) extremeHeatDayIndex = i;
    }
    if (tMin < minTemp) {
      minTemp = tMin;
      if (tMin <= 5) extremeColdDayIndex = i;
    }
    if (precip > maxPrecipitation) {
      maxPrecipitation = precip;
      maxPrecipDayIndex = i;
    }
    if ([95, 96, 99].includes(code)) {
      hasStorm = true;
      stormDayIndex = i;
    }
    if ([71, 73, 75, 77, 85, 86].includes(code)) {
      hasSnow = true;
      snowDayIndex = i;
    }
    if ([45, 48].includes(code)) {
      hasFog = true;
    }
  }

  const precipDayName = maxPrecipDayIndex !== -1 ? formatDate(daily.time[maxPrecipDayIndex], { weekday: "long" }) : "";
  const heatDayName = extremeHeatDayIndex !== -1 ? formatDate(daily.time[extremeHeatDayIndex], { weekday: "long" }) : "";
  const coldDayName = extremeColdDayIndex !== -1 ? formatDate(daily.time[extremeColdDayIndex], { weekday: "long" }) : "";
  const stormDayName = stormDayIndex !== -1 ? formatDate(daily.time[stormDayIndex], { weekday: "long" }) : "";
  const snowDayName = snowDayIndex !== -1 ? formatDate(daily.time[snowDayIndex], { weekday: "long" }) : "";

  // 1. OPERATIONS & CORPORATE PLANNING
  if (hasStorm) {
    recommendations.push({
      id: "ops-storm",
      category: "operations",
      title: "Electrical Grid & Facility Precautions",
      severity: "alert",
      suggestion: `Protect critical electrical infrastructure and secure loose exterior items prior to ${stormDayName}.`,
      rationale: `Thunderstorms are forecast for ${stormDayName}. Severe electrical grids can suffer localized power surges and structural issues from lightning.`,
    });
  } else if (maxPrecipitation > 15) {
    recommendations.push({
      id: "ops-rain-heavy",
      category: "operations",
      title: "Reschedule Outdoor Operational Activities",
      severity: "alert",
      suggestion: `We recommend rescheduling outdoor events, physical work, or marketing activations planned for ${precipDayName} to an indoor or virtual setup.`,
      rationale: `Heavy precipitation of ${maxPrecipitation.toFixed(1)} mm is anticipated on ${precipDayName}, creating suboptimal and hazardous conditions for outdoor gatherings.`,
    });
  } else if (maxTemp >= 32) {
    recommendations.push({
      id: "ops-heat",
      category: "operations",
      title: "Implement Mid-day Cooling Protocols",
      severity: "warning",
      suggestion: `Enforce mandatory shaded cooling breaks for any field personnel and monitor building air filtration levels on ${heatDayName}.`,
      rationale: `High temperatures are projected to peak at ${maxTemp.toFixed(1)}°C on ${heatDayName}. Active cooling policies reduce thermal exhaustion risk.`,
    });
  } else {
    recommendations.push({
      id: "ops-normal",
      category: "operations",
      title: "Optimal Planning Window",
      severity: "info",
      suggestion: "Standard operations can proceed as scheduled. No heavy weather disruptions expected.",
      rationale: `Weather telemetry shows moderate temperatures (max ${maxTemp.toFixed(1)}°C) and minimal rain risk across the forecast cycle.`,
    });
  }

  // 2. TRANSIT & LOGISTICS
  if (hasSnow) {
    recommendations.push({
      id: "transit-snow",
      category: "transit",
      title: "Mandatory Winter Transit Precautions",
      severity: "alert",
      suggestion: `Ensure vehicles are equipped with certified winter tires or traction devices, and allow an extra 20-30 minutes for commuter logistics on ${snowDayName}.`,
      rationale: `Active snowfall forecast for ${snowDayName} will degrade road friction, elevate risk indices, and trigger heavy municipal plowing delays.`,
    });
  } else if (hasFog) {
    recommendations.push({
      id: "transit-fog",
      category: "transit",
      title: "Low Visibility Advisory",
      severity: "warning",
      suggestion: "Commuters should utilize low-beam fog lights, double standard stopping distances, and expect early morning transit routing delays.",
      rationale: "Dense fog is forecasted, which drastically limits line-of-sight and can trigger safety slowdowns on main roadways.",
    });
  } else if (maxPrecipitation > 8) {
    recommendations.push({
      id: "transit-rain",
      category: "transit",
      title: "Anticipate Wet Commutes & Route Congestion",
      severity: "warning",
      suggestion: `Coordinate rideshares, use sheltered subway connections, or defer non-essential travel during peak downpours on ${precipDayName}.`,
      rationale: `Precipitation totals up to ${maxPrecipitation.toFixed(1)} mm on ${precipDayName} typically induce surface water logging and commuter backlogs.`,
    });
  } else {
    recommendations.push({
      id: "transit-clear",
      category: "transit",
      title: "Unimpeded Commuter Conditions",
      severity: "info",
      suggestion: "Expect excellent, smooth transit, freight logistics, and flight windows. Normal routing is advised.",
      rationale: "Excellent clear visibility and stable atmospheric conditions are forecasted across the region.",
    });
  }

  // 3. CLOTHING & GEAR
  if (minTemp <= 5) {
    recommendations.push({
      id: "clothing-cold",
      category: "clothing",
      title: "Thermal Insulation & Heavy Layering",
      severity: "warning",
      suggestion: `Equip heavy down coats, wind-resistant outer shells, thermal base layers, and gloves if departing early morning, especially on ${coldDayName}.`,
      rationale: `Temperatures will plunge down to ${minTemp.toFixed(1)}°C on ${coldDayName}. Adequate insulation is required to retain core body warmth.`,
    });
  } else if (maxPrecipitation > 1) {
    recommendations.push({
      id: "clothing-rain",
      category: "clothing",
      title: "Carry Waterproof Shells & Umbrellas",
      severity: "warning",
      suggestion: `Keep a compact umbrella in your commuter pack and wear hydrophobic footwear or water-resistant trench jackets on ${precipDayName}.`,
      rationale: `Measurable rainfall is expected (peak ${maxPrecipitation.toFixed(1)} mm). Moisture-wicking apparel will guarantee physical comfort.`,
    });
  } else if (maxTemp >= 28) {
    recommendations.push({
      id: "clothing-hot",
      category: "clothing",
      title: "Breathable Apparel & UV Protection",
      severity: "info",
      suggestion: "Opt for lightweight, light-colored cotton or linen fabrics. Protect eyes with polarized sunglasses and apply SPF 30+ sun protection.",
      rationale: `Peak solar irradiance and high ambient temperatures (reaching ${maxTemp.toFixed(1)}°C) demand UV shielding and heat dissipation.`,
    });
  } else {
    recommendations.push({
      id: "clothing-mild",
      category: "clothing",
      title: "Versatile Layering Advisory",
      severity: "info",
      suggestion: "Adopt smart casual layers: a light cardigan, sweater, or denim jacket over a cotton tee allows instant adaptability.",
      rationale: `A highly moderate climate with steady temperatures ranging from ${minTemp.toFixed(1)}°C to ${maxTemp.toFixed(1)}°C is expected.`,
    });
  }

  // 4. OUTDOOR & LEISURE ACTIVITIES
  if (hasStorm || maxPrecipitation > 12) {
    recommendations.push({
      id: "activities-indoor",
      category: "activities",
      title: "Transition to Indoor Alternatives",
      severity: "alert",
      suggestion: `Substitute outdoor athletics, park visits, or patio dining with gallery tours, bowling, indoor climbing, or home cinema setups on ${precipDayName}.`,
      rationale: `High precipitation is hostile to outdoor events, risking equipment damage, safety hazards, and absolute physical discomfort.`,
    });
  } else if (current.windspeed > 25) {
    recommendations.push({
      id: "activities-wind",
      category: "activities",
      title: "Wind Advisory for Tall Activities",
      severity: "warning",
      suggestion: "Restrict high-altitude hiking, drone flying, cycling, or boating activities. Secure any light items or garden tents.",
      rationale: `Current winds are elevated at ${current.windspeed} km/h. High winds present safety risks on water bodies and high trails.`,
    });
  } else if (maxTemp >= 16 && maxTemp <= 26 && maxPrecipitation < 1) {
    recommendations.push({
      id: "activities-perfect",
      category: "activities",
      title: "Prime Window for Outdoor Sports & Leisure",
      severity: "info",
      suggestion: "Highly recommended for hiking, golf matches, outdoor runs, garden picnics, and photography.",
      rationale: "We are forecasting pristine mild temperatures, dry skies, and moderate wind cycles.",
    });
  } else {
    recommendations.push({
      id: "activities-neutral",
      category: "activities",
      title: "Standard Recreational Window",
      severity: "info",
      suggestion: "Good conditions for general outdoor tasks, provided you check hourly shifts before long distance treks.",
      rationale: "Conditions remain largely stable without severe alerts, making typical schedules comfortable.",
    });
  }

  return recommendations;
}
