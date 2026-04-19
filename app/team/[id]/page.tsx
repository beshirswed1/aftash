"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faUsers, faTrophy, faMapMarkerAlt, faCalendarAlt, faShieldAlt, faChessKnight, faFutbol, faChartLine } from "@fortawesome/free-solid-svg-icons";
import { AppDispatch, RootState } from "../../../redux/store";
import { getTeamDetails, clearTeam } from "../../../redux/slices/teamSlice";
import { translateStatus, isMatchLive, isMatchNotStarted, isMatchFinished, formatTime } from "../../../utils/helpers";
import LoadingSkeleton from "../../components/LoadingSkeleton";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";

type TabType = "squad" | "fixtures" | "trophies" | "info";

// Translate player position to Arabic
function translatePosition(pos: string): string {
  const map: Record<string, string> = {
    Goalkeeper: "حارس مرمى",
    Defender: "مدافع",
    Midfielder: "لاعب وسط",
    Attacker: "مهاجم",
  };
  return map[pos] || pos;
}

export default function TeamPage() {
  const params = useParams();
  const teamId = Number(params.id);
  const dispatch = useDispatch<AppDispatch>();

  // FIX: Get all state at top level (NOT inside JSX)
  const { info, squad, coach, trophies, fixtures, loading, error } = useSelector(
    (state: RootState) => state.team
  );

  const [activeTab, setActiveTab] = useState<TabType>("squad");

  useEffect(() => {
    if (teamId) dispatch(getTeamDetails({ teamId }));
    return () => { dispatch(clearTeam()); };
  }, [teamId, dispatch]);

  if (loading) return <div className="container mx-auto px-4 py-8 max-w-4xl"><LoadingSkeleton type="detail" /></div>;
  if (error) return <div className="container mx-auto px-4 py-8 max-w-4xl"><ErrorState message={error} onRetry={() => dispatch(getTeamDetails({ teamId }))} /></div>;
  if (!info) return null;

  const team = info.team;
  const venue = info.venue;

  // Group squad by position
  const grouped: Record<string, any[]> = {};
  squad.forEach((p: any) => {
    const pos = p.position || "أخرى";
    if (!grouped[pos]) grouped[pos] = [];
    grouped[pos].push(p);
  });
  const positionOrder = ["Goalkeeper", "Defender", "Midfielder", "Attacker"];
  const sortedGroups = positionOrder
    .filter((pos) => grouped[pos])
    .map((pos) => ({ key: pos, label: translatePosition(pos), players: grouped[pos] }));

  // Count unique trophies won
  const wonTrophies = trophies.filter((t: any) => t.place === "Winner");
  const uniqueTrophies = Array.from(new Map(wonTrophies.map((t: any) => [`${t.league}_${t.season}`, t])).values());

  // Split fixtures into past and upcoming
  const now = new Date();
  const pastFixtures = fixtures.filter((m: any) => new Date(m.fixture.date) < now || isMatchFinished(m.fixture?.status?.short));
  const upcomingFixtures = fixtures.filter((m: any) => new Date(m.fixture.date) >= now && !isMatchFinished(m.fixture?.status?.short));

  const tabs: { key: TabType; label: string; icon: any }[] = [
    { key: "squad", label: "الفريق", icon: faUsers },
    { key: "fixtures", label: `المباريات (${fixtures.length})`, icon: faFutbol },
    { key: "trophies", label: `البطولات (${uniqueTrophies.length})`, icon: faTrophy },
    { key: "info", label: "معلومات", icon: faShieldAlt },
  ];

  return (
    <div className="container mx-auto px-4 py-5 max-w-4xl">
      <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-400 text-sm font-bold mb-5 transition-colors">
        <FontAwesomeIcon icon={faArrowRight} className="text-xs" /> الرئيسية
      </Link>

      {/* TEAM HEADER */}
      <div className="glass rounded-2xl p-6 sm:p-8 mb-5 animate-fade-in text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/3 to-transparent pointer-events-none" />

        {team.logo && (
          <Image src={team.logo} alt={team.name} width={96} height={96} className="w-20 h-20 sm:w-24 sm:h-24 object-contain mx-auto mb-4 drop-shadow-xl relative z-10" />
        )}
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-2 relative z-10">{team.name}</h1>

        <div className="flex items-center justify-center gap-4 text-xs text-slate-400 flex-wrap relative z-10">
          {team.country && <span className="flex items-center gap-1"><FontAwesomeIcon icon={faMapMarkerAlt} className="text-emerald-400 text-[10px]" /> {team.country}</span>}
          {team.founded && <span className="flex items-center gap-1"><FontAwesomeIcon icon={faCalendarAlt} className="text-emerald-400 text-[10px]" /> تأسس عام {team.founded}</span>}
          {team.national && <span className="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full">منتخب</span>}
        </div>

        {coach && (
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400 relative z-10">
            <FontAwesomeIcon icon={faChessKnight} className="text-emerald-400 text-[10px]" />
            <span>المدرب: <strong className="text-white">{coach.name}</strong></span>
            {coach.photo && <Image src={coach.photo} alt="" width={28} height={28} className="w-7 h-7 rounded-full object-cover border border-slate-700" />}
          </div>
        )}

        {/* Quick stats */}
        {upcomingFixtures.length > 0 && (
          <div className="mt-4 flex items-center justify-center gap-2 relative z-10">
            <span className="text-[11px] bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full font-bold">
              {upcomingFixtures.length} مباراة قادمة
            </span>
          </div>
        )}
      </div>

      {/* TABS */}
      <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1.5 no-scrollbar">
        {tabs.map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 ${
              activeTab === tab.key ? "bg-emerald-500/12 text-emerald-400 border border-emerald-500/25" : "text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent"
            }`}
          >
            <FontAwesomeIcon icon={tab.icon} className="text-[10px]" /> {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}
      <div className="glass rounded-2xl p-5 sm:p-6 animate-fade-in min-h-[300px]">

        {/* === SQUAD === */}
        {activeTab === "squad" && (
          squad.length === 0 ? <EmptyState message="لا تتوفر بيانات اللاعبين حالياً" /> : (
            <div className="space-y-6">
              {sortedGroups.map(({ key, label, players }) => (
                <div key={key}>
                  <h3 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> {label}
                    <span className="text-slate-500 text-[10px]">({players.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {players.map((p: any) => (
                      <Link key={p.id} href={`/player/${p.id}`}
                        className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 hover:bg-slate-800/60 border border-slate-700/10 hover:border-emerald-500/20 transition-all group"
                      >
                        {p.photo ? (
                          <Image src={p.photo} alt="" width={40} height={40} className="w-10 h-10 rounded-full object-cover border-2 border-slate-700 group-hover:border-emerald-500/40 transition-colors" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 text-xs font-bold">{p.number || "?"}</div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate group-hover:text-emerald-400 transition-colors">{p.name}</p>
                          <p className="text-[10px] text-slate-500">{p.age ? `${p.age} سنة` : ""} {p.number ? `· #${p.number}` : ""}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* === FIXTURES === */}
        {activeTab === "fixtures" && (
          fixtures.length === 0 ? <EmptyState message="لا تتوفر بيانات مباريات حالياً" /> : (
            <div className="space-y-6">
              {/* Upcoming Matches */}
              {upcomingFixtures.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> المباريات القادمة
                    <span className="text-slate-500 text-[10px]">({upcomingFixtures.length})</span>
                  </h3>
                  <div className="space-y-2">
                    {upcomingFixtures.map((match: any) => (
                      <Link key={match.fixture.id} href={`/match/${match.fixture.id}`} className="block group">
                        <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/15 group-hover:border-emerald-500/30 transition-all flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 flex-1 min-w-0">
                            <Image src={match.teams.home.logo} alt={match.teams.home.name} width={28} height={28} className="w-7 h-7 object-contain flex-shrink-0" />
                            <span className="text-xs font-bold text-white truncate">{match.teams.home.name}</span>
                          </div>
                          <div className="flex flex-col items-center justify-center px-3 flex-shrink-0">
                            <span className="text-[10px] text-slate-500 mb-0.5">{new Date(match.fixture.date).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })}</span>
                            <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-lg tabular-nums">
                              {formatTime(match.fixture.date)}
                            </span>
                            {match.league?.name && (
                              <span className="text-[9px] text-slate-500 mt-0.5 truncate max-w-[80px]">{match.league.name}</span>
                            )}
                          </div>
                          <div className="flex items-center justify-end gap-2.5 flex-1 min-w-0">
                            <span className="text-xs font-bold text-white truncate text-left">{match.teams.away.name}</span>
                            <Image src={match.teams.away.logo} alt={match.teams.away.name} width={28} height={28} className="w-7 h-7 object-contain flex-shrink-0" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Past Matches */}
              {pastFixtures.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-400 mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" /> النتائج السابقة
                    <span className="text-slate-500 text-[10px]">({pastFixtures.length})</span>
                  </h3>
                  <div className="space-y-2">
                    {pastFixtures.slice().reverse().map((match: any) => (
                      <Link key={match.fixture.id} href={`/match/${match.fixture.id}`} className="block group">
                        <div className="bg-slate-800/20 p-4 rounded-xl border border-slate-700/10 group-hover:border-emerald-500/20 transition-all flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 flex-1 min-w-0">
                            <Image src={match.teams.home.logo} alt={match.teams.home.name} width={28} height={28} className="w-7 h-7 object-contain flex-shrink-0" />
                            <span className={`text-xs font-bold truncate ${match.teams.home.winner ? 'text-white' : 'text-slate-400'}`}>{match.teams.home.name}</span>
                          </div>
                          <div className="flex flex-col items-center justify-center px-3 flex-shrink-0">
                            <span className="text-[10px] text-slate-500 mb-0.5">{new Date(match.fixture.date).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })}</span>
                            <div className="bg-slate-800/80 px-3 py-0.5 rounded-lg text-sm font-black tracking-widest text-slate-300 border border-slate-700/40">
                              {match.goals.home ?? '-'} : {match.goals.away ?? '-'}
                            </div>
                            {match.league?.name && (
                              <span className="text-[9px] text-slate-500 mt-0.5 truncate max-w-[80px]">{match.league.name}</span>
                            )}
                          </div>
                          <div className="flex items-center justify-end gap-2.5 flex-1 min-w-0">
                            <span className={`text-xs font-bold truncate text-left ${match.teams.away.winner ? 'text-white' : 'text-slate-400'}`}>{match.teams.away.name}</span>
                            <Image src={match.teams.away.logo} alt={match.teams.away.name} width={28} height={28} className="w-7 h-7 object-contain flex-shrink-0" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        )}

        {/* === TROPHIES === */}
        {activeTab === "trophies" && (
          uniqueTrophies.length === 0 ? <EmptyState message="لا تتوفر بيانات بطولات من الـ API حالياً" /> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {uniqueTrophies.map((t: any, i: number) => (
                <div key={`${t.league}_${t.season}_${i}`} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 border border-slate-700/10 animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                  <div className="w-8 h-8 rounded-full bg-yellow-500/15 flex items-center justify-center flex-shrink-0">
                    <FontAwesomeIcon icon={faTrophy} className="text-yellow-400 text-xs" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{t.league}</p>
                    <p className="text-[10px] text-slate-500">{t.country} · {t.season}</p>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* === INFO === */}
        {activeTab === "info" && (
          <div className="space-y-5">
            {venue && (
              <div>
                <h3 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-2">
                  <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[10px]" /> الملعب
                </h3>
                <div className="glass p-4 rounded-xl space-y-2 text-sm">
                  {venue.name && <p className="text-white font-bold">{venue.name}</p>}
                  {venue.city && <p className="text-slate-400">المدينة: <span className="text-white">{venue.city}</span></p>}
                  {venue.address && <p className="text-slate-400">العنوان: <span className="text-white">{venue.address}</span></p>}
                  {venue.capacity && <p className="text-slate-400">السعة: <span className="text-white">{venue.capacity.toLocaleString('ar-EG')} متفرج</span></p>}
                  {venue.surface && <p className="text-slate-400">الأرضية: <span className="text-white">{venue.surface === 'grass' ? 'عشب طبيعي' : venue.surface}</span></p>}
                  {venue.image && <Image src={venue.image} alt="" width={500} height={280} className="w-full rounded-xl mt-3 object-cover max-h-52" />}
                </div>
              </div>
            )}
            <div>
              <h3 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-2">
                <FontAwesomeIcon icon={faShieldAlt} className="text-[10px]" /> معلومات عامة
              </h3>
              <div className="glass p-4 rounded-xl space-y-2 text-sm">
                {team.code && <p className="text-slate-400">الرمز: <span className="text-white font-bold">{team.code}</span></p>}
                {team.country && <p className="text-slate-400">الدولة: <span className="text-white">{team.country}</span></p>}
                {team.founded && <p className="text-slate-400">سنة التأسيس: <span className="text-white">{team.founded}</span></p>}
                <p className="text-slate-400">النوع: <span className="text-white">{team.national ? 'منتخب وطني' : 'نادي'}</span></p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
