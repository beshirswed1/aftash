"use client";

import Image from "next/image";
import type { Lineup } from "../../types";

interface LineupsDisplayProps {
  lineups: Lineup[];
}

export default function LineupsDisplay({ lineups }: LineupsDisplayProps) {
  if (!lineups || lineups.length < 2) {
    return <p className="text-center text-slate-500 py-8">لم يتم الإعلان عن التشكيلات بعد</p>;
  }

  const home = lineups[0];
  const away = lineups[1];

  const renderTeamLineup = (lineup: Lineup, side: "home" | "away") => (
    <div className="flex-1">
      <div className="flex items-center gap-3 mb-4">
        {lineup.team.logo && (
          <Image src={lineup.team.logo} alt={lineup.team.name} width={28} height={28} className="rounded" />
        )}
        <div>
          <h4 className="font-bold text-white text-sm">{lineup.team.name}</h4>
          <p className="text-xs text-emerald-400 font-mono">{lineup.formation}</p>
        </div>
      </div>

      {/* Coach */}
      <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-slate-700/30 rounded-xl">
        {lineup.coach.photo && (
          <Image src={lineup.coach.photo} alt={lineup.coach.name} width={28} height={28} className="rounded-full" />
        )}
        <div>
          <p className="text-xs text-slate-400">المدرب</p>
          <p className="text-sm font-bold text-white">{lineup.coach.name}</p>
        </div>
      </div>

      {/* Starting XI */}
      <div className="space-y-1.5">
        <p className="text-xs text-slate-400 font-bold mb-2">التشكيلة الأساسية</p>
        {lineup.startXI.map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-700/30 transition-colors"
          >
            <span className="w-6 h-6 flex items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold tabular-nums">
              {item.player.number}
            </span>
            <span className="text-sm text-white truncate">{item.player.name}</span>
            <span className="text-[10px] text-slate-500 mr-auto">{item.player.pos}</span>
          </div>
        ))}
      </div>

      {/* Substitutes */}
      <div className="space-y-1.5 mt-4">
        <p className="text-xs text-slate-400 font-bold mb-2">البدلاء</p>
        {lineup.substitutes.map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg opacity-60 hover:opacity-100 transition-opacity"
          >
            <span className="w-6 h-6 flex items-center justify-center rounded-full bg-slate-700/50 text-slate-400 text-xs font-bold tabular-nums">
              {item.player.number}
            </span>
            <span className="text-sm text-slate-300 truncate">{item.player.name}</span>
            <span className="text-[10px] text-slate-500 mr-auto">{item.player.pos}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {renderTeamLineup(home, "home")}
      <div className="hidden md:block w-px bg-slate-700/50" />
      <div className="md:hidden h-px bg-slate-700/50" />
      {renderTeamLineup(away, "away")}
    </div>
  );
}
