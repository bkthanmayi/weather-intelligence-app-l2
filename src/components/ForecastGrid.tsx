import React from "react";
import { DailyForecast } from "../types";
import { formatDate, getWeatherCondition } from "../utils/weatherUtils";
import WeatherIcon from "./WeatherIcon";
import { motion } from "motion/react";
import { Droplets, ThermometerSun, AlertCircle } from "lucide-react";

interface ForecastGridProps {
  dailyData: DailyForecast;
}

export default function ForecastGrid({ dailyData }: ForecastGridProps) {
  // Stagger animation container
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
  };

  return (
    <div className="space-y-4" id="forecast-section">
      <div>
        <h3 className="text-sm font-semibold text-slate-800 tracking-tight flex items-center gap-2">
          <ThermometerSun className="w-4 h-4 text-orange-500" />
          7-Day Strategic Forecast
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">High-fidelity day-to-day meteorological breakdown</p>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3"
        id="forecast-grid-container"
      >
        {dailyData.time.map((timeStr, idx) => {
          const code = dailyData.weathercode[idx];
          const condition = getWeatherCondition(code);
          const tMax = dailyData.temperature_2m_max[idx];
          const tMin = dailyData.temperature_2m_min[idx];
          const precip = dailyData.precipitation_sum[idx];
          const isToday = idx === 0;

          return (
            <motion.div
              key={timeStr}
              variants={itemVariants}
              whileHover={{ scale: 1.01, x: 2 }}
              className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 bg-white hover:border-slate-300 shadow-sm ${
                isToday ? "border-slate-300 ring-1 ring-slate-100/50 bg-slate-50/20" : "border-slate-100"
              }`}
              id={`forecast-row-${idx}`}
            >
              {/* Left Column: Date & Badge */}
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${condition.accentColor} border ${condition.borderColor} flex-shrink-0`}>
                  <WeatherIcon name={condition.iconName} className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-semibold text-slate-800">
                      {formatDate(timeStr, { weekday: "long" })}
                    </p>
                    {isToday && (
                      <span className="text-[9px] font-bold uppercase tracking-wider bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded border border-rose-100">
                        Today
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    {formatDate(timeStr, { month: "short", day: "numeric" })}
                  </p>
                </div>
              </div>

              {/* Center Column: Condition Status */}
              <div className="hidden md:block text-center flex-1 px-4">
                <span className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full">
                  {condition.label}
                </span>
              </div>

              {/* Right Column: Temperatures & Precipitation */}
              <div className="flex items-center gap-6">
                {/* Precipitation Metric */}
                <div className="flex items-center gap-1 min-w-[55px] justify-end">
                  <Droplets className={`w-3.5 h-3.5 ${precip > 0 ? "text-blue-500 animate-pulse" : "text-slate-300"}`} />
                  <span className={`font-mono text-xs font-semibold ${precip > 0 ? "text-blue-600" : "text-slate-400"}`}>
                    {precip > 0 ? `${precip.toFixed(1)}mm` : "0mm"}
                  </span>
                </div>

                {/* Min / Max Spread */}
                <div className="flex items-center gap-2 text-right">
                  <span className="font-mono text-xs text-slate-400 font-medium">{Math.round(tMin)}°</span>
                  <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden relative">
                    <div
                      className="absolute top-0 bottom-0 bg-gradient-to-r from-blue-400 to-rose-400 rounded-full"
                      style={{
                        left: "20%",
                        right: "20%",
                      }}
                    />
                  </div>
                  <span className="font-mono text-sm text-slate-800 font-bold w-6">{Math.round(tMax)}°</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
