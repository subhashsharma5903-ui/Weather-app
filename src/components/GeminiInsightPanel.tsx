import React from "react";
import { WeatherInsight } from "../types";
import { Sparkles, Check, Info, Shirt, CheckCircle, HelpCircle, Loader2 } from "lucide-react";

interface GeminiInsightPanelProps {
  insight: WeatherInsight | null;
  isLoading: boolean;
  error: string | null;
}

export default function GeminiInsightPanel({ insight, isLoading, error }: GeminiInsightPanelProps) {
  // Determine color for activity metric
  const getActivityColor = (score: number) => {
    if (score >= 80) return "text-emerald-500 stroke-emerald-500 bg-emerald-50";
    if (score >= 50) return "text-amber-500 stroke-amber-500 bg-amber-50";
    return "text-rose-500 stroke-rose-500 bg-rose-50";
  };

  const getCircleGradient = (score: number) => {
    if (score >= 80) return "from-emerald-400 to-teal-500";
    if (score >= 50) return "from-amber-400 to-orange-500";
    return "from-rose-400 to-orange-500";
  };

  if (isLoading) {
    return (
      <div
        id="ai-insight-loading"
        className="w-full p-6 bg-gradient-to-r from-violet-50/50 to-indigo-50/30 border border-indigo-200/40 rounded-3xl animate-pulse space-y-4"
      >
        <div className="flex items-center gap-2">
          <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
          <span className="text-sm font-bold text-indigo-600">Consulting Gemini Weather Assistant...</span>
        </div>
        <div className="h-3 bg-indigo-100 rounded w-3/4"></div>
        <div className="h-3 bg-indigo-100 rounded w-1/2"></div>
        <div className="h-3 bg-indigo-100 rounded w-5/6"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        id="ai-insight-error"
        className="w-full p-5 bg-amber-50/70 border border-amber-200 rounded-3xl flex gap-3 text-slate-700"
      >
        <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="text-xs">
          <p className="font-bold text-amber-800">AI Weather Insights Limited</p>
          <p className="mt-1 font-medium">{error}</p>
          <p className="mt-2 text-slate-500">
            Please make sure you have configured your <strong className="text-slate-700">GEMINI_API_KEY</strong> in
            the <strong className="text-slate-700">Settings &gt; Secrets</strong> panel of Google AI Studio.
          </p>
        </div>
      </div>
    );
  }

  if (!insight) return null;

  const colorStyle = getActivityColor(insight.activityScore);

  return (
    <div
      id="ai-insight-panel"
      className="w-full bg-gradient-to-br from-indigo-50/40 via-white to-violet-50/20 border border-slate-200/60 p-6 md:p-8 rounded-3xl shadow-sm space-y-6 relative overflow-hidden"
    >
      {/* Background radial soft light */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-violet-400/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Title block */}
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-600/20">
          <Sparkles className="w-5 h-5 fill-indigo-200 stroke-[1.5]" />
        </div>
        <div>
          <h3 id="ai-panel-title" className="text-lg font-black text-slate-800 tracking-tight flex items-center gap-1.5">
            Gemini Assistant
          </h3>
          <p className="text-[10px] uppercase font-bold tracking-widest text-indigo-500">Personal AI Recommendations</p>
        </div>
      </div>

      {/* Briefing summary */}
      <div id="ai-summary-card" className="p-4 bg-white/70 backdrop-blur rounded-2xl border border-slate-150 relative">
        <p className="text-sm font-semibold text-slate-700 leading-relaxed italic">
          "{insight.summary}"
        </p>
      </div>

      <div id="ai-detail-grid" className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Clothing coach */}
        <div id="ai-clothing-block" className="space-y-3">
          <div className="flex items-center gap-2 text-slate-800">
            <Shirt className="w-4 h-4 text-indigo-600" />
            <h4 className="text-sm font-bold tracking-tight">Clothing Coach</h4>
          </div>
          <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 text-xs text-slate-600 font-medium leading-relaxed">
            {insight.clothingAdvice}
          </div>
        </div>

        {/* Outdoor rating */}
        <div id="ai-activities-score-block" className="space-y-4 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-800">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <h4 className="text-sm font-bold tracking-tight">Outdoor Plan Rating</h4>
          </div>

          <div className="flex items-center gap-4 py-2">
            {/* Svg Radial Progress indicator */}
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle cx="40" cy="40" r="34" className="stroke-slate-100" strokeWidth="8" fill="transparent" />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  className={`stroke-indigo-600/80`}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={213}
                  strokeDashoffset={213 - (213 * insight.activityScore) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-xl font-black text-slate-800">
                {insight.activityScore}%
              </div>
            </div>

            <div className="text-xs text-slate-500 font-medium leading-normal">
              Based on wind, precip probability, and active temperatures today.
            </div>
          </div>
        </div>

        {/* Suitable Activities list */}
        <div id="ai-activities-tasklist" className="space-y-3">
          <div className="flex items-center gap-2 text-slate-800">
            <Check className="w-4 h-4 text-indigo-500" />
            <h4 className="text-sm font-bold tracking-tight">Today's Suggestions</h4>
          </div>
          <ul className="space-y-2">
            {insight.outdoorActivities.map((act, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-xs font-semibold text-slate-600 bg-white/50 px-3 py-2 rounded-xl border border-slate-100"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></div>
                <span>{act}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Atmospheric trivia phenomenon */}
      <div
        id="ai-trivia-card"
        className="p-4 bg-gradient-to-r from-violet-50/50 to-indigo-50/30 border border-indigo-100 rounded-2xl flex items-start gap-3 text-indigo-950 text-xs"
      >
        <HelpCircle className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-indigo-900 block mb-0.5">Atmospheric Trivia</span>
          <p className="font-medium text-slate-600 leading-relaxed">{insight.funFact}</p>
        </div>
      </div>
    </div>
  );
}
