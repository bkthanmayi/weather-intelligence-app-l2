import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { DailyForecast } from "../types";
import { formatDate } from "../utils/weatherUtils";

interface WeatherChartProps {
  dailyData: DailyForecast;
}

interface ChartDataItem {
  date: string;
  dayLabel: string;
  maxTemp: number;
  minTemp: number;
  precipitation: number;
}

export default function WeatherChart({ dailyData }: WeatherChartProps) {
  const chartData: ChartDataItem[] = dailyData.time.map((timeStr, idx) => ({
    date: timeStr,
    dayLabel: formatDate(timeStr, { weekday: "short", day: "numeric" }),
    maxTemp: Number(dailyData.temperature_2m_max[idx].toFixed(1)),
    minTemp: Number(dailyData.temperature_2m_min[idx].toFixed(1)),
    precipitation: Number(dailyData.precipitation_sum[idx].toFixed(1)),
  }));

  // Custom tooltips make the UI look highly crafted and premium
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const maxVal = payload[0]?.value;
      const minVal = payload[1]?.value;
      const precipVal = payload[0]?.payload?.precipitation ?? 0;

      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg border border-slate-700 shadow-xl text-xs space-y-1.5" id="chart-tooltip">
          <p className="font-semibold text-slate-200 border-b border-slate-700 pb-1 mb-1">{label}</p>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Max Temp:
            </span>
            <span className="font-mono font-bold text-rose-300">{maxVal}°C</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-blue-400">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              Min Temp:
            </span>
            <span className="font-mono font-bold text-blue-300">{minVal}°C</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Precipitation:
            </span>
            <span className="font-mono font-bold text-emerald-300">{precipVal} mm</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-100 p-5 md:p-6 shadow-sm" id="weather-analytics-chart">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h3 className="text-sm font-semibold text-slate-800 tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
            7-Day Temperature Analytics
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Interactive metric visualization and temperature variance profile</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 text-slate-600 bg-slate-50 border border-slate-150 px-2.5 py-1 rounded-md">
            <span className="w-2 h-2 rounded-full bg-rose-500" /> Max
          </span>
          <span className="inline-flex items-center gap-1 text-slate-600 bg-slate-50 border border-slate-150 px-2.5 py-1 rounded-md">
            <span className="w-2 h-2 rounded-full bg-blue-500" /> Min
          </span>
        </div>
      </div>

      <div className="h-[280px] w-full" id="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorMax" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorMin" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="dayLabel"
              tickLine={false}
              axisLine={false}
              stroke="#64748b"
              fontSize={11}
              dy={10}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              stroke="#64748b"
              fontSize={11}
              dx={-5}
              unit="°"
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="maxTemp"
              name="Max Temp"
              stroke="#f43f5e"
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 1, fill: "#ffffff" }}
              activeDot={{ r: 6, strokeWidth: 0, fill: "#f43f5e" }}
            />
            <Line
              type="monotone"
              dataKey="minTemp"
              name="Min Temp"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 1, fill: "#ffffff" }}
              activeDot={{ r: 6, strokeWidth: 0, fill: "#3b82f6" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
