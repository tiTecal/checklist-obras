"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
<<<<<<< HEAD
import { CheckCircle2, ChevronLeft, ChevronRight, Download, Eye, History, Layers, Printer, XCircle } from "lucide-react";
=======
import { CheckCircle2, Eye, Printer, XCircle } from "lucide-react";
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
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
<<<<<<< HEAD
  obra?: {
    nome: string;
    filial?: { id: number; nome: string };
    contrato?: { id: number; numero_contrato: string };
  };
=======
  obra?: { nome: string; contrato?: { numero_contrato: string } };
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
  etapa?: { nome: string };
  usuario?: { nome: string };
}

<<<<<<< HEAD
interface FilialOption {
  id: number;
  nome: string;
}

interface ContratoOption {
  id: number;
  numero_contrato: string;
}

interface HistoricoItem {
  id: number;
  acao: string;
  dados_antigos?: string | null;
  dados_novos?: string | null;
  created_at: string;
  usuario?: { id: number; nome: string; usuario: string } | null;
}

interface PaginatedVistorias {
  data: VistoriaLista[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function escapeCsv(val: unknown) {
  const str = String(val ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

export default function VistoriasPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const [obraFilter, setObraFilter] = useState("");
  const [medicaoFilter, setMedicaoFilter] = useState("");
  const [filialFilter, setFilialFilter] = useState("");
  const [contratoFilter, setContratoFilter] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [page, setPage] = useState(1);
  const [groupView, setGroupView] = useState(false);

  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", "20");
  if (statusFilter) params.set("status", statusFilter);
  if (medicaoFilter.trim()) params.set("medicao_ref", medicaoFilter.trim());
  if (filialFilter) params.set("filial_id", filialFilter);
  if (contratoFilter) params.set("contrato_id", contratoFilter);
  if (dataInicio) params.set("data_inicio", dataInicio);
  if (dataFim) params.set("data_fim", dataFim);
  const query = `?${params.toString()}`;

  const { data: vistoriasResp, mutate } = useSWR<PaginatedVistorias>(`/vistorias${query}`, fetcher);
  const vistorias = vistoriasResp?.data || [];
  const totalPages = vistoriasResp?.totalPages || 1;
  const totalRecords = vistoriasResp?.total || 0;
  const { data: filiais = [] } = useSWR<FilialOption[]>("/filiais", fetcher);
  const { data: contratos = [] } = useSWR<ContratoOption[]>("/contratos", fetcher);

  const [selected, setSelected] = useState<VistoriaDetalhada | null>(null);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);
  const [motivoReprovacao, setMotivoReprovacao] = useState("");
  const [batchMotivo, setBatchMotivo] = useState("");

  const filtered = vistorias.filter((v) => {
    if (!obraFilter.trim()) return true;
    const t = obraFilter.toLowerCase();
    return (
      v.obra_codigo.toLowerCase().includes(t) ||
      (v.obra?.nome || "").toLowerCase().includes(t) ||
      (v.obra?.contrato?.numero_contrato || "").toLowerCase().includes(t)
    );
  });

  // Agrupamento por Obra + Etapa
  const groups = Object.values(
    filtered.reduce<Record<string, { key: string; obraId: number; etapaId: number; label: string; items: VistoriaLista[] }>>(
      (acc, v) => {
        const key = `${v.obra_id}:${v.etapa_id}`;
        if (!acc[key]) {
          acc[key] = {
            key,
            obraId: v.obra_id,
            etapaId: v.etapa_id,
            label: `${v.obra_codigo} (${v.obra?.nome || "-"}) — ${v.etapa?.nome || "Etapa"}`,
            items: [],
          };
        }
        acc[key].items.push(v);
        return acc;
      },
      {}
    )
  );

  async function handleOpenDetail(id: number) {
    try {
      const [detail, hist] = await Promise.all([
        apiFetch<VistoriaDetalhada>(`/vistorias/${id}`),
        apiFetch<HistoricoItem[]>(`/vistorias/${id}/historico`).catch(() => []),
      ]);
      setSelected(detail);
      setHistorico(hist);
=======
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
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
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

<<<<<<< HEAD
  async function handleBatchReview(obraId: number, etapaId: number, status: "VALIDADA" | "REPROVADA") {
    try {
      await apiFetch(`/vistorias/obra/${obraId}/etapa/${etapaId}/status`, {
        method: "POST",
        body: JSON.stringify({
          status,
          motivo_reprovacao: status === "REPROVADA" ? batchMotivo : null,
        }),
      });
      toast.success(`Lote marcado como ${status}.`);
      setBatchMotivo("");
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao atualizar lote.");
    }
  }

  function handleExportCsv() {
    if (filtered.length === 0) {
      toast.error("Não há registros para exportar.");
      return;
    }
    const headers = ["ID", "Obra", "Nome da Obra", "Filial", "Contrato", "Etapa", "Medição", "Colaborador", "Perímetro", "Status", "Data"];
    const rows = filtered.map((v) => [
      v.id,
      v.obra_codigo,
      v.obra?.nome || "",
      v.obra?.filial?.nome || "",
      v.obra?.contrato?.numero_contrato || "",
      v.etapa?.nome || "",
      v.medicao_ref || "",
      v.usuario?.nome || "",
      v.fora_perimetro ? "Fora do raio" : "OK",
      v.status,
      new Date(v.data_vistoria).toLocaleString("pt-BR"),
    ]);

    const csv = [headers.map(escapeCsv).join(";"), ...rows.map((r) => r.map(escapeCsv).join(";"))].join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vistorias-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exportado com sucesso.");
  }

=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
<<<<<<< HEAD
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Validação, Reprovação e Relatórios</h1>
          <p className="text-sm text-slate-500 mt-0.5">
=======
          <h1 className="text-2xl font-bold text-slate-900">Validação, Reprovação e Relatórios</h1>
          <p className="text-sm text-slate-500">
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
            Atividades concluídas em campo iniciam como CONCLUIDA (presunção de conformidade). Revise, valide ou reprove por exceção.
          </p>
        </div>

<<<<<<< HEAD
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border bg-white text-slate-700 border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4 text-[#0f2d52]" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={() => setGroupView(!groupView)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
              groupView ? "bg-[#0f2d52] text-white border-[#0f2d52]" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Layers className="w-4 h-4" />
            {groupView ? "Visualização em Lista" : "Agrupar por Obra + Etapa"}
          </button>
        </div>
      </div>

      <div className="no-print bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          type="text"
          value={obraFilter}
          onChange={(e) => setObraFilter(e.target.value)}
          placeholder="Filtrar por obra ou contrato..."
          className="border rounded-lg px-3 py-2 text-sm bg-white"
        />
        <input
          type="text"
          value={medicaoFilter}
          onChange={(e) => setMedicaoFilter(e.target.value)}
          placeholder="Medição (ex.: MED-01)..."
          className="border rounded-lg px-3 py-2 text-sm bg-white"
        />
        <select
          value={filialFilter}
          onChange={(e) => setFilialFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="">Todas as Filiais</option>
          {filiais.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nome}
            </option>
          ))}
        </select>
        <select
          value={contratoFilter}
          onChange={(e) => setContratoFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="">Todos os Contratos</option>
          {contratos.map((c) => (
            <option key={c.id} value={c.id}>
              {c.numero_contrato}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm bg-white"
=======
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded-md px-3 py-2 text-sm bg-white"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
        >
          <option value="">Todos os Status</option>
          <option value="CONCLUIDA">CONCLUIDA</option>
          <option value="VALIDADA">VALIDADA</option>
          <option value="REPROVADA">REPROVADA</option>
          <option value="RECUSADA">RECUSADA</option>
        </select>
<<<<<<< HEAD
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 shrink-0">De:</span>
          <input
            type="date"
            value={dataInicio}
            onChange={(e) => setDataInicio(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 shrink-0">Até:</span>
          <input
            type="date"
            value={dataFim}
            onChange={(e) => setDataFim(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setStatusFilter("");
            setObraFilter("");
            setMedicaoFilter("");
            setFilialFilter("");
            setContratoFilter("");
            setDataInicio("");
            setDataFim("");
          }}
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
        >
          Limpar Filtros
        </button>
      </div>

      {groupView ? (
        <div className="no-print space-y-4">
          {groups.map((g) => (
            <div key={g.key} className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
              <div className="p-4 bg-slate-50 border-b flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900">{g.label}</div>
                  <div className="text-xs text-slate-500">{g.items.length} vistoria(s)</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleBatchReview(g.obraId, g.etapaId, "VALIDADA")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Validar Lote
                  </button>
                  <input
                    type="text"
                    value={batchMotivo}
                    onChange={(e) => setBatchMotivo(e.target.value)}
                    placeholder="Motivo p/ reprovar lote..."
                    className="border rounded-lg px-2.5 py-1 text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleBatchReview(g.obraId, g.etapaId, "REPROVADA")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-medium hover:bg-rose-700"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reprovar Lote
                  </button>
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {g.items.map((v) => (
                  <div key={v.id} className="p-3 flex items-center justify-between text-sm hover:bg-slate-50/70">
                    <div className="space-x-3">
                      <span className="font-medium">{v.usuario?.nome || "-"}</span>
                      <span className="text-slate-500">{v.medicao_ref || "Sem medição"}</span>
                      <StatusBadge status={v.status} />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(v.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#0f2d52] text-white rounded-md text-xs"
                    >
                      <Eye className="w-3.5 h-3.5" /> Abrir
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-print bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Obra</th>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Etapa</th>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Medição</th>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Colaborador</th>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Perímetro</th>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Status</th>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Data</th>
                <th className="text-right p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/80">
                  <td className="p-3 font-medium text-slate-900">{v.obra_codigo} — {v.obra?.nome}</td>
                  <td className="p-3">{v.etapa?.nome || "-"}</td>
                  <td className="p-3">{v.medicao_ref || "-"}</td>
                  <td className="p-3">{v.usuario?.nome || "-"}</td>
                  <td className="p-3">
                    {v.fora_perimetro ? (
                      <span className="text-xs font-semibold text-rose-600">Fora do raio</span>
                    ) : (
                      <span className="text-xs text-emerald-700 font-medium">OK</span>
                    )}
                  </td>
                  <td className="p-3"><StatusBadge status={v.status} /></td>
                  <td className="p-3 text-slate-500 tabular-nums">
                    {new Date(v.data_vistoria).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(v.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#0f2d52] text-white rounded-md text-xs hover:bg-[#0a1f3a]"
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
      )}

      <div className="no-print flex items-center justify-between text-xs text-slate-600">
        <span>
          Total: <strong>{totalRecords}</strong> vistoria(s) — Página <strong>{page}</strong> de <strong>{totalPages}</strong>
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> Anterior
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50"
          >
            Próxima <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
=======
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
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      </div>

      {selected && (
        <div className="space-y-4">
<<<<<<< HEAD
          <div className="no-print bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-4">
=======
          <div className="no-print bg-white p-4 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-4">
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleReview(selected.id, "VALIDADA")}
<<<<<<< HEAD
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700"
=======
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded text-sm font-medium"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
              >
                <CheckCircle2 className="w-4 h-4" />
                Validar Vistoria
              </button>
              <input
                type="text"
                value={motivoReprovacao}
                onChange={(e) => setMotivoReprovacao(e.target.value)}
                placeholder="Motivo para reprovar..."
<<<<<<< HEAD
                className="border rounded-lg px-3 py-1.5 text-sm bg-white"
=======
                className="border rounded px-3 py-1.5 text-sm"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
              />
              <button
                type="button"
                onClick={() => handleReview(selected.id, "REPROVADA")}
<<<<<<< HEAD
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 text-white rounded-lg text-sm font-medium hover:bg-rose-700"
=======
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 text-white rounded text-sm font-medium"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
              >
                <XCircle className="w-4 h-4" />
                Reprovar
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
<<<<<<< HEAD
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-900"
=======
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 text-white rounded text-sm font-medium"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
            >
              <Printer className="w-4 h-4" />
              Imprimir Relatório
            </button>
          </div>

          <TemplateImpressaoVistoria vistoria={selected} />

<<<<<<< HEAD
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Galeria de Evidências</h3>
            <EvidenceGallery imagens={selected.imagens || []} />
          </div>

          <div className="no-print bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <History className="w-4 h-4 text-[#0f2d52]" />
              <h3 className="text-sm font-semibold text-slate-800">Histórico de Revisões e Auditoria</h3>
            </div>
            {historico.length === 0 ? (
              <p className="text-xs text-slate-400">Nenhum evento de auditoria registrado para esta vistoria.</p>
            ) : (
              <div className="space-y-2.5">
                {historico.map((h) => (
                  <div
                    key={h.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs border-l-2 border-[#0f2d52] pl-3 py-1"
                  >
                    <div>
                      <span className="font-semibold text-slate-800">{h.acao}</span>
                      {h.usuario?.nome && (
                        <span className="text-slate-500"> — por {h.usuario.nome}</span>
                      )}
                      {h.dados_novos && (
                        <div className="text-[11px] text-slate-500 mt-0.5 break-all">{h.dados_novos}</div>
                      )}
                    </div>
                    <span className="text-slate-400 tabular-nums shrink-0">
                      {new Date(h.created_at).toLocaleString("pt-BR")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
=======
          <div className="bg-white p-5 rounded-lg border border-slate-200">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Galeria de Evidências</h3>
            <EvidenceGallery imagens={selected.imagens || []} />
          </div>
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
        </div>
      )}
    </div>
  );
}
