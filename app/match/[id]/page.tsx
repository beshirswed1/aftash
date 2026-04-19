"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircle, faArrowRight, faChartBar, faUsers, faClock, faFutbol, faTv, faLocationDot, faPlay } from "@fortawesome/free-solid-svg-icons";
import { AppDispatch, RootState } from "../../../redux/store";
import { getMatchDetails, getH2H, clearMatchDetails } from "../../../redux/slices/matchesSlice";
import { translateStatus, isMatchLive, isMatchNotStarted, isMatchFinished, formatDate, formatTime } from "../../../utils/helpers";
import { getLeagueArabicName } from "../../../utils/constants";
import MatchTimeline from "../../components/MatchTimeline";
import StatsBar from "../../components/StatsBar";
import LineupsDisplay from "../../components/LineupsDisplay";
import LoadingSkeleton from "../../components/LoadingSkeleton";
import ErrorState from "../../components/ErrorState";
import MatchCard from "../../components/MatchCard";

type TabType = "events" | "stats" | "lineups" | "h2h";

export default function MatchDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const dispatch = useDispatch<AppDispatch>();

  // FIX: Read from the correct nested state path
  const { selectedMatch, loadingDetails, error } = useSelector(
    (state: RootState) => state.matches
  );

  const match = selectedMatch.details;
  const matchEvents = selectedMatch.events;
  const matchStats = selectedMatch.stats;
  const matchLineups = selectedMatch.lineups;
  const h2h = selectedMatch.h2h;

  const [activeTab, setActiveTab] = useState<TabType>("events");
  const [showStream, setShowStream] = useState(false);

  useEffect(() => {
    if (id) dispatch(getMatchDetails(id));
    return () => { dispatch(clearMatchDetails()); };
  }, [id, dispatch]);

  useEffect(() => {
    if (match) {
      dispatch(getH2H({ teamOneId: match.teams.home.id, teamTwoId: match.teams.away.id }));
    }
  }, [match?.fixture?.id, dispatch]);

  // Auto-refresh for live matches
  useEffect(() => {
    if (match && isMatchLive(match.fixture.status.short)) {
      const interval = setInterval(() => dispatch(getMatchDetails(id)), 45000);
      return () => clearInterval(interval);
    }
  }, [match?.fixture?.status?.short, id, dispatch]);

  if (loadingDetails && !match) return <div className="container mx-auto px-4 py-8 max-w-4xl"><LoadingSkeleton type="detail" /></div>;
  if (error) return <div className="container mx-auto px-4 py-8 max-w-4xl"><ErrorState message={error} onRetry={() => dispatch(getMatchDetails(id))} /></div>;
  if (!match) return null;

  const live = isMatchLive(match.fixture.status.short);
  const notStarted = isMatchNotStarted(match.fixture.status.short);
  const arabicLeague = getLeagueArabicName(match.league.id) || match.league.name;

  const tabs: { key: TabType; label: string; icon: any }[] = [
    { key: "events", label: "الأحداث", icon: faClock },
    { key: "stats", label: "الإحصائيات", icon: faChartBar },
    { key: "lineups", label: "التشكيلة", icon: faUsers },
    { key: "h2h", label: "مواجهات سابقة", icon: faFutbol },
  ];

  return (
    <div className="container mx-auto px-4 py-5 max-w-4xl">
      <Link href="/live" className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-400 text-sm font-bold mb-5 transition-colors">
        <FontAwesomeIcon icon={faArrowRight} className="text-xs" /> العودة
      </Link>

      {/* MATCH HEADER */}
      <div className={`glass rounded-2xl p-5 sm:p-7 mb-5 animate-fade-in relative overflow-hidden ${live ? "border-red-500/20" : ""}`}>
        {live && <div className="absolute inset-0 bg-gradient-to-b from-red-500/3 to-transparent pointer-events-none" />}
        <div className="flex items-center justify-center gap-2 mb-5">
          {match.league.logo && <Image src={match.league.logo} alt="" width={20} height={20} className="rounded-sm" />}
          <span className="text-xs text-slate-400 font-medium">{arabicLeague}</span>
          {match.league.round && <span className="text-[10px] text-slate-500">· {match.league.round}</span>}
        </div>

        <div className="flex items-center justify-between gap-3 sm:gap-6">
          <Link href={`/team/${match.teams.home.id}`} className="flex-1 flex flex-col items-center gap-2.5 text-center group">
            {match.teams.home.logo && <Image src={match.teams.home.logo} alt="" width={64} height={64} className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-lg group-hover:scale-110 transition-transform" />}
            <h2 className="text-xs sm:text-sm font-black text-white group-hover:text-emerald-400 transition-colors">{match.teams.home.name}</h2>
          </Link>

          <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
            {notStarted ? (
              <>
                <p className="text-2xl sm:text-3xl font-black text-slate-200 tabular-nums">{formatTime(match.fixture.date)}</p>
                <p className="text-[10px] text-slate-500">{formatDate(match.fixture.date)}</p>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2.5">
                  <span className="text-3xl sm:text-4xl font-black text-white tabular-nums">{match.goals.home ?? 0}</span>
                  <span className="text-xl text-slate-600">-</span>
                  <span className="text-3xl sm:text-4xl font-black text-white tabular-nums">{match.goals.away ?? 0}</span>
                </div>
                {match.score.halftime.home !== null && (
                  <p className="text-[10px] text-slate-500 tabular-nums">الشوط الأول {match.score.halftime.home} - {match.score.halftime.away}</p>
                )}
              </>
            )}
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full mt-1 flex items-center gap-1 ${live ? "bg-red-500/15 text-red-400 animate-pulse" : "bg-slate-700/40 text-slate-400"}`}>
              {live && <FontAwesomeIcon icon={faCircle} className="text-[4px]" />}
              {live && match.fixture.status.elapsed ? `${match.fixture.status.elapsed}' ` : ""}{translateStatus(match.fixture.status.short)}
            </span>
          </div>

          <Link href={`/team/${match.teams.away.id}`} className="flex-1 flex flex-col items-center gap-2.5 text-center group">
            {match.teams.away.logo && <Image src={match.teams.away.logo} alt="" width={64} height={64} className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-lg group-hover:scale-110 transition-transform" />}
            <h2 className="text-xs sm:text-sm font-black text-white group-hover:text-emerald-400 transition-colors">{match.teams.away.name}</h2>
          </Link>
        </div>

        <div className="flex items-center justify-center gap-4 mt-4 text-[10px] text-slate-500 flex-wrap">
          {match.fixture.venue.name && <span className="flex items-center gap-1"><FontAwesomeIcon icon={faLocationDot} className="text-[8px]" /> {match.fixture.venue.name}</span>}
          {match.fixture.referee && <span>⚖️ {match.fixture.referee}</span>}
        </div>

        {/* Live Stream Button */}
        {live && (
          <div className="flex justify-center mt-4">
            <button
              onClick={() => setShowStream(!showStream)}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-500 text-white font-bold rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-red-500/20"
            >
              <FontAwesomeIcon icon={showStream ? faCircle : faPlay} className={`text-xs ${showStream ? 'animate-pulse' : ''}`} />
              {showStream ? 'إخفاء البث' : 'مشاهدة البث المباشر'}
            </button>
          </div>
        )}
      </div>

      {/* LIVE STREAM EMBED */}
      {live && showStream && (
        <div className="glass rounded-2xl overflow-hidden mb-5 animate-scale-in">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 border-b border-red-500/20">
            <FontAwesomeIcon icon={faTv} className="text-red-400 text-xs" />
            <span className="text-xs font-bold text-red-400">بث مباشر</span>
            <span className="relative flex h-2 w-2 mr-auto">
              <span className="animate-ping absolute h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative rounded-full h-2 w-2 bg-red-500" />
            </span>
          </div>
          <div className="aspect-video bg-slate-800 flex items-center justify-center">
            <div className="text-center p-8">
              <FontAwesomeIcon icon={faTv} className="text-4xl text-slate-600 mb-3" />
              <p className="text-slate-400 text-sm font-bold">البث المباشر متاح</p>
              <p className="text-slate-500 text-xs mt-1">يتم البحث عن رابط البث...</p>
            </div>
          </div>
        </div>
      )}

      {/* TABS */}
      <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1.5 no-scrollbar">
        {tabs.map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
              activeTab === tab.key ? "bg-emerald-500/12 text-emerald-400 border border-emerald-500/25" : "text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent"
            }`}>
            <FontAwesomeIcon icon={tab.icon} className="text-[10px]" /> {tab.label}
          </button>
        ))}
      </div>

      <div className="glass rounded-2xl p-5 sm:p-6 animate-fade-in min-h-[250px]">
        {activeTab === "events" && <MatchTimeline events={matchEvents} homeTeamId={match.teams.home.id} />}
        {activeTab === "stats" && <StatsBar stats={matchStats} />}
        {activeTab === "lineups" && <LineupsDisplay lineups={matchLineups} />}
        {activeTab === "h2h" && (
          <div>
            <h3 className="text-sm font-bold text-white mb-4">آخر 5 مواجهات</h3>
            {h2h.length === 0 ? <p className="text-slate-500 text-center py-6 text-sm">لا توجد مواجهات سابقة</p> : (
              <div className="space-y-2.5">{h2h.map((m) => <MatchCard key={m.fixture.id} match={m} />)}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
