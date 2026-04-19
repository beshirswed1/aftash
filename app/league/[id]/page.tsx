"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faTable, faFutbol, faChartBar, faHandsHelping, faTrophy, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { fetchStandings, fetchTopScorers, fetchTopAssists, fetchLeagueFixtures } from "../../../services/apiFootball";
import { ALL_COMPETITIONS, getLeagueArabicName } from "../../../utils/constants";
import { formatTime } from "../../../utils/helpers";
import LoadingSkeleton from "../../components/LoadingSkeleton";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";

type TabType = "standings" | "fixtures" | "scorers" | "assists";

export default function LeagueDetailPage() {
  const params = useParams();
  const leagueId = Number(params.id);

  const leagueInfo = ALL_COMPETITIONS.find((l) => l.id === leagueId);
  const arabicName = getLeagueArabicName(leagueId) || `دوري #${leagueId}`;
  const season = leagueInfo?.season || 2024;

  const [activeTab, setActiveTab] = useState<TabType>("standings");
  const [standings, setStandings] = useState<any[]>([]);
  const [fixtures, setFixtures] = useState<any[]>([]);
  const [scorers, setScorers] = useState<any[]>([]);
  const [assists, setAssists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async (tab: TabType) => {
    setLoading(true);
    setError(null);
    try {
      switch (tab) {
        case "standings": {
          if (standings.length > 0) { setLoading(false); return; }
          const data = await fetchStandings(leagueId, season);
          setStandings(data.response?.[0]?.league?.standings?.[0] || []);
          break;
        }
        case "fixtures": {
          if (fixtures.length > 0) { setLoading(false); return; }
          const data = await fetchLeagueFixtures(leagueId, season);
          setFixtures(data.response || []);
          break;
        }
        case "scorers": {
          if (scorers.length > 0) { setLoading(false); return; }
          const data = await fetchTopScorers(leagueId, season);
          setScorers(data.response || []);
          break;
        }
        case "assists": {
          if (assists.length > 0) { setLoading(false); return; }
          const data = await fetchTopAssists(leagueId, season);
          setAssists(data.response || []);
          break;
        }
      }
    } catch (e: any) {
      setError(e.message || "فشل تحميل البيانات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(activeTab);
  }, [activeTab, leagueId]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
  };

  const tabs: { key: TabType; label: string; icon: any }[] = [
    { key: "standings", label: "الترتيب", icon: faTable },
    { key: "fixtures", label: "المباريات القادمة", icon: faFutbol },
    { key: "scorers", label: "الهدافون", icon: faChartBar },
    { key: "assists", label: "الصانعون", icon: faHandsHelping },
  ];

  return (
    <div className="container mx-auto px-4 py-5 max-w-4xl">
      <Link href="/leagues" className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-400 text-sm font-bold mb-5 transition-colors">
        <FontAwesomeIcon icon={faArrowRight} className="text-xs" /> الدوريات
      </Link>

      {/* League Header */}
      <div className="glass rounded-2xl p-6 sm:p-8 mb-5 text-center animate-fade-in relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/3 to-transparent pointer-events-none" />
        <FontAwesomeIcon icon={faTrophy} className="text-4xl text-yellow-400 mb-3 drop-shadow-lg relative z-10" />
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-2 relative z-10">{arabicName}</h1>
        <p className="text-xs text-slate-400 relative z-10">
          {leagueInfo?.country} · موسم {season}/{season + 1}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1.5 no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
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
        {loading && <div className="flex items-center justify-center py-16"><FontAwesomeIcon icon={faSpinner} className="text-emerald-400 text-2xl animate-spin" /></div>}
        {error && <ErrorState message={error} onRetry={() => loadData(activeTab)} />}

        {!loading && !error && (
          <>
            {/* STANDINGS */}
            {activeTab === "standings" && (
              standings.length === 0 ? <EmptyState message="لا تتوفر بيانات ترتيب لهذه البطولة / للموسم الحالي" /> : (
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
                              {t.team.logo && <Image src={t.team.logo} alt="" width={20} height={20} className="w-5 h-5 object-contain flex-shrink-0" />}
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

            {/* FIXTURES */}
            {activeTab === "fixtures" && (
              fixtures.length === 0 ? <EmptyState message="لا توجد مباريات قادمة حالياً" /> : (
                <div className="space-y-2">
                  {fixtures.map((match: any) => (
                    <Link key={match.fixture.id} href={`/match/${match.fixture.id}`} className="block group">
                      <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/15 group-hover:border-emerald-500/30 transition-all flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          {match.teams.home.logo && <Image src={match.teams.home.logo} alt="" width={28} height={28} className="w-7 h-7 object-contain flex-shrink-0" />}
                          <span className="text-xs font-bold text-white truncate">{match.teams.home.name}</span>
                        </div>
                        <div className="flex flex-col items-center justify-center px-3 flex-shrink-0">
                          <span className="text-[10px] text-slate-500 mb-0.5">{new Date(match.fixture.date).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })}</span>
                          <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-lg tabular-nums">
                            {formatTime(match.fixture.date)}
                          </span>
                        </div>
                        <div className="flex items-center justify-end gap-2.5 flex-1 min-w-0">
                          <span className="text-xs font-bold text-white truncate text-left">{match.teams.away.name}</span>
                          {match.teams.away.logo && <Image src={match.teams.away.logo} alt="" width={28} height={28} className="w-7 h-7 object-contain flex-shrink-0" />}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )
            )}

            {/* SCORERS */}
            {activeTab === "scorers" && (
              scorers.length === 0 ? <EmptyState message="لا تتوفر بيانات هدافين للموسم الحالي" /> : (
                <div className="space-y-2">
                  {scorers.slice(0, 20).map((p: any, i: number) => (
                    <Link key={p.player.id} href={`/player/${p.player.id}`} className="block group">
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 group-hover:bg-slate-800/50 border border-slate-700/10 group-hover:border-emerald-500/20 transition-all">
                        <span className={`w-6 h-6 rounded-lg text-center text-[10px] font-black flex items-center justify-center ${
                          i < 3 ? "bg-yellow-500/15 text-yellow-400" : "bg-slate-700/30 text-slate-400"
                        }`}>{i + 1}</span>
                        {p.player.photo ? (
                          <Image src={p.player.photo} alt="" width={36} height={36} className="w-9 h-9 rounded-full object-cover border-2 border-slate-700 group-hover:border-emerald-500/30 transition-colors" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-xs text-slate-400 font-bold">{i + 1}</div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate group-hover:text-emerald-400 transition-colors">{p.player.name}</p>
                          <p className="text-[10px] text-slate-500 truncate">
                            {p.statistics?.[0]?.team?.name || "—"} · {p.player.nationality || ""}
                          </p>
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
              assists.length === 0 ? <EmptyState message="لا تتوفر بيانات صانعي أهداف للموسم الحالي" /> : (
                <div className="space-y-2">
                  {assists.slice(0, 20).map((p: any, i: number) => (
                    <Link key={p.player.id} href={`/player/${p.player.id}`} className="block group">
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 group-hover:bg-slate-800/50 border border-slate-700/10 group-hover:border-emerald-500/20 transition-all">
                        <span className={`w-6 h-6 rounded-lg text-center text-[10px] font-black flex items-center justify-center ${
                          i < 3 ? "bg-blue-500/15 text-blue-400" : "bg-slate-700/30 text-slate-400"
                        }`}>{i + 1}</span>
                        {p.player.photo ? (
                          <Image src={p.player.photo} alt="" width={36} height={36} className="w-9 h-9 rounded-full object-cover border-2 border-slate-700 group-hover:border-emerald-500/30 transition-colors" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-xs text-slate-400 font-bold">{i + 1}</div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate group-hover:text-emerald-400 transition-colors">{p.player.name}</p>
                          <p className="text-[10px] text-slate-500 truncate">
                            {p.statistics?.[0]?.team?.name || "—"} · {p.player.nationality || ""}
                          </p>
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
