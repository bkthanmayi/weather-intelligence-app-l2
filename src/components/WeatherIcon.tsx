import React from "react";
import * as Icons from "lucide-react";

interface WeatherIconProps {
  name: string;
  className?: string;
}

export default function WeatherIcon({ name, className = "w-6 h-6" }: WeatherIconProps) {
  // Gracefully fallback to HelpCircle if icon name is unknown
  const IconComponent = (Icons as any)[name] || (Icons as any)["HelpCircle"] || Icons.HelpCircle;
  return <IconComponent className={className} />;
}
