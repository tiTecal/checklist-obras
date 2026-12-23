import React from "react";

const STATUS_STYLES: Record<string, { badge: string; dot: string }> = {
  RASCUNHO: { badge: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-500" },
  CONFIRMADO: { badge: "bg-emerald-50 text-emerald-800 border-emerald-200", dot: "bg-emerald-500" },
  ARQUIVADO: { badge: "bg-slate-100 text-slate-600 border-slate-200", dot: "bg-slate-400" },
  CONCLUIDA: { badge: "bg-sky-50 text-sky-800 border-sky-200", dot: "bg-sky-500" },
  VALIDADA: { badge: "bg-emerald-50 text-emerald-800 border-emerald-200", dot: "bg-emerald-500" },
  REPROVADA: { badge: "bg-rose-50 text-rose-800 border-rose-200", dot: "bg-rose-500" },
  RECUSADA: { badge: "bg-orange-50 text-orange-800 border-orange-200", dot: "bg-orange-500" },
};

export function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] || {
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    dot: "bg-slate-400",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
