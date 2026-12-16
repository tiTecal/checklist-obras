"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { CheckCircle2, CopyPlus, Plus } from "lucide-react";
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

  function toggleItem(id: number) {
    setSelectedItens((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/modelos-checklist", {
        method: "POST",
        body: JSON.stringify({
          nome,
          itens: selectedItens.map((item_id, idx) => ({ item_id, ordem: idx + 1, obrigatorio: true })),
        }),
      });
      toast.success("Modelo criado em RASCUNHO.");
      setNome("");
      setSelectedItens([]);
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao criar modelo.");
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
        <h1 className="text-2xl font-bold text-slate-900">Modelos de Checklist</h1>
        <p className="text-sm text-slate-500">Construtor de formulários com versionamento (RASCUNHO → CONFIRMADO → ARQUIVADO).</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-5 rounded-lg border border-slate-200 space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Nome do Modelo</label>
          <input
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full max-w-md border rounded-md px-3 py-2 text-sm"
            placeholder="Ex.: Checklist de Fundação / Armação"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">Selecione os Itens</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto border rounded-md p-3 text-sm">
            {itens.map((item) => (
              <label key={item.id} className="flex items-center gap-2">
                <input type="checkbox" checked={selectedItens.includes(item.id)} onChange={() => toggleItem(item.id)} />
                <span>{item.titulo}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2d52] text-white text-sm font-medium rounded-md">
          <Plus className="w-4 h-4" />
          Criar Modelo
        </button>
      </form>

      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3">Modelo</th>
              <th className="text-left p-3">Versão</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Qtd. Itens</th>
              <th className="text-right p-3">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {modelos.map((m) => (
              <tr key={m.id}>
                <td className="p-3 font-medium">{m.nome}</td>
                <td className="p-3">v{m.versao}</td>
                <td className="p-3"><StatusBadge status={m.status} /></td>
                <td className="p-3">{m.itens?.length || 0}</td>
                <td className="p-3 text-right space-x-2">
                  {m.status === "RASCUNHO" && (
                    <button
                      type="button"
                      onClick={() => handleConfirm(m.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded text-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Confirmar
                    </button>
                  )}
                  {m.status === "CONFIRMADO" && (
                    <button
                      type="button"
                      onClick={() => handleNewVersion(m.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-600 text-white rounded text-xs"
                    >
                      <CopyPlus className="w-3.5 h-3.5" />
                      Nova Versão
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
