"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faChartColumn, faTable, faFutbol, faHandsHelping, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { AppDispatch, RootState } from "../../redux/store";
import { getStandings, getTopScorers, getTopAssists } from "../../redux/slices/statsSlice";
import { STATS_LEAGUES } from "../../utils/constants";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";

type TabType = "standings" | "scorers" | "assists";

export default function StatsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { standings, topScorers, topAssists, loadingStandings, loadingScorers, loadingAssists, error } = useSelector(
    (state: RootState) => state.stats
  );

  const [selectedLeague, setSelectedLeague] = useState(STATS_LEAGUES[0].id);
  const [activeTab, setActiveTab] = useState<TabType>("standings");
  const loading = (activeTab === 'standings' && loadingStandings) || (activeTab === 'scorers' && loadingScorers) || (activeTab === 'assists' && loadingAssists);

  const season = STATS_LEAGUES.find((l) => l.id === selectedLeague)?.season || 2024;

  useEffect(() => {
    switch (activeTab) {
      case "standings":
        dispatch(getStandings({ leagueId: selectedLeague, season }));
        break;
      case "scorers":
        dispatch(getTopScorers({ leagueId: selectedLeague, season }));
        break;
      case "assists":
        dispatch(getTopAssists({ leagueId: selectedLeague, season }));
        break;
    }
  }, [selectedLeague, activeTab, dispatch, season]);

  const tabs: { key: TabType; label: string; icon: any }[] = [
    { key: "standings", label: "الترتيب", icon: faTable },
    { key: "scorers", label: "الهدافون", icon: faFutbol },
    { key: "assists", label: "الصانعون", icon: faHandsHelping },
  ];

  return (
    <div className="container mx-auto px-4 py-5 max-w-4xl">
      <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-400 text-sm font-bold mb-5 transition-colors">
        <FontAwesomeIcon icon={faArrowRight} className="text-xs" /> الرئيسية
      </Link>

      <div className="flex items-center gap-3 mb-5 animate-fade-in">
        <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center">
          <FontAwesomeIcon icon={faChartColumn} className="text-blue-400 text-lg" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white">الإحصائيات</h1>
          <p className="text-xs text-slate-500">ترتيب الدوريات، الهدافون، صانعو الأهداف</p>
        </div>
      </div>

      {/* League Selector */}
      <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-2 no-scrollbar animate-fade-in">
        {STATS_LEAGUES.map((lg) => (
          <button
            key={lg.id}
            onClick={() => setSelectedLeague(lg.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedLeague === lg.id
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm"
                : "bg-slate-800/50 text-slate-400 border border-slate-700/30 hover:text-white hover:bg-slate-800/70"
            }`}
          >
            {lg.name}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1.5 no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
              activeTab === tab.key
                ? "bg-emerald-500/12 text-emerald-400 border border-emerald-500/25"
                : "text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent"
            }`}
          >
            <FontAwesomeIcon icon={tab.icon} className="text-[10px]" /> {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="glass rounded-2xl p-4 sm:p-6 animate-fade-in min-h-[300px]">
        {error && <ErrorState message={error} onRetry={() => {}} />}

        {loading && (
          <div className="flex items-center justify-center py-16">
            <FontAwesomeIcon icon={faSpinner} className="text-emerald-400 text-2xl animate-spin" />
          </div>
        )}

        {!loading && !error && (
          <>
            {/* STANDINGS */}
            {activeTab === "standings" && (
              standings.length === 0 ? <EmptyState message="لا تتوفر بيانات ترتيب" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead>
                      <tr className="text-[11px] text-slate-400 border-b border-slate-700/30">
                        <th className="py-2.5 px-1 font-semibold text-center w-8">#</th>
                        <th className="py-2.5 px-2 font-semibold">الفريق</th>
                        <th className="py-2.5 px-1 font-semibold text-center">لعب</th>
                        <th className="py-2.5 px-1 font-semibold text-center">ف</th>
                        <th className="py-2.5 px-1 font-semibold text-center">ت</th>
                        <th className="py-2.5 px-1 font-semibold text-center">خ</th>
                        <th className="py-2.5 px-1 font-semibold text-center hidden sm:table-cell">أ+</th>
                        <th className="py-2.5 px-1 font-semibold text-center hidden sm:table-cell">أ-</th>
                        <th className="py-2.5 px-1 font-semibold text-center">±</th>
                        <th className="py-2.5 px-1 font-semibold text-center">نقاط</th>
                      </tr>
                    </thead>
                    <tbody>
                      {standings.map((t: any) => (
                        <tr key={t.team.id} className="border-b border-slate-800/20 hover:bg-slate-800/30 transition-colors">
                          <td className="py-2.5 px-1 text-center">
                            <span className={`inline-flex items-center justify-center w-5 h-5 rounded-md text-[10px] font-bold ${
                              t.rank <= 4 ? "bg-emerald-500/15 text-emerald-400" :
                              t.rank >= standings.length - 2 ? "bg-red-500/15 text-red-400" :
                              "text-slate-400"
                            }`}>{t.rank}</span>
                          </td>
                          <td className="py-2.5 px-2">
                            <Link href={`/team/${t.team.id}`} className="flex items-center gap-2 group">
                              {t.team.logo && <Image src={t.team.logo} alt="" width={20} height={20} className="w-5 h-5 object-contain" />}
                              <span className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors truncate max-w-[120px] sm:max-w-[200px]">{t.team.name}</span>
                            </Link>
                          </td>
                          <td className="py-2.5 px-1 text-center text-xs text-slate-300 tabular-nums">{t.all.played}</td>
                          <td className="py-2.5 px-1 text-center text-xs text-emerald-400 tabular-nums">{t.all.win}</td>
                          <td className="py-2.5 px-1 text-center text-xs text-slate-400 tabular-nums">{t.all.draw}</td>
                          <td className="py-2.5 px-1 text-center text-xs text-red-400 tabular-nums">{t.all.lose}</td>
                          <td className="py-2.5 px-1 text-center text-xs text-slate-300 tabular-nums hidden sm:table-cell">{t.all.goals.for}</td>
                          <td className="py-2.5 px-1 text-center text-xs text-slate-300 tabular-nums hidden sm:table-cell">{t.all.goals.against}</td>
                          <td className="py-2.5 px-1 text-center text-xs tabular-nums">
                            <span className={t.goalsDiff > 0 ? 'text-emerald-400' : t.goalsDiff < 0 ? 'text-red-400' : 'text-slate-400'}>
                              {t.goalsDiff > 0 ? `+${t.goalsDiff}` : t.goalsDiff}
                            </span>
                          </td>
                          <td className="py-2.5 px-1 text-center">
                            <span className="text-xs font-black text-white bg-slate-700/40 px-2 py-0.5 rounded-md tabular-nums">{t.points}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}

            {/* SCORERS */}
            {activeTab === "scorers" && (
              topScorers.length === 0 ? <EmptyState message="لا تتوفر بيانات هدافين" /> : (
                <div className="space-y-2">
                  {topScorers.map((p: any, i: number) => (
                    <Link key={p.player.id} href={`/player/${p.player.id}`} className="block group">
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 group-hover:bg-slate-800/50 border border-slate-700/10 group-hover:border-emerald-500/20 transition-all">
                        <span className={`w-6 h-6 rounded-lg text-center text-[10px] font-black flex items-center justify-center ${
                          i < 3 ? "bg-yellow-500/15 text-yellow-400" : "bg-slate-700/30 text-slate-400"
                        }`}>{i + 1}</span>
                        {p.player.photo ? (
                          <Image src={p.player.photo} alt="" width={36} height={36} className="w-9 h-9 rounded-full object-cover border-2 border-slate-700" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-slate-700" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate group-hover:text-emerald-400 transition-colors">{p.player.name}</p>
                          <p className="text-[10px] text-slate-500 truncate">{p.statistics?.[0]?.team?.name || "—"}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-black text-emerald-400 tabular-nums">{p.statistics?.[0]?.goals?.total || 0}</p>
                          <p className="text-[9px] text-slate-500">هدف</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )
            )}

            {/* ASSISTS */}
            {activeTab === "assists" && (
              topAssists.length === 0 ? <EmptyState message="لا تتوفر بيانات صانعي أهداف" /> : (
                <div className="space-y-2">
                  {topAssists.map((p: any, i: number) => (
                    <Link key={p.player.id} href={`/player/${p.player.id}`} className="block group">
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 group-hover:bg-slate-800/50 border border-slate-700/10 group-hover:border-emerald-500/20 transition-all">
                        <span className={`w-6 h-6 rounded-lg text-center text-[10px] font-black flex items-center justify-center ${
                          i < 3 ? "bg-blue-500/15 text-blue-400" : "bg-slate-700/30 text-slate-400"
                        }`}>{i + 1}</span>
                        {p.player.photo ? (
                          <Image src={p.player.photo} alt="" width={36} height={36} className="w-9 h-9 rounded-full object-cover border-2 border-slate-700" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-slate-700" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate group-hover:text-emerald-400 transition-colors">{p.player.name}</p>
                          <p className="text-[10px] text-slate-500 truncate">{p.statistics?.[0]?.team?.name || "—"}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-black text-blue-400 tabular-nums">{p.statistics?.[0]?.goals?.assists || 0}</p>
                          <p className="text-[9px] text-slate-500">تمريرة</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
