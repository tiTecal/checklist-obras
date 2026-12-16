"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch, fetcher } from "@/lib/api";

interface Modelo {
  id: number;
  nome: string;
  versao: number;
  status: string;
}

interface TipoObra {
  id: number;
  nome: string;
  descricao?: string | null;
  modelos: Array<{ modelo_checklist_id: number; nome_etapa_padrao: string; ordem: number; modelo?: Modelo }>;
  qualificacoes: Array<{ qualificacao_id: number; qualificacao?: { nome: string } }>;
  termos: Array<{ termo_id: number; termo?: { titulo: string } }>;
}

export default function TiposObraPage() {
  const { data: tipos = [], mutate } = useSWR<TipoObra[]>("/tipos-obra", fetcher);
  const { data: modelos = [] } = useSWR<Modelo[]>("/modelos-checklist", fetcher);
  const { data: qualificacoes = [] } = useSWR<Array<{ id: number; nome: string }>>("/qualificacoes", fetcher);
  const { data: termos = [] } = useSWR<Array<{ id: number; titulo: string }>>("/termos", fetcher);

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [selectedModelos, setSelectedModelos] = useState<Array<{ modelo_checklist_id: number; nome_etapa_padrao: string; ordem: number }>>([]);
  const [qualIds, setQualIds] = useState<number[]>([]);
  const [termoIds, setTermoIds] = useState<number[]>([]);

  const modelosConfirmados = modelos.filter((m) => m.status === "CONFIRMADO");

  function toggleModelo(m: Modelo) {
    const exists = selectedModelos.find((x) => x.modelo_checklist_id === m.id);
    if (exists) {
      setSelectedModelos(selectedModelos.filter((x) => x.modelo_checklist_id !== m.id));
    } else {
      setSelectedModelos([
        ...selectedModelos,
        { modelo_checklist_id: m.id, nome_etapa_padrao: m.nome, ordem: selectedModelos.length + 1 },
      ]);
    }
  }

  function toggleId(list: number[], setList: (v: number[]) => void, id: number) {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/tipos-obra", {
        method: "POST",
        body: JSON.stringify({
          nome,
          descricao: descricao || null,
          modelos: selectedModelos,
          qualificacoes_ids: qualIds,
          termos_ids: termoIds,
        }),
      });
      toast.success("Tipo de Obra cadastrado.");
      setNome("");
      setDescricao("");
      setSelectedModelos([]);
      setQualIds([]);
      setTermoIds([]);
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar.");
    }
  }

  async function handleDelete(id: number) {
    await apiFetch(`/tipos-obra/${id}`, { method: "DELETE" });
    toast.success("Tipo de Obra inativado.");
    mutate();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tipos de Obra / Empreitada</h1>
        <p className="text-sm text-slate-500">
          Defina os tipos de obra e seus checklists, qualificações e termos pré-definidos para agilizar o cadastro de novas obras.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-lg border border-slate-200 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Nome do Tipo de Obra</label>
            <input
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full border rounded-md px-3 py-2 text-sm"
              placeholder="Ex.: Obra Civil, Elétrica BT/MT..."
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Descrição</label>
            <input
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="w-full border rounded-md px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">Checklists Pré-definidos (Modelos Confirmados)</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {modelosConfirmados.map((m) => {
              const sel = selectedModelos.find((x) => x.modelo_checklist_id === m.id);
              return (
                <div key={m.id} className={`p-2.5 border rounded-md text-sm space-y-2 ${sel ? "border-orange-400 bg-orange-50/40" : ""}`}>
                  <label className="flex items-center gap-2 font-medium">
                    <input type="checkbox" checked={Boolean(sel)} onChange={() => toggleModelo(m)} />
                    <span>{m.nome} (v{m.versao})</span>
                  </label>
                  {sel && (
                    <input
                      type="text"
                      value={sel.nome_etapa_padrao}
                      onChange={(e) =>
                        setSelectedModelos(
                          selectedModelos.map((x) =>
                            x.modelo_checklist_id === m.id ? { ...x, nome_etapa_padrao: e.target.value } : x
                          )
                        )
                      }
                      className="w-full border rounded px-2 py-1 text-xs bg-white"
                      placeholder="Nome padrão da etapa"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Qualificações Padrão</label>
            <div className="space-y-1 max-h-36 overflow-y-auto border rounded-md p-2 text-sm">
              {qualificacoes.map((q) => (
                <label key={q.id} className="flex items-center gap-2">
                  <input type="checkbox" checked={qualIds.includes(q.id)} onChange={() => toggleId(qualIds, setQualIds, q.id)} />
                  <span>{q.nome}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Termos / DDS Padrão</label>
            <div className="space-y-1 max-h-36 overflow-y-auto border rounded-md p-2 text-sm">
              {termos.map((t) => (
                <label key={t.id} className="flex items-center gap-2">
                  <input type="checkbox" checked={termoIds.includes(t.id)} onChange={() => toggleId(termoIds, setTermoIds, t.id)} />
                  <span>{t.titulo}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2d52] text-white text-sm font-medium rounded-md">
          <Plus className="w-4 h-4" />
          Salvar Tipo de Obra
        </button>
      </form>

      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3">Tipo de Obra</th>
              <th className="text-left p-3">Checklists Pré-definidos</th>
              <th className="text-left p-3">Qualificações</th>
              <th className="text-right p-3">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tipos.map((t) => (
              <tr key={t.id}>
                <td className="p-3 font-medium">{t.nome}</td>
                <td className="p-3 text-slate-600">{t.modelos.map((m) => m.nome_etapa_padrao).join(", ") || "-"}</td>
                <td className="p-3 text-slate-600">{t.qualificacoes.map((q) => q.qualificacao?.nome).join(", ") || "-"}</td>
                <td className="p-3 text-right">
                  <button type="button" onClick={() => handleDelete(t.id)} className="text-rose-600 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
