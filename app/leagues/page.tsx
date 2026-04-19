"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrophy, faGlobe, faFutbol, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { ALLOWED_LEAGUES, ALLOWED_CUPS, INTERNATIONAL_COMPETITIONS } from "../../utils/constants";

export default function LeaguesPage() {
  const sections = [
    {
      title: "الدوريات الكبرى",
      icon: faFutbol,
      color: "emerald",
      items: ALLOWED_LEAGUES,
    },
    {
      title: "البطولات والكؤوس",
      icon: faTrophy,
      color: "yellow",
      items: ALLOWED_CUPS,
    },
    {
      title: "البطولات الدولية (المنتخبات)",
      icon: faGlobe,
      color: "blue",
      items: INTERNATIONAL_COMPETITIONS,
    },
  ];

  const colorMap: Record<string, { bg: string; border: string; text: string; hoverBorder: string; iconBg: string }> = {
    emerald: {
      bg: "bg-emerald-500/8",
      border: "border-emerald-500/25",
      text: "text-emerald-400",
      hoverBorder: "hover:border-emerald-500/40",
      iconBg: "bg-emerald-500/15",
    },
    yellow: {
      bg: "bg-yellow-500/8",
      border: "border-yellow-500/25",
      text: "text-yellow-400",
      hoverBorder: "hover:border-yellow-500/40",
      iconBg: "bg-yellow-500/15",
    },
    blue: {
      bg: "bg-blue-500/8",
      border: "border-blue-500/25",
      text: "text-blue-400",
      hoverBorder: "hover:border-blue-500/40",
      iconBg: "bg-blue-500/15",
    },
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-400 text-sm font-bold mb-5 transition-colors">
        <FontAwesomeIcon icon={faArrowRight} className="text-xs" /> الرئيسية
      </Link>

      <div className="text-center mb-10 animate-fade-in">
        <h1 className="text-3xl sm:text-4xl font-black text-white mb-3">
          <FontAwesomeIcon icon={faTrophy} className="text-yellow-400 ml-2" />
          الدوريات والبطولات
        </h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">تصفح جميع الدوريات والبطولات المعتمدة في المنصة</p>
      </div>

      <div className="space-y-8">
        {sections.map((section) => {
          const c = colorMap[section.color];
          return (
            <div key={section.title} className="animate-fade-in">
              <div className={`flex items-center gap-2 mb-4 px-3 py-2 rounded-lg ${c.bg} border ${c.border} w-fit`}>
                <FontAwesomeIcon icon={section.icon} className={`text-sm ${c.text}`} />
                <h2 className="text-base font-black text-white">{section.title}</h2>
                <span className="text-[11px] text-slate-500">({section.items.length})</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {section.items.map((item, index) => (
                  <Link
                    key={item.id}
                    href={`/league/${item.id}`}
                    className={`glass rounded-xl p-4 flex items-center gap-4 border border-slate-700/20 ${c.hoverBorder} hover:bg-slate-800/50 transition-all duration-300 hover:scale-[1.02] active:scale-95 group animate-fade-in`}
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div className={`w-11 h-11 rounded-xl ${c.iconBg} flex items-center justify-center flex-shrink-0`}>
                      <FontAwesomeIcon icon={section.icon} className={`${c.text} text-lg`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-bold text-white group-hover:${c.text} transition-colors truncate`}>{item.name}</p>
                      <p className="text-[11px] text-slate-500">{item.country}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
