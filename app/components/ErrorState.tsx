"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationTriangle, faRedoAlt, faClock, faBan } from "@fortawesome/free-solid-svg-icons";

export default function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const isRateLimit = message.includes("الحد الأقصى") || message.includes("استنفاد") || message.includes("يومي") || message.includes("توك");

  if (isRateLimit) {
    return (
      <div className="flex flex-col items-center justify-center py-16 animate-fade-in px-4">
        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-red-500/5 to-orange-500/10 flex items-center justify-center mb-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.1)] relative">
          <FontAwesomeIcon icon={faClock} className="text-red-400 text-4xl animate-pulse" />
          <div className="absolute -top-1 -right-1 w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center border border-slate-700">
            <FontAwesomeIcon icon={faBan} className="text-red-500 text-sm" />
          </div>
        </div>
        <h3 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-500 mb-4 text-center drop-shadow-md">
          عذراً، انتهاء رصيد البيانات اليومي
        </h3>
        <div className="text-sm md:text-base text-slate-300 text-center max-w-xl mb-8 leading-relaxed glass p-6 rounded-2xl border border-red-500/10">
          <p className="mb-2">لقد تم استنفاد الحد الأقصى للطلبات المجانية (100 طلب / يوم) من مزود واجهة برمجة التطبيقات (API).</p>
          <p className="text-emerald-400 font-black text-lg mt-4">
            يرجى العودة يوم غدٍ لتجديد الباقة ومتابعة المباريات!
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {onRetry && (
            <button onClick={onRetry}
              className="group flex items-center gap-2 px-8 py-3 bg-slate-800 text-white rounded-xl text-sm font-bold hover:bg-slate-700 hover:scale-105 active:scale-95 transition-all border border-slate-700 hover:border-slate-500 shadow-lg"
            >
              <FontAwesomeIcon icon={faRedoAlt} className="text-slate-400 group-hover:text-white transition-colors" /> إعادة المحاولة
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in px-4">
      <div className="w-16 h-16 rounded-3xl bg-slate-800 flex items-center justify-center mb-5 border border-slate-700 shadow-lg">
        <FontAwesomeIcon icon={faExclamationTriangle} className="text-yellow-500 text-2xl" />
      </div>
      <h3 className="text-xl font-black text-white mb-2">عذراً، حدث خطأ ما</h3>
      <p className="text-sm text-slate-400 text-center max-w-md mb-6 leading-relaxed">{message}</p>
      {onRetry && (
        <button onClick={onRetry}
          className="flex items-center gap-2 px-6 py-3 bg-emerald-500/10 text-emerald-400 rounded-xl text-sm font-bold hover:bg-emerald-500/20 active:scale-95 transition-all border border-emerald-500/20"
        >
          <FontAwesomeIcon icon={faRedoAlt} className="text-[12px]" /> حاول مجدداً
        </button>
      )}
    </div>
  );
}
