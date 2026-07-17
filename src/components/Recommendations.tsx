import React from "react";
import { RecommendationItem } from "../types";
import { motion } from "motion/react";
import {
  Briefcase,
  Car,
  Shirt,
  Compass,
  AlertTriangle,
  Info,
  ShieldAlert,
  Sparkles
} from "lucide-react";

interface RecommendationsProps {
  items: RecommendationItem[];
}

export default function Recommendations({ items }: RecommendationsProps) {
  // Category configuration mapping helper
  const getCategoryConfig = (category: string) => {
    switch (category) {
      case "operations":
        return {
          icon: Briefcase,
          label: "Operations & Facilities",
          color: "text-amber-600 bg-amber-50 border-amber-200",
        };
      case "transit":
        return {
          icon: Car,
          label: "Transit & Logistics",
          color: "text-sky-600 bg-sky-50 border-sky-200",
        };
      case "clothing":
        return {
          icon: Shirt,
          label: "Apparel & Protective Gear",
          color: "text-indigo-600 bg-indigo-50 border-indigo-200",
        };
      case "activities":
        return {
          icon: Compass,
          label: "Recreation & Leisure",
          color: "text-emerald-600 bg-emerald-50 border-emerald-200",
        };
      default:
        return {
          icon: Info,
          label: "Strategic Guidance",
          color: "text-slate-600 bg-slate-50 border-slate-200",
        };
    }
  };

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case "alert":
        return {
          border: "border-rose-200 bg-rose-50/10",
          badge: "bg-rose-100 text-rose-700 border-rose-200",
          icon: ShieldAlert,
          titleText: "text-rose-900",
        };
      case "warning":
        return {
          border: "border-amber-200 bg-amber-50/10",
          badge: "bg-amber-100 text-amber-700 border-amber-200",
          icon: AlertTriangle,
          titleText: "text-amber-900",
        };
      default:
        return {
          border: "border-slate-100 bg-slate-50/10",
          badge: "bg-slate-100 text-slate-600 border-slate-200",
          icon: Info,
          titleText: "text-slate-900",
        };
    }
  };

  return (
    <div className="space-y-4" id="weather-intelligence-recommendations">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-800 tracking-tight flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
            Decision-Support Analytics
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Actionable planning vectors derived from historical telemetry thresholds
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="recommendations-bento">
        {items.map((item) => {
          const category = getCategoryConfig(item.category);
          const severity = getSeverityStyle(item.severity);
          const CategoryIcon = category.icon;
          const SeverityIcon = severity.icon;

          return (
            <motion.div
              key={item.id}
              whileHover={{ y: -2 }}
              className={`flex flex-col justify-between p-5 rounded-2xl border transition-all duration-300 ${severity.border} bg-white shadow-sm`}
              id={`recommendation-card-${item.id}`}
            >
              <div className="space-y-3">
                {/* Header Tag Bar */}
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${category.color}`}>
                    <CategoryIcon className="w-3.5 h-3.5" />
                    {category.label}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border ${severity.badge}`}>
                    <SeverityIcon className="w-3 h-3" />
                    {item.severity}
                  </span>
                </div>

                {/* Recommendation Content */}
                <div className="space-y-1">
                  <h4 className={`text-sm font-bold tracking-tight ${severity.titleText}`}>
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                    {item.suggestion}
                  </p>
                </div>
              </div>

              {/* Rationale Footer */}
              <div className="mt-4 pt-3 border-t border-slate-50 text-[11px] text-slate-400 font-medium leading-relaxed">
                <span className="font-bold text-slate-500 mr-1">RATIONALE:</span>
                {item.rationale}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
