"use client";

<<<<<<< HEAD
import Link from "next/link";
import useSWR from "swr";
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  MapPinOff,
  ClipboardList,
  Award,
  Building2,
  FileText,
} from "lucide-react";
=======
import useSWR from "swr";
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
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
<<<<<<< HEAD
  obra?: {
    nome: string;
    filial?: { id: number; nome: string };
    contrato?: { id: number; numero_contrato: string; razao_social?: string };
  };
=======
  obra?: { nome: string; contrato?: { numero_contrato: string } };
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
  etapa?: { nome: string };
  usuario?: { nome: string };
}

<<<<<<< HEAD
interface QualificacaoAlertaItem {
  usuario_id: number;
  qualificacao_id: number;
  data_validade: string;
  usuario?: { id: number; nome: string; usuario: string; chapa?: string | null };
  qualificacao?: { id: number; nome: string };
}

interface QualificacaoAlertasResponse {
  dias: number;
  total: number;
  vencidas: QualificacaoAlertaItem[];
  vencendo: QualificacaoAlertaItem[];
}

const STATUS_META: Record<
  string,
  {
    label: string;
    description: string;
    accent: string;
    iconBg: string;
    iconColor: string;
    Icon: typeof Clock;
  }
> = {
  CONCLUIDA: {
    label: "Aguardando Validação",
    description: "Concluídas em campo",
    accent: "border-l-4 border-l-sky-500",
    iconBg: "bg-sky-50",
    iconColor: "text-sky-600",
    Icon: Clock,
  },
  VALIDADA: {
    label: "Validadas",
    description: "Aprovadas pela engenharia",
    accent: "border-l-4 border-l-emerald-500",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    Icon: CheckCircle2,
  },
  REPROVADA: {
    label: "Reprovadas",
    description: "Necessitam correção",
    accent: "border-l-4 border-l-rose-500",
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    Icon: XCircle,
  },
  RECUSADA: {
    label: "Recusadas",
    description: "Inconsistência ou perímetro",
    accent: "border-l-4 border-l-orange-500",
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
    Icon: AlertTriangle,
  },
};

function aggregateMetrics(
  vistorias: VistoriaResumo[],
  keyFn: (v: VistoriaResumo) => string
) {
  const map: Record<
    string,
    { label: string; total: number; validadas: number; rejeitadas: number }
  > = {};

  for (const v of vistorias) {
    const label = keyFn(v);
    if (!map[label]) {
      map[label] = { label, total: 0, validadas: 0, rejeitadas: 0 };
    }
    map[label].total += 1;
    if (v.status === "VALIDADA") map[label].validadas += 1;
    if (v.status === "REPROVADA" || v.status === "RECUSADA") map[label].rejeitadas += 1;
  }

  return Object.values(map)
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);
}

