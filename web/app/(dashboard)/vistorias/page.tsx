"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { CheckCircle2, Eye, Printer, XCircle } from "lucide-react";
import { apiFetch, fetcher } from "@/lib/api";
import { StatusBadge } from "@/components/status-badge";
import { EvidenceGallery } from "@/components/evidence-gallery";
import { TemplateImpressaoVistoria, type VistoriaDetalhada } from "@/components/template-impressao-vistoria";

interface VistoriaLista {
  id: number;
  obra_id: number;
  obra_codigo: string;
  etapa_id: number;
  medicao_ref?: string | null;
  status: string;
  fora_perimetro?: boolean;
  data_vistoria: string;
  obra?: { nome: string; contrato?: { numero_contrato: string } };
  etapa?: { nome: string };
  usuario?: { nome: string };
}

export default function VistoriasPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const query = statusFilter ? `?status=${statusFilter}` : "";
  const { data: vistorias = [], mutate } = useSWR<VistoriaLista[]>(`/vistorias${query}`, fetcher);

  const [selected, setSelected] = useState<VistoriaDetalhada | null>(null);
  const [motivoReprovacao, setMotivoReprovacao] = useState("");

  async function handleOpenDetail(id: number) {
    try {
      const detail = await apiFetch<VistoriaDetalhada>(`/vistorias/${id}`);
      setSelected(detail);
      setMotivoReprovacao("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao carregar detalhes.");
    }
  }

  async function handleReview(id: number, status: "VALIDADA" | "REPROVADA") {
    try {
      await apiFetch(`/vistorias/${id}/status`, {
        method: "POST",
        body: JSON.stringify({
          status,
          motivo_reprovacao: status === "REPROVADA" ? motivoReprovacao : null,
        }),
      });
      toast.success(`Vistoria marcada como ${status}.`);
      mutate();
      if (selected?.id === id) {
        await handleOpenDetail(id);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao atualizar status.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Validação, Reprovação e Relatórios</h1>
          <p className="text-sm text-slate-500">
            Atividades concluídas em campo iniciam como CONCLUIDA (presunção de conformidade). Revise, valide ou reprove por exceção.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded-md px-3 py-2 text-sm bg-white"
        >
          <option value="">Todos os Status</option>
          <option value="CONCLUIDA">CONCLUIDA</option>
          <option value="VALIDADA">VALIDADA</option>
          <option value="REPROVADA">REPROVADA</option>
          <option value="RECUSADA">RECUSADA</option>
        </select>
      </div>

      <div className="no-print bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3">Obra</th>
              <th className="text-left p-3">Etapa</th>
              <th className="text-left p-3">Medição</th>
              <th className="text-left p-3">Colaborador</th>
              <th className="text-left p-3">Perímetro</th>
              <th className="text-left p-3">Status</th>
              <th className="text-right p-3">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {vistorias.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50">
                <td className="p-3 font-medium">{v.obra_codigo} — {v.obra?.nome}</td>
                <td className="p-3">{v.etapa?.nome || "-"}</td>
                <td className="p-3">{v.medicao_ref || "-"}</td>
                <td className="p-3">{v.usuario?.nome || "-"}</td>
                <td className="p-3">
                  {v.fora_perimetro ? (
                    <span className="text-xs font-semibold text-rose-600">Fora do raio</span>
                  ) : (
                    <span className="text-xs text-emerald-700">OK</span>
                  )}
                </td>
                <td className="p-3"><StatusBadge status={v.status} /></td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleOpenDetail(v.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#0f2d52] text-white rounded text-xs"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Abrir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="space-y-4">
          <div className="no-print bg-white p-4 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleReview(selected.id, "VALIDADA")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded text-sm font-medium"
              >
                <CheckCircle2 className="w-4 h-4" />
                Validar Vistoria
              </button>
              <input
                type="text"
                value={motivoReprovacao}
                onChange={(e) => setMotivoReprovacao(e.target.value)}
                placeholder="Motivo para reprovar..."
                className="border rounded px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => handleReview(selected.id, "REPROVADA")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 text-white rounded text-sm font-medium"
              >
                <XCircle className="w-4 h-4" />
                Reprovar
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 text-white rounded text-sm font-medium"
            >
              <Printer className="w-4 h-4" />
              Imprimir Relatório
            </button>
          </div>

          <TemplateImpressaoVistoria vistoria={selected} />

          <div className="bg-white p-5 rounded-lg border border-slate-200">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Galeria de Evidências</h3>
            <EvidenceGallery imagens={selected.imagens || []} />
          </div>
        </div>
      )}
    </div>
  );
}
