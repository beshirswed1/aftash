"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faFutbol, faTrophy, faIdCard, faChartLine, faShieldAlt } from "@fortawesome/free-solid-svg-icons";
import { AppDispatch, RootState } from "../../../redux/store";
import { getPlayerDetails, clearPlayer } from "../../../redux/slices/playerSlice";
import LoadingSkeleton from "../../components/LoadingSkeleton";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";

function translatePlayerPosition(pos: string): string {
  const map: Record<string, string> = {
    Goalkeeper: "حارس مرمى", Defender: "مدافع", Midfielder: "لاعب وسط", Attacker: "مهاجم",
  };
  return map[pos] || pos;
}

export default function PlayerPage() {
  const params = useParams();
  const playerId = Number(params.id);
  const dispatch = useDispatch<AppDispatch>();
  const { profile, trophies, loading, error } = useSelector((state: RootState) => state.player);

  useEffect(() => {
    if (playerId) dispatch(getPlayerDetails({ playerId, season: 2024 }));
    return () => { dispatch(clearPlayer()); };
  }, [playerId, dispatch]);

  if (loading) return <div className="container mx-auto px-4 py-8 max-w-4xl"><LoadingSkeleton type="detail" /></div>;
  if (error) return <div className="container mx-auto px-4 py-8 max-w-4xl"><ErrorState message={error} onRetry={() => dispatch(getPlayerDetails({ playerId, season: 2024 }))} /></div>;
  if (!profile) return null;

  const p = profile.player;
  const stats = profile.statistics || [];
  const mainStat = stats[0]; // first entry is usually primary team

  const wonTrophies = trophies.filter((t: any) => t.place === "Winner");
  const uniqueTrophies = Array.from(new Map(wonTrophies.map((t: any) => [`${t.league}_${t.season}`, t])).values());

  return (
    <div className="container mx-auto px-4 py-5 max-w-4xl">
      <button onClick={() => window.history.back()} className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-400 text-sm font-bold mb-5 transition-colors cursor-pointer">
        <FontAwesomeIcon icon={faArrowRight} className="text-xs" /> العودة
      </button>

      {/* PLAYER HEADER */}
      <div className="glass rounded-2xl p-6 sm:p-8 mb-5 animate-fade-in relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/3 to-transparent pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 relative z-10">
          {p.photo && (
            <Image src={p.photo} alt={p.name} width={110} height={110} className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-slate-700 shadow-xl" />
          )}
          <div className="text-center sm:text-right flex-1">
            <h1 className="text-2xl sm:text-3xl font-black text-white mb-1.5">{p.name}</h1>
            {p.firstname && p.lastname && (
              <p className="text-sm text-slate-400 mb-3">{p.firstname} {p.lastname}</p>
            )}
            <div className="flex items-center justify-center sm:justify-start gap-3 flex-wrap text-xs text-slate-400">
              {p.nationality && <span>🌍 {p.nationality}</span>}
              {p.age && <span>📅 {p.age} سنة</span>}
              {p.height && <span>📏 {p.height}</span>}
              {p.weight && <span>⚖️ {p.weight}</span>}
              {p.birth?.date && <span>🎂 {p.birth.date}</span>}
              {p.birth?.place && <span>📍 {p.birth.place}, {p.birth.country}</span>}
            </div>

            {/* Team & position */}
            {mainStat && (
              <div className="flex items-center justify-center sm:justify-start gap-3 mt-3">
                {mainStat.team?.logo && (
                  <Link href={`/team/${mainStat.team.id}`} className="flex items-center gap-2 group">
                    <Image src={mainStat.team.logo} alt="" width={24} height={24} className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">{mainStat.team.name}</span>
                  </Link>
                )}
                {mainStat.games?.position && (
                  <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full font-bold">
                    {translatePlayerPosition(mainStat.games.position)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SEASON STATS */}
      {mainStat && (
        <div className="glass rounded-2xl p-5 sm:p-6 mb-5 animate-fade-in">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faChartLine} className="text-emerald-400 text-xs" />
            إحصائيات الموسم {mainStat.league?.season || 2024}
            {mainStat.league?.name && <span className="text-[10px] text-slate-500">({mainStat.league.name})</span>}
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {[
              { label: "المباريات", value: mainStat.games?.appearences, icon: faIdCard },
              { label: "الأساسية", value: mainStat.games?.lineups, icon: faShieldAlt },
              { label: "الدقائق", value: mainStat.games?.minutes, icon: faChartLine },
              { label: "الأهداف", value: mainStat.goals?.total, icon: faFutbol },
              { label: "التمريرات الحاسمة", value: mainStat.goals?.assists, icon: faFutbol },
              { label: "البطاقات الصفراء", value: mainStat.cards?.yellow, icon: faIdCard },
              { label: "البطاقات الحمراء", value: mainStat.cards?.red, icon: faIdCard },
              { label: "التقييم", value: mainStat.games?.rating ? Number(mainStat.games.rating).toFixed(1) : null, icon: faChartLine },
            ].filter((s) => s.value !== null && s.value !== undefined).map((stat) => (
              <div key={stat.label} className="bg-slate-800/40 rounded-xl p-3 text-center border border-slate-700/10">
                <p className="text-lg sm:text-xl font-black text-white tabular-nums">{stat.value}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}



      {/* TROPHIES */}
      {uniqueTrophies.length > 0 && (
        <div className="glass rounded-2xl p-5 sm:p-6 animate-fade-in">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faTrophy} className="text-yellow-400 text-xs" />
            البطولات ({uniqueTrophies.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {uniqueTrophies.map((t: any, i: number) => (
              <div key={`${t.league}_${t.season}_${i}`} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 border border-slate-700/10 animate-fade-in" style={{ animationDelay: `${i * 25}ms` }}>
                <div className="w-7 h-7 rounded-full bg-yellow-500/15 flex items-center justify-center flex-shrink-0">
                  <FontAwesomeIcon icon={faTrophy} className="text-yellow-400 text-[10px]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{t.league}</p>
                  <p className="text-[10px] text-slate-500">{t.country} · {t.season}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
