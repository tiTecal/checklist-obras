"use client";

<<<<<<< HEAD
import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { Award } from "lucide-react";
import { apiFetch, fetcher } from "@/lib/api";
import { CrudPage } from "@/components/crud-page";

interface Qualificacao {
  id: number;
  nome: string;
}

interface Usuario {
  id: number;
  nome: string;
  usuario: string;
}

export default function QualificacoesPage() {
  const [tab, setTab] = useState<"cadastro" | "atribuicao">("cadastro");
  const { data: qualificacoes = [] } = useSWR<Qualificacao[]>("/qualificacoes", fetcher);
  const { data: usuarios = [] } = useSWR<Usuario[]>("/usuarios", fetcher);

  const [qualificacaoId, setQualificacaoId] = useState("");
  const [selectedUsuarios, setSelectedUsuarios] = useState<number[]>([]);
  const [dataValidade, setDataValidade] = useState("");

  function toggleUsuario(id: number) {
    setSelectedUsuarios((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleBulkAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!qualificacaoId || selectedUsuarios.length === 0 || !dataValidade) {
      toast.error("Selecione a qualificação, a validade e ao menos um colaborador.");
      return;
    }
    try {
      await apiFetch("/qualificacoes/bulk-usuarios", {
        method: "POST",
        body: JSON.stringify({
          qualificacao_id: Number(qualificacaoId),
          usuarios: selectedUsuarios.map((usuario_id) => ({ usuario_id, data_validade: dataValidade })),
        }),
      });
      toast.success(`Qualificação atribuída a ${selectedUsuarios.length} colaborador(es).`);
      setSelectedUsuarios([]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao atribuir.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setTab("cadastro")}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            tab === "cadastro" ? "bg-[#0f2d52] text-white" : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Catálogo de Qualificações
        </button>
        <button
          type="button"
          onClick={() => setTab("atribuicao")}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            tab === "atribuicao" ? "bg-[#0f2d52] text-white" : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Atribuir a Colaboradores
        </button>
      </div>

      {tab === "cadastro" ? (
        <CrudPage
          title="Qualificações e Certificações"
          subtitle="Habilitações exigidas em campo (ex.: NR-35, NR-18, NR-10)."
          endpoint="/qualificacoes"
          fields={[
            { name: "nome", label: "Nome", required: true },
            { name: "descricao", label: "Descrição" },
          ]}
          columns={[
            { key: "id", label: "ID" },
            { key: "nome", label: "Qualificação" },
            { key: "descricao", label: "Descrição" },
          ]}
        />
      ) : (
        <form onSubmit={handleBulkAssign} className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Atribuição em Lote de Qualificações</h2>
            <p className="text-sm text-slate-500">Defina a qualificação e a data de validade para os colaboradores selecionados.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Qualificação</label>
              <select
                required
                value={qualificacaoId}
                onChange={(e) => setQualificacaoId(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">Selecione...</option>
                {qualificacoes.map((q) => (
                  <option key={q.id} value={q.id}>{q.nome}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Data de Validade</label>
              <input
                type="date"
                required
                value={dataValidade}
                onChange={(e) => setDataValidade(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-2">Colaboradores ({selectedUsuarios.length} selecionado(s))</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto border rounded-lg p-3 text-sm">
              {usuarios.map((u) => (
                <label key={u.id} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={selectedUsuarios.includes(u.id)} onChange={() => toggleUsuario(u.id)} />
                  <span>{u.nome} ({u.usuario})</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2d52] text-white text-sm font-medium rounded-lg">
            <Award className="w-4 h-4" />
            Salvar Atribuição
          </button>
        </form>
      )}
    </div>
=======
import { CrudPage } from "@/components/crud-page";

export default function QualificacoesPage() {
  return (
    <CrudPage
      title="Qualificações e Certificações"
      subtitle="Habilitações exigidas em campo (ex.: NR-35, NR-18, NR-10)."
      endpoint="/qualificacoes"
      fields={[
        { name: "nome", label: "Nome", required: true },
        { name: "descricao", label: "Descrição" },
      ]}
      columns={[
        { key: "id", label: "ID" },
        { key: "nome", label: "Qualificação" },
        { key: "descricao", label: "Descrição" },
      ]}
    />
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
  );
}
