"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircle, faBolt, faArrowLeft, faTv, faFilter, faCalendarAlt, faFutbol, faChevronLeft, faChevronRight, faTrophy, faChartPie } from "@fortawesome/free-solid-svg-icons";
import { AppDispatch, RootState } from "../redux/store";
import { getLiveMatches, getTodaysMatches, getTomorrowsMatches, getYesterdaysMatches } from "../redux/slices/matchesSlice";
import { ALLOWED_LEAGUES, ALLOWED_CUPS } from "../utils/constants";
import MatchCard from "./components/MatchCard";
import LoadingSkeleton from "./components/LoadingSkeleton";
import EmptyState from "./components/EmptyState";
import ErrorState from "./components/ErrorState";
import type { Fixture } from "../types";

type DayTab = "yesterday" | "today" | "tomorrow";

export default function Home() {
  const dispatch = useDispatch<AppDispatch>();
  const { liveMatches, todaysMatches, tomorrowsMatches, yesterdaysMatches, loadingLive, loadingToday, loadingTomorrow, loadingYesterday, error } = useSelector(
    (state: RootState) => state.matches
  );
  const [filterLeague, setFilterLeague] = useState<number | null>(null);
  const [activeDay, setActiveDay] = useState<DayTab>("today");

  useEffect(() => {
    dispatch(getLiveMatches());
    dispatch(getTodaysMatches());
    dispatch(getTomorrowsMatches());
    dispatch(getYesterdaysMatches());
  }, [dispatch]);

  // Get active matches based on day tab
  const getActiveMatches = (): Fixture[] => {
    switch (activeDay) {
      case "yesterday": return yesterdaysMatches;
      case "today": return todaysMatches;
      case "tomorrow": return tomorrowsMatches;
    }
  };

  const activeMatches = getActiveMatches();
  const filteredMatches = filterLeague
    ? activeMatches.filter((m) => m.league.id === filterLeague)
    : activeMatches;

  // Group by league
  const groupedMatches = filteredMatches.reduce((acc: Record<string, Fixture[]>, match) => {
    const key = `${match.league.id}_${match.league.name}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(match);
    return acc;
  }, {});

  // Unique leagues in active matches for filter chips
  const availableLeagues = Array.from(
    new Map(activeMatches.map((m) => [m.league.id, { id: m.league.id, name: m.league.name, logo: m.league.logo }])).values()
  );

  const isLoading = (activeDay === "today" && loadingToday) || (activeDay === "yesterday" && loadingYesterday) || (activeDay === "tomorrow" && loadingTomorrow);

  const dayTabs: { key: DayTab; label: string; count: number }[] = [
    { key: "yesterday", label: "الأمس", count: yesterdaysMatches.length },
    { key: "today", label: "اليوم", count: todaysMatches.length },
    { key: "tomorrow", label: "الغد", count: tomorrowsMatches.length },
  ];

  return (
    <div className="flex flex-col w-full">
      {/* ===== HERO ===== */}
      <section className="relative flex flex-col items-center justify-center min-h-[55vh] px-4 overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[350px] bg-emerald-500/6 blur-[130px] rounded-full pointer-events-none" />

        <div className="container mx-auto text-center z-10 animate-fade-in max-w-3xl">
          {liveMatches.length > 0 && (
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-red-500/30 bg-red-500/8 text-red-400 mb-6 text-[13px] font-bold animate-fade-in-down">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-red-400 opacity-75" /><span className="relative rounded-full h-2 w-2 bg-red-500" /></span>
              {liveMatches.length} مباراة مباشرة الآن
            </div>
          )}

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-5 leading-[1.15]">
            كل ما يخص{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-emerald-400 to-teal-500">كرة القدم</span>
            {" "}في مكان واحد
          </h1>
          <p className="text-base sm:text-lg text-slate-400 max-w-xl mx-auto mb-8 leading-relaxed">
            بث مباشر · إحصائيات لحظية · تحليلات · أندية ولاعبون
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/live" className="group flex items-center gap-2.5 px-7 py-3.5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-slate-900 font-black rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg animate-glow">
              <FontAwesomeIcon icon={faTv} />
              <span>البث المباشر</span>
            </Link>
            <Link href="/leagues" className="group flex items-center gap-2.5 px-7 py-3.5 bg-slate-800/80 text-white font-bold rounded-xl border border-slate-700 hover:border-emerald-500/40 transition-all duration-300 hover:scale-105 active:scale-95">
              <FontAwesomeIcon icon={faTrophy} className="text-emerald-400" />
              <span>الدوريات</span>
            </Link>
            <Link href="/stats" className="group flex items-center gap-2.5 px-7 py-3.5 bg-slate-800/80 text-white font-bold rounded-xl border border-slate-700 hover:border-emerald-500/40 transition-all duration-300 hover:scale-105 active:scale-95">
              <FontAwesomeIcon icon={faChartPie} className="text-emerald-400" />
              <span>الإحصائيات</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== LIVE MATCHES ===== */}
      {liveMatches.length > 0 && (
        <section className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-5 animate-fade-in">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/25">
              <FontAwesomeIcon icon={faCircle} className="text-red-500 text-[7px] animate-pulse" />
              <h2 className="text-base font-black text-white">مباشر الآن</h2>
              <span className="text-xs text-red-400 font-bold">({liveMatches.length})</span>
            </div>
            <Link href="/live" className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 transition-colors">
              الكل <FontAwesomeIcon icon={faArrowLeft} className="text-[9px]" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {liveMatches.slice(0, 8).map((match) => (
              <MatchCard key={match.fixture.id} match={match} />
            ))}
          </div>
        </section>
      )}

      {/* ===== DAY MATCHES (Yesterday / Today / Tomorrow) ===== */}
      <section className="container mx-auto px-4 py-8">
        {/* Day Tabs */}
        <div className="flex items-center gap-2 mb-5 animate-fade-in">
          <div className="flex items-center gap-1 bg-slate-800/60 rounded-xl p-1 border border-slate-700/30">
            {dayTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => { setFilterLeague(null); setActiveDay(tab.key); }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  activeDay === tab.key
                    ? "bg-emerald-500/15 text-emerald-400 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <FontAwesomeIcon icon={faCalendarAlt} className="text-[9px]" />
                {tab.label}
                {tab.count > 0 && <span className="text-[10px] opacity-70">({tab.count})</span>}
              </button>
            ))}
          </div>
        </div>

        {/* League Filter Chips */}
        {availableLeagues.length > 1 && (
          <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-2 no-scrollbar animate-fade-in">
            <button
              onClick={() => setFilterLeague(null)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                !filterLeague ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : "bg-slate-800/50 text-slate-400 border border-slate-700/30 hover:text-white"
              }`}
            >
              <FontAwesomeIcon icon={faFilter} className="text-[9px]" />
              الكل ({activeMatches.length})
            </button>
            {availableLeagues.map((lg) => (
              <button
                key={lg.id}
                onClick={() => setFilterLeague(lg.id === filterLeague ? null : lg.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  filterLeague === lg.id ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : "bg-slate-800/50 text-slate-400 border border-slate-700/30 hover:text-white"
                }`}
              >
                {lg.logo && <Image src={lg.logo} alt="" width={14} height={14} className="w-3.5 h-3.5 rounded-sm" />}
                {lg.name}
              </button>
            ))}
          </div>
        )}

        {error && <ErrorState message={error} onRetry={() => { dispatch(getLiveMatches()); dispatch(getTodaysMatches()); dispatch(getTomorrowsMatches()); dispatch(getYesterdaysMatches()); }} />}
        {isLoading && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">{[...Array(8)].map((_, i) => <LoadingSkeleton key={i} />)}</div>}
        {!isLoading && !error && filteredMatches.length === 0 && <EmptyState message={`لا توجد مباريات مجدولة ${activeDay === 'yesterday' ? 'أمس' : activeDay === 'today' ? 'اليوم' : 'غداً'} في هذه البطولات`} />}

        {!isLoading && Object.keys(groupedMatches).length > 0 && (
          <div className="space-y-6">
            {Object.entries(groupedMatches).map(([key, matches]) => (
              <div key={key} className="animate-fade-in">
                <div className="flex items-center gap-2 mb-3 px-1">
                  {matches[0]?.league?.logo && <Image src={matches[0].league.logo} alt="" width={18} height={18} className="w-4.5 h-4.5 rounded-sm" />}
                  <h3 className="text-xs font-bold text-slate-300">{matches[0]?.league?.name}</h3>
                  {matches[0]?.league?.country && <span className="text-[10px] text-slate-500">· {matches[0].league.country}</span>}
                  <span className="text-[10px] text-slate-600">({matches.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {matches.map((m) => <MatchCard key={m.fixture.id} match={m} />)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ===== QUICK LINKS - Leagues ===== */}
      <section className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-5 animate-fade-in">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
            <FontAwesomeIcon icon={faTrophy} className="text-emerald-400 text-xs" />
            <h2 className="text-base font-black text-white">الدوريات والبطولات</h2>
          </div>
          <Link href="/leagues" className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 transition-colors">
            عرض الكل <FontAwesomeIcon icon={faArrowLeft} className="text-[9px]" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {[...ALLOWED_LEAGUES, ...ALLOWED_CUPS.slice(0, 3)].map((lg) => (
            <Link
              key={lg.id}
              href={`/league/${lg.id}`}
              className="glass rounded-xl p-4 text-center hover:border-emerald-500/30 transition-all duration-300 hover:scale-[1.03] active:scale-95 group"
            >
              <p className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors truncate">{lg.name}</p>
              <p className="text-[10px] text-slate-500 mt-1">{lg.country}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
