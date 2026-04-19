"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircle, faClock, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import { translateStatus, isMatchLive, isMatchNotStarted, isMatchFinished, formatTime } from "../../utils/helpers";
import { getLeagueArabicName } from "../../utils/constants";
import type { Fixture } from "../../types";

export default function MatchCard({ match }: { match: Fixture }) {
  const router = useRouter();
  const live = isMatchLive(match.fixture.status.short);
  const notStarted = isMatchNotStarted(match.fixture.status.short);
  const finished = isMatchFinished(match.fixture.status.short);
  const statusText = translateStatus(match.fixture.status.short);
  const arabicLeague = getLeagueArabicName(match.league.id) || match.league.name;

  return (
    <div
      onClick={() => router.push(`/match/${match.fixture.id}`)}
      className={`group relative block rounded-2xl p-4 sm:p-5 border transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${
        live
          ? "bg-gradient-to-br from-slate-800/90 to-slate-800/60 border-red-500/30 shadow-[0_0_25px_rgba(239,68,68,0.08)] hover:shadow-[0_0_30px_rgba(239,68,68,0.15)]"
          : "bg-slate-800/40 border-slate-700/20 hover:border-emerald-500/30 hover:bg-slate-800/60"
      } backdrop-blur-sm`}
    >
      {/* League & Status Row */}
      <div className="flex items-center justify-between mb-3.5 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {match.league.logo && (
            <Image src={match.league.logo} alt="" width={16} height={16} className="w-4 h-4 rounded-sm flex-shrink-0" />
          )}
          <span className="text-[11px] text-slate-400 font-medium truncate">{arabicLeague}</span>
        </div>
        <span
          className={`text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 flex-shrink-0 ${
            live ? "bg-red-500/15 text-red-400" : finished ? "bg-slate-700/50 text-slate-400" : "bg-blue-500/10 text-blue-400"
          }`}
        >
          {live && <FontAwesomeIcon icon={faCircle} className="text-[5px] animate-pulse" />}
          {live && match.fixture.status.elapsed ? `${match.fixture.status.elapsed}'` : ""}
          {!live && notStarted && <FontAwesomeIcon icon={faClock} className="text-[9px]" />}
          {!live && statusText}
        </span>
      </div>

      {/* Teams & Score */}
      <div className="space-y-2.5">
        {/* Home Team Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <Link href={`/team/${match.teams.home.id}`} onClick={(e) => e.stopPropagation()} className="flex-shrink-0 hover:scale-110 transition-transform relative z-10">
              {match.teams.home.logo && (
                <Image src={match.teams.home.logo} alt="" width={32} height={32} className="w-8 h-8 object-contain" />
              )}
            </Link>
            <span className={`text-sm font-bold truncate ${match.teams.home.winner ? "text-emerald-400" : "text-white"}`}>
              {match.teams.home.name}
            </span>
          </div>
          <span className={`text-lg font-black tabular-nums w-6 text-center ${
            live ? "text-white" : finished && match.teams.home.winner ? "text-emerald-400" : "text-slate-300"
          }`}>
            {notStarted ? "" : (match.goals.home ?? "-")}
          </span>
        </div>

        {/* Away Team Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <Link href={`/team/${match.teams.away.id}`} onClick={(e) => e.stopPropagation()} className="flex-shrink-0 hover:scale-110 transition-transform relative z-10">
              {match.teams.away.logo && (
                <Image src={match.teams.away.logo} alt="" width={32} height={32} className="w-8 h-8 object-contain" />
              )}
            </Link>
            <span className={`text-sm font-bold truncate ${match.teams.away.winner ? "text-emerald-400" : "text-white"}`}>
              {match.teams.away.name}
            </span>
          </div>
          <span className={`text-lg font-black tabular-nums w-6 text-center ${
            live ? "text-white" : finished && match.teams.away.winner ? "text-emerald-400" : "text-slate-300"
          }`}>
            {notStarted ? "" : (match.goals.away ?? "-")}
          </span>
        </div>
      </div>

      {/* Time or venue for upcoming */}
      {notStarted && (
        <div className="mt-3 pt-2.5 border-t border-slate-700/30 flex items-center justify-center gap-2 text-slate-400">
          <FontAwesomeIcon icon={faClock} className="text-[10px]" />
          <span className="text-xs font-bold tabular-nums">{formatTime(match.fixture.date)}</span>
        </div>
      )}
    </div>
  );
}
