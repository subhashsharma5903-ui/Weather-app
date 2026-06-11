import React, { useState } from "react";
import { HourlyForecast, DailyForecast } from "../types";
import { getWeatherCondition } from "../utils/weatherUtils";
import { Calendar, Clock, Droplets, ArrowUp, ArrowDown } from "lucide-react";

interface ForecastViewsProps {
  hourly: HourlyForecast;
  daily: DailyForecast;
}

export default function ForecastViews({ hourly, daily }: ForecastViewsProps) {
  const [activeTab, setActiveTab] = useState<"hourly" | "daily">("hourly");

  // Format UTC dates to friendly days
  const getFriendlyDayName = (dateStr: string, index: number) => {
    if (index === 0) return "Today";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { weekday: "long" });
  };

  const getFriendlyTime = (dateTimeStr: string) => {
    const date = new Date(dateTimeStr);
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
  };

  return (
    <div id="forecast-views-container" className="pt-2">
      {/* Dynamic Selector Header */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-2">
        <div className="flex gap-2">
          <button
            id="tab-hourly"
            onClick={() => setActiveTab("hourly")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all ${
              activeTab === "hourly"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <Clock className="w-4 h-4" />
            24-Hour Forecast
          </button>
          <button
            id="tab-daily"
            onClick={() => setActiveTab("daily")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all ${
              activeTab === "daily"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <Calendar className="w-4 h-4" />
            7-Day Forecast
          </button>
        </div>
      </div>

      {/* Hourly Scrolling Stream */}
      {activeTab === "hourly" && (
        <div
          id="hourly-scroll-container"
          className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent -mx-2 px-2"
        >
          {hourly.time.map((time, idx) => {
            const temp = hourly.temperature[idx];
            const code = hourly.weatherCode[idx];
            const rainProb = hourly.precipitationProbability[idx];
            // Infer daytime weather based on typical daytime hours (6 to 18)
            const hour = new Date(time).getHours();
            const isDay = hour >= 6 && hour <= 18;
            const condition = getWeatherCondition(code, isDay);
            const CodeIcon = condition.icon;

            return (
              <div
                key={time}
                id={`hour-card-${idx}`}
                className="flex-shrink-0 w-24 bg-white border border-slate-150 rounded-2xl p-3 shadow-sm hover:border-indigo-500/30 transition-all flex flex-col items-center justify-between text-center gap-2"
              >
                <span className="text-xs font-semibold text-slate-500">{getFriendlyTime(time)}</span>
                <div className="p-2 bg-slate-50 rounded-xl">
                  <CodeIcon className="w-6 h-6 text-indigo-500 stroke-[2]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-black text-slate-800">{Math.round(temp)}°</span>
                  <span className="text-[10px] text-slate-400 font-bold">{condition.label}</span>
                </div>
                {rainProb > 0 ? (
                  <div className="flex items-center gap-0.5 text-[10px] font-bold text-sky-500">
                    <Droplets className="w-2.5 h-2.5 shrink-0" />
                    {rainProb}%
                  </div>
                ) : (
                  <div className="text-[10px] font-semibold text-slate-300">-</div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Daily Forecast List Layout */}
      {activeTab === "daily" && (
        <div id="daily-forecast-list" className="space-y-2.5">
          {daily.time.map((time, idx) => {
            const minTemp = daily.temperatureMin[idx];
            const maxTemp = daily.temperatureMax[idx];
            const code = daily.weatherCode[idx];
            const rainProb = daily.precipitationProbability[idx];
            const condition = getWeatherCondition(code, true);
            const CodeIcon = condition.icon;

            // Temperature Visual Range calculation
            const minAllowed = Math.min(...daily.temperatureMin);
            const maxAllowed = Math.max(...daily.temperatureMax);
            const tempSpan = maxAllowed - minAllowed || 1;
            const leftPct = ((minTemp - minAllowed) / tempSpan) * 100;
            const widthPct = ((maxTemp - minTemp) / tempSpan) * 100;

            return (
              <div
                key={time}
                id={`daily-card-${idx}`}
                className="flex items-center justify-between px-5 py-3.5 bg-white border border-slate-150 rounded-2xl shadow-sm hover:shadow-md transition-all gap-4"
              >
                {/* Day name */}
                <span className="w-28 text-sm font-bold text-slate-700 shrink-0">
                  {getFriendlyDayName(time, idx)}
                </span>

                {/* Condition and icon */}
                <div className="flex items-center gap-2.5 w-32 shrink-0">
                  <div className="p-1 px-1.5 bg-slate-100 rounded-lg shrink-0">
                    <CodeIcon className="w-5 h-5 text-indigo-600 stroke-[2]" />
                  </div>
                  <span className="text-xs font-bold text-slate-500">{condition.label}</span>
                </div>

                {/* Rain Probability indicator */}
                <div className="flex items-center gap-1 w-16 shrink-0 text-xs font-semibold">
                  {rainProb > 15 ? (
                    <>
                      <Droplets className="w-3.5 h-3.5 text-sky-500 shrink-0 animate-pulse" />
                      <span className="text-sky-600 font-bold">{rainProb}%</span>
                    </>
                  ) : (
                    <span className="text-slate-300 font-medium">-</span>
                  )}
                </div>

                {/* Temperature bars */}
                <div className="flex items-center gap-3 w-56 shrink-0 md:flex">
                  <span className="text-xs font-bold text-slate-400 flex items-center shrink-0">
                    <ArrowDown className="w-3 h-3 text-blue-400" />
                    {Math.round(minTemp)}°
                  </span>
                  <div className="hidden sm:block flex-grow h-2 bg-slate-100 rounded-full relative overflow-hidden">
                    <div
                      className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 to-orange-400"
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 flex items-center shrink-0">
                    <ArrowUp className="w-3 h-3 text-orange-400" />
                    {Math.round(maxTemp)}°
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
