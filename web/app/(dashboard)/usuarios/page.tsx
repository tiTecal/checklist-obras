"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { apiFetch, fetcher } from "@/lib/api";

interface Usuario {
  id: number;
  nome: string;
  usuario: string;
  chapa?: string | null;
  tipo_vinculo: string;
  contrato_id?: number | null;
  admin: boolean;
  aprovador: boolean;
  sesmt: boolean;
}

interface Contrato {
  id: number;
  numero_contrato: string;
  razao_social: string;
}

export default function UsuariosPage() {
  const { data: usuarios = [], mutate } = useSWR<Usuario[]>("/usuarios", fetcher);
  const { data: contratos = [] } = useSWR<Contrato[]>("/contratos", fetcher);

  const [form, setForm] = useState({
    nome: "",
    usuario: "",
    chapa: "",
    senha: "",
    tipo_vinculo: "INTERNO",
    contrato_id: "",
    admin: false,
    aprovador: false,
    sesmt: false,
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/usuarios", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          chapa: form.chapa || null,
          contrato_id: form.tipo_vinculo === "CONTRATO" && form.contrato_id ? Number(form.contrato_id) : null,
        }),
      });
      toast.success("Usuário cadastrado.");
      setForm({
        nome: "",
        usuario: "",
        chapa: "",
        senha: "",
        tipo_vinculo: "INTERNO",
        contrato_id: "",
        admin: false,
        aprovador: false,
        sesmt: false,
      });
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao cadastrar.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Usuários</h1>
        <p className="text-sm text-slate-500">Equipe interna de Engenharia/Fiscalização e colaboradores vinculados a Contratos.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-5 rounded-lg border border-slate-200 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            required
            placeholder="Nome completo"
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
            className="border rounded-md px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Usuário (login)"
            value={form.usuario}
            onChange={(e) => setForm({ ...form, usuario: e.target.value })}
            className="border rounded-md px-3 py-2 text-sm"
          />
          <input
            placeholder="Chapa"
            value={form.chapa}
            onChange={(e) => setForm({ ...form, chapa: e.target.value })}
            className="border rounded-md px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            placeholder="Senha"
            value={form.senha}
            onChange={(e) => setForm({ ...form, senha: e.target.value })}
            className="border rounded-md px-3 py-2 text-sm"
          />
          <select
            value={form.tipo_vinculo}
            onChange={(e) => setForm({ ...form, tipo_vinculo: e.target.value })}
            className="border rounded-md px-3 py-2 text-sm bg-white"
          >
            <option value="INTERNO">INTERNO (Engenharia / Fiscalização)</option>
            <option value="CONTRATO">CONTRATO (Encarregado / Apontador)</option>
          </select>
          {form.tipo_vinculo === "CONTRATO" && (
            <select
              required
              value={form.contrato_id}
              onChange={(e) => setForm({ ...form, contrato_id: e.target.value })}
              className="border rounded-md px-3 py-2 text-sm bg-white"
            >
              <option value="">Selecione o Contrato...</option>
              {contratos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.numero_contrato} — {c.razao_social}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.admin} onChange={(e) => setForm({ ...form, admin: e.target.checked })} />
            Administrador
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.aprovador} onChange={(e) => setForm({ ...form, aprovador: e.target.checked })} />
            Gestor / Aprovador
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.sesmt} onChange={(e) => setForm({ ...form, sesmt: e.target.checked })} />
            SESMT
          </label>
        </div>

        <button type="submit" className="px-4 py-2 bg-[#0f2d52] text-white text-sm font-medium rounded-md">
          Cadastrar Usuário
        </button>
      </form>

      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3">Nome</th>
              <th className="text-left p-3">Usuário</th>
              <th className="text-left p-3">Vínculo</th>
              <th className="text-left p-3">Perfis</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td className="p-3 font-medium">{u.nome}</td>
                <td className="p-3">{u.usuario}</td>
                <td className="p-3">{u.tipo_vinculo}</td>
                <td className="p-3 text-xs text-slate-600">
                  {[u.admin && "Admin", u.aprovador && "Aprovador", u.sesmt && "SESMT"].filter(Boolean).join(", ") || "Campo"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
