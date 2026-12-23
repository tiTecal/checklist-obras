"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { CheckCircle2, CopyPlus, Pencil, Plus, X } from "lucide-react";
import { apiFetch, fetcher } from "@/lib/api";
import { StatusBadge } from "@/components/status-badge";

interface Modelo {
  id: number;
  nome: string;
  status: string;
  versao: number;
  itens: Array<{ item_id: number; item?: { titulo: string } }>;
}

export default function ModelosPage() {
  const { data: modelos = [], mutate } = useSWR<Modelo[]>("/modelos-checklist", fetcher);
  const { data: itens = [] } = useSWR<Array<{ id: number; titulo: string }>>("/itens", fetcher);

  const [nome, setNome] = useState("");
  const [selectedItens, setSelectedItens] = useState<number[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  function toggleItem(id: number) {
    setSelectedItens((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function startEdit(m: Modelo) {
    setEditingId(m.id);
    setNome(m.nome);
    setSelectedItens(m.itens.map((i) => i.item_id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setNome("");
    setSelectedItens([]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        nome,
        itens: selectedItens.map((item_id, idx) => ({ item_id, ordem: idx + 1, obrigatorio: true })),
      };
      if (editingId !== null) {
        await apiFetch(`/modelos-checklist/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
        toast.success("Modelo RASCUNHO atualizado.");
      } else {
        await apiFetch("/modelos-checklist", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Modelo criado em RASCUNHO.");
      }
      cancelEdit();
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar modelo.");
    }
  }

  async function handleConfirm(id: number) {
    try {
      await apiFetch(`/modelos-checklist/${id}/confirmar`, { method: "POST" });
      toast.success("Modelo confirmado e propagado para etapas/tipos de obra.");
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao confirmar.");
    }
  }

  async function handleNewVersion(id: number) {
    try {
      await apiFetch(`/modelos-checklist/${id}/version`, { method: "POST" });
      toast.success("Nova versão em RASCUNHO criada.");
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao versionar.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Modelos de Checklist</h1>
        <p className="text-sm text-slate-500 mt-0.5">Construtor de formulários com versionamento (RASCUNHO → CONFIRMADO → ARQUIVADO).</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            {editingId !== null ? `Editando Modelo Rascunho #${editingId}` : "Novo Modelo de Checklist"}
          </h2>
          {editingId !== null && (
            <button type="button" onClick={cancelEdit} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800">
              <X className="w-3.5 h-3.5" /> Cancelar
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Nome do Modelo</label>
          <input
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full max-w-md border rounded-lg px-3 py-2 text-sm bg-white"
            placeholder="Ex.: Checklist de Fundação / Armação"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">Selecione os Itens ({selectedItens.length})</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto border rounded-lg p-3 text-sm">
            {itens.map((item) => (
              <label key={item.id} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={selectedItens.includes(item.id)} onChange={() => toggleItem(item.id)} />
                <span>{item.titulo}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2d52] text-white text-sm font-medium rounded-lg hover:bg-[#0a1f3a]">
          <Plus className="w-4 h-4" />
          {editingId !== null ? "Salvar Alterações" : "Criar Modelo"}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Modelo</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Versão</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Status</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Qtd. Itens</th>
              <th className="text-right p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {modelos.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50/80">
                <td className="p-3 font-medium text-slate-900">{m.nome}</td>
                <td className="p-3">v{m.versao}</td>
                <td className="p-3"><StatusBadge status={m.status} /></td>
                <td className="p-3">{m.itens?.length || 0}</td>
                <td className="p-3 text-right space-x-2">
                  {m.status === "RASCUNHO" && (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(m)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md text-xs hover:bg-slate-200"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirm(m.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-md text-xs hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Confirmar
                      </button>
                    </>
                  )}
                  {m.status === "CONFIRMADO" && (
                    <button
                      type="button"
                      onClick={() => handleNewVersion(m.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-600 text-white rounded-md text-xs hover:bg-amber-700"
                    >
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
