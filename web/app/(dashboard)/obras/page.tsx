"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { CheckCircle2, CopyPlus, Plus, Trash2 } from "lucide-react";
import { apiFetch, fetcher } from "@/lib/api";
import { StatusBadge } from "@/components/status-badge";

interface TipoObra {
  id: number;
  nome: string;
  modelos: Array<{ modelo_checklist_id: number; nome_etapa_padrao: string; ordem: number }>;
  qualificacoes: Array<{ qualificacao_id: number }>;
  termos: Array<{ termo_id: number }>;
}

interface Obra {
  id: number;
  codigo: string;
  nome: string;
  status: string;
  versao: number;
  contrato?: { numero_contrato: string; razao_social: string };
  etapas: Array<{ id: number; nome: string }>;
}

export default function ObrasPage() {
  const { data: obras = [], mutate } = useSWR<Obra[]>("/obras", fetcher);
  const { data: filiais = [] } = useSWR<Array<{ id: number; nome: string }>>("/filiais", fetcher);
  const { data: contratos = [] } = useSWR<Array<{ id: number; numero_contrato: string; razao_social: string }>>("/contratos", fetcher);
  const { data: tiposObra = [] } = useSWR<TipoObra[]>("/tipos-obra", fetcher);
  const { data: modelos = [] } = useSWR<Array<{ id: number; nome: string; status: string }>>("/modelos-checklist", fetcher);

  const [codigo, setCodigo] = useState("");
  const [nome, setNome] = useState("");
  const [filialId, setFilialId] = useState("");
  const [contratoId, setContratoId] = useState("");
  const [localizacao, setLocalizacao] = useState("");
  const [selectedTipos, setSelectedTipos] = useState<number[]>([]);
  const [etapas, setEtapas] = useState<Array<{ tipo_obra_id: number | null; nome: string; ordem: number; modelo_checklist_id: number }>>([]);

  const modelosConfirmados = modelos.filter((m) => m.status === "CONFIRMADO");

  function handleToggleTipo(tipo: TipoObra) {
    const nextTipos = selectedTipos.includes(tipo.id)
      ? selectedTipos.filter((id) => id !== tipo.id)
      : [...selectedTipos, tipo.id];
    setSelectedTipos(nextTipos);

    // Pré-carrega e deduplica automaticamente as etapas dos tipos selecionados
    const seen = new Set<number>();
    const preloaded: Array<{ tipo_obra_id: number | null; nome: string; ordem: number; modelo_checklist_id: number }> = [];
    for (const tId of nextTipos) {
      const t = tiposObra.find((x) => x.id === tId);
      if (!t) continue;
      for (const m of t.modelos) {
        if (!seen.has(m.modelo_checklist_id)) {
          seen.add(m.modelo_checklist_id);
          preloaded.push({
            tipo_obra_id: t.id,
            nome: m.nome_etapa_padrao,
            ordem: preloaded.length + 1,
            modelo_checklist_id: m.modelo_checklist_id,
          });
        }
      }
    }
    setEtapas(preloaded);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/obras", {
        method: "POST",
        body: JSON.stringify({
          codigo,
          nome,
          filial_id: Number(filialId),
          contrato_id: Number(contratoId),
          localizacao: localizacao || null,
          tipos_obra_ids: selectedTipos,
          etapas,
        }),
      });
      toast.success("Obra criada em RASCUNHO.");
      setCodigo("");
      setNome("");
      setLocalizacao("");
      setSelectedTipos([]);
      setEtapas([]);
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao criar obra.");
    }
  }

  async function handleConfirm(id: number) {
    try {
      await apiFetch(`/obras/${id}/confirmar`, { method: "POST" });
      toast.success("Obra confirmada e liberada para o campo.");
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao confirmar.");
    }
  }

  async function handleNewVersion(id: number) {
    try {
      await apiFetch(`/obras/${id}/version`, { method: "POST" });
      toast.success("Nova versão em RASCUNHO criada.");
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao versionar.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Obras e Etapas</h1>
        <p className="text-sm text-slate-500">
          Selecione um ou mais Tipos de Obra para pré-carregar automaticamente as etapas, checklists, qualificações e termos padrão.
        </p>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-5 rounded-lg border border-slate-200 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input required placeholder="Código da Obra (ex.: OBR-2026-01)" value={codigo} onChange={(e) => setCodigo(e.target.value)} className="border rounded-md px-3 py-2 text-sm" />
          <input required placeholder="Nome da Obra" value={nome} onChange={(e) => setNome(e.target.value)} className="border rounded-md px-3 py-2 text-sm" />
          <input placeholder="Localização / Endereço" value={localizacao} onChange={(e) => setLocalizacao(e.target.value)} className="border rounded-md px-3 py-2 text-sm" />
          <select required value={filialId} onChange={(e) => setFilialId(e.target.value)} className="border rounded-md px-3 py-2 text-sm bg-white">
            <option value="">Selecione a Filial...</option>
            {filiais.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
          <select required value={contratoId} onChange={(e) => setContratoId(e.target.value)} className="border rounded-md px-3 py-2 text-sm bg-white">
            <option value="">Selecione o Contrato...</option>
            {contratos.map((c) => <option key={c.id} value={c.id}>{c.numero_contrato} — {c.razao_social}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">Tipos de Obra (seleção múltipla para pré-preenchimento)</label>
          <div className="flex flex-wrap gap-2">
            {tiposObra.map((t) => {
              const active = selectedTipos.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleToggleTipo(t)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                    active ? "bg-orange-500 text-white border-orange-500" : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {t.nome}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-700">Etapas e Checklists Vinculados ({etapas.length})</label>
            {modelosConfirmados.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setEtapas([
                    ...etapas,
                    {
                      tipo_obra_id: null,
                      nome: `Etapa ${etapas.length + 1}`,
                      ordem: etapas.length + 1,
                      modelo_checklist_id: modelosConfirmados[0].id,
                    },
                  ])
                }
                className="text-xs text-[#0f2d52] font-medium hover:underline"
              >
                + Adicionar etapa manual
              </button>
            )}
          </div>
          <div className="space-y-2">
            {etapas.map((etapa, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded border">
                <input
                  value={etapa.nome}
                  onChange={(e) => setEtapas(etapas.map((x, i) => (i === idx ? { ...x, nome: e.target.value } : x)))}
                  className="md:col-span-5 border rounded px-2.5 py-1.5 text-sm bg-white"
                  placeholder="Nome da Etapa"
                />
                <select
                  value={etapa.modelo_checklist_id}
                  onChange={(e) => setEtapas(etapas.map((x, i) => (i === idx ? { ...x, modelo_checklist_id: Number(e.target.value) } : x)))}
                  className="md:col-span-6 border rounded px-2.5 py-1.5 text-sm bg-white"
                >
                  {modelosConfirmados.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
                </select>
                <button
                  type="button"
                  onClick={() => setEtapas(etapas.filter((_, i) => i !== idx))}
                  className="md:col-span-1 text-rose-600 flex justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2d52] text-white text-sm font-medium rounded-md">
          <Plus className="w-4 h-4" />
          Criar Obra
        </button>
      </form>

      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3">Código</th>
              <th className="text-left p-3">Obra</th>
              <th className="text-left p-3">Contrato</th>
              <th className="text-left p-3">Versão</th>
              <th className="text-left p-3">Status</th>
              <th className="text-right p-3">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {obras.map((o) => (
              <tr key={o.id}>
                <td className="p-3 font-medium">{o.codigo}</td>
                <td className="p-3">{o.nome}</td>
                <td className="p-3">{o.contrato?.numero_contrato || "-"}</td>
                <td className="p-3">v{o.versao}</td>
                <td className="p-3"><StatusBadge status={o.status} /></td>
                <td className="p-3 text-right space-x-2">
                  {o.status === "RASCUNHO" && (
                    <button type="button" onClick={() => handleConfirm(o.id)} className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirmar
                    </button>
                  )}
                  {o.status === "CONFIRMADO" && (
                    <button type="button" onClick={() => handleNewVersion(o.id)} className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-600 text-white rounded text-xs">
                      <CopyPlus className="w-3.5 h-3.5" /> Nova Versão
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
