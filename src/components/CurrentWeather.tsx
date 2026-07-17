import React from "react";
import { WeatherData } from "../types";
import { getWeatherCondition } from "../utils/weatherUtils";
import WeatherIcon from "./WeatherIcon";
import { MapPin, Wind, Navigation, Compass } from "lucide-react";

interface CurrentWeatherProps {
  data: WeatherData;
}

export default function CurrentWeather({ data }: CurrentWeatherProps) {
  const current = data.current;
  const condition = getWeatherCondition(current.weathercode);

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border ${condition.borderColor} bg-gradient-to-br ${condition.bgGradient} p-6 md:p-8 shadow-md transition-all duration-300 hover:shadow-lg`}
      id="current-weather-card"
    >
      {/* Decorative ambient background orb */}
      <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/20 blur-2xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl ${condition.accentColor} border ${condition.borderColor} shadow-sm`} id="condition-icon-badge">
              <WeatherIcon name={condition.iconName} className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Live Telemetry</span>
              <div className="flex items-center gap-1 text-slate-800">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                <h2 className="text-xl font-bold tracking-tight">
                  {data.location.name}
                  {data.location.admin1 ? `, ${data.location.admin1}` : ""}
                </h2>
                <span className="text-xs bg-slate-100/80 text-slate-600 font-semibold px-2 py-0.5 rounded ml-1 border border-slate-200/50">
                  {data.location.country}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-6xl md:text-7xl font-extrabold text-slate-900 tracking-tighter select-none">
              {current.temperature.toFixed(1)}
            </span>
            <span className="text-3xl md:text-4xl font-light text-slate-500 select-none">°C</span>
          </div>

          <div className="space-y-1">
            <p className="text-lg font-semibold text-slate-800 tracking-tight">{condition.label}</p>
            <p className="text-sm text-slate-600 max-w-sm leading-relaxed">{condition.description}</p>
          </div>
        </div>

        {/* Right side metrics and geospatial tags */}
        <div className="flex flex-col gap-4 self-stretch md:self-auto justify-between bg-white/65 backdrop-blur-md p-5 rounded-2xl border border-white/50 shadow-sm md:min-w-[240px]">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100/80 pb-2 flex items-center justify-between">
            Atmospheric Metrics
            <Compass className="w-3.5 h-3.5 text-slate-400 animate-spin-slow" />
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                <Wind className="w-3 h-3 text-sky-500" /> Wind Velocity
              </span>
              <p className="font-mono text-sm font-bold text-slate-800">{current.windspeed} <span className="text-xs font-normal text-slate-500">km/h</span></p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                <Navigation className="w-3 h-3 text-rose-500 rotate-45" /> Latitude
              </span>
              <p className="font-mono text-sm font-bold text-slate-800">{data.latitude.toFixed(3)}°</p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                <Navigation className="w-3 h-3 text-blue-500" /> Longitude
              </span>
              <p className="font-mono text-sm font-bold text-slate-800">{data.longitude.toFixed(3)}°</p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                <Compass className="w-3 h-3 text-emerald-500" /> Timezone
              </span>
              <p className="text-xs font-semibold text-slate-800 truncate" title={data.timezone}>
                {data.timezone.split("/").pop()?.replace("_", " ") || data.timezone}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
