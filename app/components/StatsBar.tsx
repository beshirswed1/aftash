"use client";

import type { TeamStatistic } from "../../types";

interface StatsBarProps {
  stats: TeamStatistic[];
}

const STAT_ORDER = [
  "Ball Possession",
  "Total Shots",
  "Shots on Goal",
  "Corner Kicks",
  "Fouls",
  "Offsides",
  "Yellow Cards",
  "Red Cards",
  "Passes %",
  "Total passes",
];

const STAT_LABELS: Record<string, string> = {
  "Ball Possession": "الاستحواذ",
  "Total Shots": "التسديدات",
  "Shots on Goal": "على المرمى",
  "Shots off Goal": "خارج المرمى",
  "Corner Kicks": "الركنيات",
  "Fouls": "الأخطاء",
  "Offsides": "التسلل",
  "Yellow Cards": "بطاقات صفراء",
  "Red Cards": "بطاقات حمراء",
  "Passes %": "دقة التمرير",
  "Total passes": "التمريرات",
  "Blocked Shots": "تسديدات مرتدة",
  "Goalkeeper Saves": "تصديات الحارس",
  "expected_goals": "الأهداف المتوقعة",
};

export default function StatsBar({ stats }: StatsBarProps) {
  if (!stats || stats.length < 2) {
    return <p className="text-center text-slate-500 py-8">لا توجد إحصائيات متاحة</p>;
  }

  const homeStat = stats[0];
  const awayStat = stats[1];

  const getStatValue = (team: TeamStatistic, type: string): string => {
    const found = team.statistics.find((s) => s.type === type);
    return found?.value?.toString() || "0";
  };

  const parseNum = (val: string) => parseFloat(val.replace("%", "")) || 0;

  return (
    <div className="space-y-4">
      {STAT_ORDER.map((statType) => {
        const homeVal = getStatValue(homeStat, statType);
        const awayVal = getStatValue(awayStat, statType);
        const homeNum = parseNum(homeVal);
        const awayNum = parseNum(awayVal);
        const total = homeNum + awayNum || 1;
        const homePercent = (homeNum / total) * 100;
        const awayPercent = (awayNum / total) * 100;

        return (
          <div key={statType} className="animate-fade-in">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-sm font-bold text-white tabular-nums">{homeVal}</span>
              <span className="text-xs text-slate-400 font-medium">{STAT_LABELS[statType] || statType}</span>
              <span className="text-sm font-bold text-white tabular-nums">{awayVal}</span>
            </div>
            <div className="flex h-2 gap-1 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 rounded-r-full transition-all duration-700 ease-out"
                style={{ width: `${homePercent}%` }}
              />
              <div
                className="bg-blue-500 rounded-l-full transition-all duration-700 ease-out"
                style={{ width: `${awayPercent}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
