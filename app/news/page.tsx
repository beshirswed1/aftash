"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faNewspaper, faHardHat } from "@fortawesome/free-solid-svg-icons";

export default function NewsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Page Header */}
      <div className="text-center mb-10 animate-fade-in">
        <h1 className="text-3xl md:text-4xl font-black text-white mb-3">
          <span className="text-transparent bg-clip-text bg-gradient-to-l from-emerald-400 to-teal-500">الأخبار</span> والتحليلات
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto">
          آخر الأخبار الرياضية والتحليلات التكتيكية المعمقة لأهم المباريات والبطولات.
        </p>
      </div>

      {/* Coming Soon */}
      <div className="glass rounded-3xl p-12 text-center animate-scale-in">
        <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-6 animate-float">
          <FontAwesomeIcon icon={faNewspaper} className="text-emerald-400 text-4xl" />
        </div>
        <h2 className="text-2xl font-black text-white mb-3">قريباً جداً!</h2>
        <p className="text-slate-400 max-w-md mx-auto leading-relaxed">
          قسم الأخبار والتحليلات التكتيكية قيد التطوير حالياً.
          سيتضمن مقالات احترافية، تحليلات تكتيكية معمقة ومقاطع فيديو تحليلية.
        </p>
        <div className="flex items-center justify-center gap-2 mt-6 text-slate-500 text-sm">
          <FontAwesomeIcon icon={faHardHat} className="text-yellow-500" />
          <span>جاري العمل على هذا القسم</span>
        </div>
      </div>
    </div>
  );
}
