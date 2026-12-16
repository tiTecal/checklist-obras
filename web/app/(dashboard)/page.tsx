"use client";

import useSWR from "swr";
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

export default function DashboardPage() {
  const { data: vistorias = [] } = useSWR<VistoriaResumo[]>("/vistorias", fetcher);

  const counts = ["CONCLUIDA", "VALIDADA", "REPROVADA", "RECUSADA"].map((status) => ({
    status,
    total: vistorias.filter((v) => v.status === status).length,
  }));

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
      </div>
    </div>
  );
}
