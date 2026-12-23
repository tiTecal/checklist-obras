import React from "react";

<<<<<<< HEAD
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
=======
const STATUS_STYLES: Record<string, string> = {
  RASCUNHO: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMADO: "bg-emerald-100 text-emerald-800 border-emerald-200",
  ARQUIVADO: "bg-slate-100 text-slate-600 border-slate-200",
  CONCLUIDA: "bg-sky-100 text-sky-800 border-sky-200",
  VALIDADA: "bg-emerald-100 text-emerald-800 border-emerald-200",
  REPROVADA: "bg-rose-100 text-rose-800 border-rose-200",
  RECUSADA: "bg-orange-100 text-orange-800 border-orange-200",
};

export function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      {status}
    </span>
  );
}
