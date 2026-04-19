"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationTriangle, faRedoAlt } from "@fortawesome/free-solid-svg-icons";

export default function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
      <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
        <FontAwesomeIcon icon={faExclamationTriangle} className="text-red-400 text-2xl" />
      </div>
      <p className="text-white font-bold mb-1">حدث خطأ</p>
      <p className="text-sm text-slate-400 text-center max-w-sm mb-4">{message}</p>
      {onRetry && (
        <button onClick={onRetry}
          className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-emerald-400 rounded-xl text-xs font-bold hover:bg-slate-700 transition-all border border-slate-700/40"
        >
          <FontAwesomeIcon icon={faRedoAlt} className="text-[10px]" /> إعادة المحاولة
        </button>
      )}
    </div>
  );
}
