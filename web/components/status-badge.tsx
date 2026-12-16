import React from "react";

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
      {status}
    </span>
  );
}
