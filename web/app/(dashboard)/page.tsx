"use client";

import useSWR from "swr";
import { CheckCircle2, ClipboardList, AlertTriangle, XCircle } from "lucide-react";
import { fetcher } from "@/lib/api";
import { VistoriasChart } from "@/components/vistorias-chart";
import { StatusBadge } from "@/components/status-badge";

interface VistoriaResumo {
  id: number;
  obra_codigo: string;
  medicao_ref?: string | null;
  status: string;
  fora_perimetro?: boolean;
  data_vistoria: string;
  obra?: { nome: string; contrato?: { numero_contrato: string } };
  etapa?: { nome: string };
  usuario?: { nome: string };
}

const KPI_META: Record<string, { label: string; accent: string; iconBg: string; icon: typeof ClipboardList }> = {
  CONCLUIDA: {
    label: "Concluídas em Campo",
    accent: "border-l-4 border-l-sky-500",
    iconBg: "bg-sky-50 text-sky-600",
    icon: ClipboardList,
  },
  VALIDADA: {
    label: "Validadas",
    accent: "border-l-4 border-l-emerald-500",
    iconBg: "bg-emerald-50 text-emerald-600",
    icon: CheckCircle2,
  },
  REPROVADA: {
    label: "Reprovadas",
    accent: "border-l-4 border-l-rose-500",
    iconBg: "bg-rose-50 text-rose-600",
    icon: XCircle,
  },
  RECUSADA: {
    label: "Recusadas em Campo",
    accent: "border-l-4 border-l-orange-500",
    iconBg: "bg-orange-50 text-orange-600",
    icon: AlertTriangle,
  },
};

export default function DashboardPage() {
  const { data: vistorias = [] } = useSWR<VistoriaResumo[]>("/vistorias", fetcher);

  const counts = ["CONCLUIDA", "VALIDADA", "REPROVADA", "RECUSADA"].map((status) => ({
    status,
    total: vistorias.filter((v) => v.status === status).length,
  }));

  const totalGeral = vistorias.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard de Engenharia</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Visão consolidada das vistorias concluídas em campo, validações e ocorrências.
          </p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-slate-200/90 shadow-xs text-xs text-slate-600">
          Total registrado: <strong className="text-slate-900 text-sm ml-1">{totalGeral}</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {counts.map((c) => {
          const meta = KPI_META[c.status];
          const Icon = meta.icon;
          const pct = totalGeral > 0 ? Math.round((c.total / totalGeral) * 100) : 0;
          return (
            <div
              key={c.status}
              className={`bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs flex items-start justify-between ${meta.accent}`}
            >
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{meta.label}</div>
                <div className="text-3xl font-bold text-slate-900 mt-1.5">{c.total}</div>
                <div className="text-xs text-slate-400 mt-1">{pct}% do total</div>
              </div>
              <div className={`p-2.5 rounded-lg ${meta.iconBg}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs select-none">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-800">Distribuição por Status</h2>
          <span className="text-xs text-slate-400">Atualização automática</span>
        </div>
        <VistoriasChart data={counts} />
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-x-auto">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">Vistorias Recentes</h2>
          <span className="text-xs text-slate-400">Últimas 10</span>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Obra</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Etapa</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Contrato</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Colaborador</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Status</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Data</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vistorias.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">
                  Nenhuma vistoria registrada ainda.
                </td>
              </tr>
            ) : (
              vistorias.slice(0, 10).map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3 font-medium text-slate-900">
                    {v.obra_codigo} {v.obra?.nome ? `— ${v.obra.nome}` : ""}
                  </td>
                  <td className="p-3">{v.etapa?.nome || "-"}</td>
                  <td className="p-3">{v.obra?.contrato?.numero_contrato || "-"}</td>
                  <td className="p-3">{v.usuario?.nome || "-"}</td>
                  <td className="p-3">
                    <StatusBadge status={v.status} />
                  </td>
                  <td className="p-3 text-slate-500">
                    {new Date(v.data_vistoria).toLocaleDateString("pt-BR")}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
