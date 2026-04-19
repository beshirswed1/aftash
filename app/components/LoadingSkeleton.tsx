"use client";

export default function LoadingSkeleton({ type = "card" }: { type?: "card" | "detail" | "row" }) {
  if (type === "detail") {
    return (
      <div className="space-y-5 animate-fade-in">
        <div className="skeleton h-44 rounded-2xl" />
        <div className="flex gap-2">
          <div className="skeleton h-10 w-24 rounded-xl" />
          <div className="skeleton h-10 w-24 rounded-xl" />
          <div className="skeleton h-10 w-24 rounded-xl" />
        </div>
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  if (type === "row") {
    return <div className="skeleton h-12 w-full rounded-xl" />;
  }

  return (
    <div className="rounded-2xl p-5 border border-slate-700/10 bg-slate-800/20 space-y-3">
      <div className="flex items-center justify-between">
        <div className="skeleton h-3 w-24 rounded" />
        <div className="skeleton h-5 w-14 rounded-full" />
      </div>
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="skeleton w-8 h-8 rounded-full" />
            <div className="skeleton h-3.5 w-28 rounded" />
          </div>
          <div className="skeleton h-5 w-5 rounded" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="skeleton w-8 h-8 rounded-full" />
            <div className="skeleton h-3.5 w-28 rounded" />
          </div>
          <div className="skeleton h-5 w-5 rounded" />
        </div>
      </div>
    </div>
  );
}
