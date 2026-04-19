"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircle, faArrowRight, faTv, faCalendarAlt, faFilter, faSync } from "@fortawesome/free-solid-svg-icons";
import { AppDispatch, RootState } from "../../redux/store";
import { getLiveMatches, getTodaysMatches, getTomorrowsMatches, getYesterdaysMatches } from "../../redux/slices/matchesSlice";
import MatchCard from "../components/MatchCard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import type { Fixture } from "../../types";

type DayTab = "live" | "yesterday" | "today" | "tomorrow";

export default function LivePage() {
  const dispatch = useDispatch<AppDispatch>();
  const { liveMatches, todaysMatches, tomorrowsMatches, yesterdaysMatches, loadingLive, loadingToday, loadingTomorrow, loadingYesterday, error } = useSelector(
    (state: RootState) => state.matches
  );

  const [activeDay, setActiveDay] = useState<DayTab>("live");
  const [filterLeague, setFilterLeague] = useState<number | null>(null);

  useEffect(() => {
    dispatch(getLiveMatches());
    dispatch(getTodaysMatches());
    dispatch(getTomorrowsMatches());
    dispatch(getYesterdaysMatches());
  }, [dispatch]);

  // Auto-refresh live matches
  useEffect(() => {
    const interval = setInterval(() => dispatch(getLiveMatches()), 45000);
    return () => clearInterval(interval);
  }, [dispatch]);

  const getActiveMatches = (): Fixture[] => {
    switch (activeDay) {
      case "live": return liveMatches;
      case "yesterday": return yesterdaysMatches;
      case "today": return todaysMatches;
      case "tomorrow": return tomorrowsMatches;
    }
  };

  const activeMatches = getActiveMatches();
  const filtered = filterLeague
    ? activeMatches.filter((m) => m.league.id === filterLeague)
    : activeMatches;

  // Group by league
  const grouped = filtered.reduce((acc: Record<string, Fixture[]>, match) => {
    const key = `${match.league.id}_${match.league.name}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(match);
    return acc;
  }, {});

  const uniqueLeagues = Array.from(
    new Map(activeMatches.map((m) => [m.league.id, { id: m.league.id, name: m.league.name, logo: m.league.logo }])).values()
  );

  const isLoading = (activeDay === "live" && loadingLive) || (activeDay === "today" && loadingToday) || (activeDay === "yesterday" && loadingYesterday) || (activeDay === "tomorrow" && loadingTomorrow);

  const dayTabs: { key: DayTab; label: string; count: number; color: string; icon: any }[] = [
    { key: "live", label: "مباشر", count: liveMatches.length, color: "red", icon: faCircle },
    { key: "yesterday", label: "الأمس", count: yesterdaysMatches.length, color: "slate", icon: faCalendarAlt },
    { key: "today", label: "اليوم", count: todaysMatches.length, color: "emerald", icon: faCalendarAlt },
    { key: "tomorrow", label: "الغد", count: tomorrowsMatches.length, color: "blue", icon: faCalendarAlt },
  ];

  return (
    <div className="container mx-auto px-4 py-5 max-w-5xl">
      <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-400 text-sm font-bold mb-5 transition-colors">
        <FontAwesomeIcon icon={faArrowRight} className="text-xs" /> الرئيسية
      </Link>

      {/* Page Header */}
      <div className="flex items-center justify-between mb-5 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center">
            <FontAwesomeIcon icon={faTv} className="text-red-400 text-lg" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white">المباريات</h1>
            <p className="text-xs text-slate-500">بث مباشر ومباريات اليوم والغد والأمس</p>
          </div>
        </div>
        <button
          onClick={() => { dispatch(getLiveMatches()); dispatch(getTodaysMatches()); dispatch(getTomorrowsMatches()); dispatch(getYesterdaysMatches()); }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/60 text-slate-400 hover:text-emerald-400 text-xs font-bold border border-slate-700/30 hover:border-emerald-500/30 transition-all"
        >
          <FontAwesomeIcon icon={faSync} className="text-[10px]" /> تحديث
        </button>
      </div>

      {/* Day Tabs */}
      <div className="flex items-center gap-1 mb-5 bg-slate-800/60 rounded-xl p-1 border border-slate-700/30 overflow-x-auto no-scrollbar animate-fade-in">
        {dayTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setFilterLeague(null); setActiveDay(tab.key); }}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex-1 justify-center ${
              activeDay === tab.key
                ? tab.key === "live" ? "bg-red-500/15 text-red-400 shadow-sm" : "bg-emerald-500/15 text-emerald-400 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FontAwesomeIcon icon={tab.icon} className={`text-[8px] ${tab.key === "live" && activeDay === "live" ? "animate-pulse" : ""}`} />
            {tab.label}
            {tab.count > 0 && <span className="text-[10px] opacity-70">({tab.count})</span>}
          </button>
        ))}
      </div>

      {/* League Filters */}
      {uniqueLeagues.length > 1 && (
        <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-2 no-scrollbar animate-fade-in">
          <button
            onClick={() => setFilterLeague(null)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              !filterLeague ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : "bg-slate-800/50 text-slate-400 border border-slate-700/30 hover:text-white"
            }`}
          >
            <FontAwesomeIcon icon={faFilter} className="text-[9px]" /> الكل
          </button>
          {uniqueLeagues.map((lg) => (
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

      {/* Content */}
      {error && <ErrorState message={error} onRetry={() => { dispatch(getLiveMatches()); dispatch(getTodaysMatches()); }} />}
      {isLoading && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{[...Array(6)].map((_, i) => <LoadingSkeleton key={i} />)}</div>}

      {!isLoading && !error && filtered.length === 0 && (
        <EmptyState
          message={
            activeDay === "live" ? "لا توجد مباريات مباشرة حالياً في البطولات المتابعة" :
            activeDay === "yesterday" ? "لا توجد مباريات مسجلة أمس" :
            activeDay === "today" ? "لا توجد مباريات مجدولة اليوم" :
            "لا توجد مباريات مجدولة غداً"
          }
        />
      )}

      {!isLoading && Object.keys(grouped).length > 0 && (
        <div className="space-y-6">
          {Object.entries(grouped).map(([key, matches]) => (
            <div key={key} className="animate-fade-in">
              <div className="flex items-center gap-2 mb-3 px-1">
                {matches[0]?.league?.logo && <Image src={matches[0].league.logo} alt="" width={18} height={18} className="w-4.5 h-4.5 rounded-sm" />}
                <h3 className="text-xs font-bold text-slate-300">{matches[0]?.league?.name}</h3>
                {matches[0]?.league?.country && <span className="text-[10px] text-slate-500">· {matches[0].league.country}</span>}
                <span className="text-[10px] text-slate-600">({matches.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {matches.map((m) => <MatchCard key={m.fixture.id} match={m} />)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
