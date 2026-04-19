"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFutbol } from "@fortawesome/free-solid-svg-icons";

export default function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
      <div className="w-14 h-14 rounded-full bg-slate-800/60 flex items-center justify-center mb-3.5">
        <FontAwesomeIcon icon={faFutbol} className="text-slate-500 text-xl" />
      </div>
      <p className="text-sm text-slate-400 text-center max-w-xs">{message}</p>
    </div>
  );
}
