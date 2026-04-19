"use client";

import Image from "next/image";
import { translateEventType } from "../../utils/helpers";
import type { MatchEvent } from "../../types";

interface MatchTimelineProps {
  events: MatchEvent[];
  homeTeamId: number;
}

export default function MatchTimeline({ events, homeTeamId }: MatchTimelineProps) {
  if (!events || events.length === 0) {
    return <p className="text-center text-slate-500 py-8">لا توجد أحداث حتى الآن</p>;
  }

  const getEventIcon = (type: string, detail: string) => {
    if (type === "Goal" && detail !== "Missed Penalty") return "⚽";
    if (type === "Goal" && detail === "Missed Penalty") return "❌";
    if (type === "Card" && detail.includes("Yellow")) return "🟨";
    if (type === "Card" && detail.includes("Red")) return "🟥";
    if (type === "subst") return "🔄";
    if (type === "Var") return "📺";
    return "📌";
  };

  return (
    <div className="relative">
      {/* Central timeline line */}
      <div className="absolute top-0 bottom-0 right-1/2 w-px bg-slate-700/50" />

      <div className="space-y-3">
        {events.map((event, index) => {
          const isHome = event.team.id === homeTeamId;
          return (
            <div
              key={index}
              className={`flex items-center gap-3 animate-fade-in ${isHome ? "flex-row" : "flex-row-reverse"}`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Event content */}
              <div className={`flex-1 ${isHome ? "text-right" : "text-left"}`}>
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm ${
                    event.type === "Goal" && event.detail !== "Missed Penalty"
                      ? "bg-emerald-500/15 border border-emerald-500/30"
                      : event.type === "Card"
                      ? "bg-yellow-500/10 border border-yellow-500/20"
                      : "bg-slate-800/50 border border-slate-700/30"
                  } ${isHome ? "flex-row-reverse" : ""}`}
                >
                  <span className="text-base">{getEventIcon(event.type, event.detail)}</span>
                  <div className={isHome ? "text-right" : "text-left"}>
                    <span className="font-bold text-white block">{event.player.name}</span>
                    <span className="text-slate-400 text-xs">{translateEventType(event.type, event.detail)}</span>
                    {event.assist.name && (
                      <span className="text-slate-500 text-xs block">({event.assist.name})</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Time badge */}
              <div className="flex-shrink-0 z-10 w-12 h-8 flex items-center justify-center bg-slate-800 border border-slate-700 rounded-full text-xs font-bold text-emerald-400 tabular-nums">
                {event.time.elapsed}&apos;{event.time.extra ? `+${event.time.extra}` : ""}
              </div>

              {/* Empty space on other side */}
              <div className="flex-1" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