export default function DashboardPage() {
  const { data: vistorias = [], isLoading } = useSWR<VistoriaResumo[]>("/vistorias", fetcher);
  const { data: alertasQual } = useSWR<QualificacaoAlertasResponse>("/qualificacoes/alertas", fetcher);
=======
export default function DashboardPage() {
  const { data: vistorias = [] } = useSWR<VistoriaResumo[]>("/vistorias", fetcher);
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

  const counts = ["CONCLUIDA", "VALIDADA", "REPROVADA", "RECUSADA"].map((status) => ({
    status,
    total: vistorias.filter((v) => v.status === status).length,
  }));

<<<<<<< HEAD
  const foraPerimetroCount = vistorias.filter((v) => v.fora_perimetro).length;
  const contratoStats = aggregateMetrics(
    vistorias,
    (v) => v.obra?.contrato?.numero_contrato || "Sem contrato"
  );
  const filialStats = aggregateMetrics(
    vistorias,
    (v) => v.obra?.filial?.nome || "Sem filial"
  );

  const totalAlertasQual = alertasQual?.total || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard de Engenharia</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Visão consolidada das vistorias concluídas em campo, validações e ocorrências.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {foraPerimetroCount > 0 && (
            <Link
              href="/vistorias"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium hover:bg-amber-100/80 transition-colors"
            >
              <MapPinOff className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {foraPerimetroCount}{" "}
                {foraPerimetroCount === 1 ? "vistoria fora do perímetro" : "vistorias fora do perímetro"}
              </span>
            </Link>
          )}
          {totalAlertasQual > 0 && (
            <Link
              href="/qualificacoes"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium hover:bg-rose-100/80 transition-colors"
            >
              <Award className="w-3.5 h-3.5 text-rose-600" />
              <span>
                {totalAlertasQual} {totalAlertasQual === 1 ? "qualificação vencida/a vencer" : "qualificações vencidas/a vencer"}
              </span>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {counts.map((c) => {
          const meta = STATUS_META[c.status];
          const Icon = meta.Icon;
          return (
            <Link
              key={c.status}
              href="/vistorias"
              className={`group bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all ${meta.accent}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-slate-600">{meta.label}</div>
                  <div className="text-3xl font-bold text-slate-900 mt-1.5 tabular-nums">
                    {isLoading ? "—" : c.total}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{meta.description}</div>
                </div>
                <div className={`p-2.5 rounded-lg ${meta.iconBg} ${meta.iconColor} shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {totalAlertasQual > 0 && alertasQual && (
        <div className="bg-white rounded-xl border border-rose-200/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-rose-50/70 border-b border-rose-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-rose-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                Alertas de Qualificações ({alertasQual.vencidas.length} vencida(s), {alertasQual.vencendo.length} vencendo em {alertasQual.dias} dias)
              </h2>
            </div>
            <Link
              href="/qualificacoes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900"
            >
              <span>Gerenciar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {[...alertasQual.vencidas, ...alertasQual.vencendo].slice(0, 5).map((item) => {
              const expired = new Date(item.data_validade) < new Date();
              return (
                <div
                  key={`${item.usuario_id}-${item.qualificacao_id}`}
                  className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-semibold text-slate-800 truncate">{item.usuario?.nome}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-600 font-medium">{item.qualificacao?.nome}</span>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full font-semibold tabular-nums ${
                      expired ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {expired ? "Vencida em " : "Vence em "}
                    {new Date(item.data_validade).toLocaleDateString("pt-BR")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Distribuição por Status</h2>
            <p className="text-xs text-slate-400 mt-0.5">Proporção atual das inspeções registradas</p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Total: <strong className="text-slate-800">{vistorias.length}</strong>
          </span>
        </div>
        <VistoriasChart data={counts} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-[#0f2d52]" />
            <h2 className="text-sm font-semibold text-slate-800">Produtividade por Contrato</h2>
          </div>
          <div className="space-y-3">
            {contratoStats.length === 0 ? (
              <div className="text-xs text-slate-400">Sem dados suficientes.</div>
            ) : (
              contratoStats.map((item) => {
                const taxa = item.total > 0 ? Math.round((item.validadas / item.total) * 100) : 0;
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 truncate">{item.label}</span>
                      <span className="text-slate-500 tabular-nums shrink-0">
                        {item.validadas}/{item.total} validadas ({taxa}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${taxa}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-4 h-4 text-[#0f2d52]" />
            <h2 className="text-sm font-semibold text-slate-800">Produtividade por Filial</h2>
          </div>
          <div className="space-y-3">
            {filialStats.length === 0 ? (
              <div className="text-xs text-slate-400">Sem dados suficientes.</div>
            ) : (
              filialStats.map((item) => {
                const taxa = item.total > 0 ? Math.round((item.validadas / item.total) * 100) : 0;
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 truncate">{item.label}</span>
                      <span className="text-slate-500 tabular-nums shrink-0">
                        {item.validadas}/{item.total} validadas ({taxa}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#0f2d52] rounded-full transition-all"
                        style={{ width: `${taxa}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#0f2d52]" />
            <h2 className="text-sm font-semibold text-slate-800">Vistorias Recentes</h2>
          </div>
          <Link
            href="/vistorias"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f2d52] hover:text-orange-600 transition-colors"
          >
            <span>Ver todas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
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
              {vistorias.length === 0 && !isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sm text-slate-400">
                    Nenhuma vistoria registrada até o momento.
                  </td>
                </tr>
              ) : (
                vistorias.slice(0, 10).map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-medium text-slate-900">
                      <div className="flex items-center gap-2">
                        <span>
                          {v.obra_codigo} {v.obra?.nome ? `— ${v.obra.nome}` : ""}
                        </span>
                        {v.fora_perimetro && (
                          <span
                            title="Fora do perímetro do contrato"
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold"
                          >
                            <MapPinOff className="w-3 h-3" />
                            Perímetro
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-slate-600">{v.etapa?.nome || "-"}</td>
                    <td className="p-3 text-slate-600">{v.obra?.contrato?.numero_contrato || "-"}</td>
                    <td className="p-3 text-slate-600">{v.usuario?.nome || "-"}</td>
                    <td className="p-3">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="p-3 text-slate-500 tabular-nums">
                      {new Date(v.data_vistoria).toLocaleDateString("pt-BR")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
=======
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard de Engenharia</h1>
        <p className="text-sm text-slate-500">
          Visão consolidada das vistorias concluídas em campo, validações e ocorrências.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {counts.map((c) => (
          <div key={c.status} className="bg-white p-4 rounded-lg border border-slate-200">
            <div className="text-xs font-medium text-slate-500">{c.status}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{c.total}</div>
          </div>
        ))}
      </div>

      <div className="bg-white p-5 rounded-lg border border-slate-200">
        <h2 className="text-sm font-semibold text-slate-800 mb-4">Distribuição por Status</h2>
        <VistoriasChart data={counts} />
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <div className="p-4 border-b">
          <h2 className="text-sm font-semibold text-slate-800">Vistorias Recentes</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3">Obra</th>
              <th className="text-left p-3">Etapa</th>
              <th className="text-left p-3">Contrato</th>
              <th className="text-left p-3">Colaborador</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Data</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {vistorias.slice(0, 10).map((v) => (
              <tr key={v.id} className="hover:bg-slate-50">
                <td className="p-3 font-medium">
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
            ))}
          </tbody>
        </table>
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      </div>
    </div>
  );
}
