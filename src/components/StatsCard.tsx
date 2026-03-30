"use client";

import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "increase" | "decrease" | "neutral";
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
}

export default function StatsCard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  iconColor = "text-primary",
  iconBg = "bg-primary/10"
}: StatsCardProps) {
  const changeColors = {
    increase: "text-green-400",
    decrease: "text-red-400",
    neutral: "text-text/60"
  };

  return (
    <div className="bg-surface rounded-2xl shadow-lg p-5 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-primary/10">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 ${iconBg} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
        {change && (
          <span className={`text-sm font-medium ${changeColors[changeType]}`}>
            {change}
          </span>
        )}
      </div>
      
      <div>
        <h3 className="text-2xl font-bold text-text mb-1">{value}</h3>
        <p className="text-sm text-text/60">{title}</p>
      </div>
    </div>
  );
}
