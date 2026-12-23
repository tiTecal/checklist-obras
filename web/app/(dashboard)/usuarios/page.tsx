"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
<<<<<<< HEAD
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
import { apiFetch, fetcher } from "@/lib/api";

interface Usuario {
  id: number;
  nome: string;
  usuario: string;
  chapa?: string | null;
<<<<<<< HEAD
  email?: string | null;
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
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

<<<<<<< HEAD
const INITIAL_FORM = {
  nome: "",
  usuario: "",
  chapa: "",
  email: "",
  senha: "",
  tipo_vinculo: "INTERNO",
  contrato_id: "",
  admin: false,
  aprovador: false,
  sesmt: false,
};

=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
export default function UsuariosPage() {
  const { data: usuarios = [], mutate } = useSWR<Usuario[]>("/usuarios", fetcher);
  const { data: contratos = [] } = useSWR<Contrato[]>("/contratos", fetcher);

<<<<<<< HEAD
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  function startEdit(u: Usuario) {
    setEditingId(u.id);
    setForm({
      nome: u.nome,
      usuario: u.usuario,
      chapa: u.chapa || "",
      email: u.email || "",
      senha: "",
      tipo_vinculo: u.tipo_vinculo,
      contrato_id: u.contrato_id ? String(u.contrato_id) : "",
      admin: u.admin,
      aprovador: u.aprovador,
      sesmt: u.sesmt,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload: Record<string, unknown> = {
        nome: form.nome,
        usuario: form.usuario,
        chapa: form.chapa || null,
        email: form.email || null,
        tipo_vinculo: form.tipo_vinculo,
        contrato_id: form.tipo_vinculo === "CONTRATO" && form.contrato_id ? Number(form.contrato_id) : null,
        admin: form.admin,
        aprovador: form.aprovador,
        sesmt: form.sesmt,
      };
      if (form.senha) payload.senha = form.senha;

      if (editingId !== null) {
        await apiFetch(`/usuarios/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
        toast.success("Usuário atualizado.");
      } else {
        await apiFetch("/usuarios", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Usuário cadastrado.");
      }

      setForm(INITIAL_FORM);
      setEditingId(null);
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar.");
    }
  }

  async function handleDelete(id: number) {
    try {
      await apiFetch(`/usuarios/${id}`, { method: "DELETE" });
      toast.success("Usuário inativado.");
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao inativar.");
    }
  }

  const filtered = usuarios.filter((u) => {
    if (!search.trim()) return true;
    const t = search.toLowerCase();
    return u.nome.toLowerCase().includes(t) || u.usuario.toLowerCase().includes(t) || (u.chapa || "").includes(t);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Usuários</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Equipe interna de Engenharia/Fiscalização e colaboradores vinculados a Contratos.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            {editingId !== null ? `Editando Usuário #${editingId}` : "Novo Usuário"}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
            >
              <X className="w-3.5 h-3.5" /> Cancelar
            </button>
          )}
        </div>

=======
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
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            required
            placeholder="Nome completo"
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
<<<<<<< HEAD
            className="border rounded-lg px-3 py-2 text-sm bg-white"
=======
            className="border rounded-md px-3 py-2 text-sm"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
          />
          <input
            required
            placeholder="Usuário (login)"
            value={form.usuario}
            onChange={(e) => setForm({ ...form, usuario: e.target.value })}
<<<<<<< HEAD
            className="border rounded-lg px-3 py-2 text-sm bg-white"
=======
            className="border rounded-md px-3 py-2 text-sm"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
          />
          <input
            placeholder="Chapa"
            value={form.chapa}
            onChange={(e) => setForm({ ...form, chapa: e.target.value })}
<<<<<<< HEAD
            className="border rounded-lg px-3 py-2 text-sm bg-white"
          />
          <input
            type="email"
            placeholder="E-mail (para alertas)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="border rounded-lg px-3 py-2 text-sm bg-white"
          />
          <input
            required={editingId === null}
            type="password"
            placeholder={editingId !== null ? "Nova senha (deixe vazio p/ manter)" : "Senha"}
            value={form.senha}
            onChange={(e) => setForm({ ...form, senha: e.target.value })}
            className="border rounded-lg px-3 py-2 text-sm bg-white"
=======
            className="border rounded-md px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            placeholder="Senha"
            value={form.senha}
            onChange={(e) => setForm({ ...form, senha: e.target.value })}
            className="border rounded-md px-3 py-2 text-sm"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
          />
          <select
            value={form.tipo_vinculo}
            onChange={(e) => setForm({ ...form, tipo_vinculo: e.target.value })}
<<<<<<< HEAD
            className="border rounded-lg px-3 py-2 text-sm bg-white"
=======
            className="border rounded-md px-3 py-2 text-sm bg-white"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
          >
            <option value="INTERNO">INTERNO (Engenharia / Fiscalização)</option>
            <option value="CONTRATO">CONTRATO (Encarregado / Apontador)</option>
          </select>
          {form.tipo_vinculo === "CONTRATO" && (
            <select
              required
              value={form.contrato_id}
              onChange={(e) => setForm({ ...form, contrato_id: e.target.value })}
<<<<<<< HEAD
              className="border rounded-lg px-3 py-2 text-sm bg-white"
=======
              className="border rounded-md px-3 py-2 text-sm bg-white"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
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

<<<<<<< HEAD
        <div className="flex flex-wrap gap-6 text-sm text-slate-700">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.admin} onChange={(e) => setForm({ ...form, admin: e.target.checked })} />
            Administrador
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.aprovador} onChange={(e) => setForm({ ...form, aprovador: e.target.checked })} />
            Gestor / Aprovador
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
=======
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
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
            <input type="checkbox" checked={form.sesmt} onChange={(e) => setForm({ ...form, sesmt: e.target.checked })} />
            SESMT
          </label>
        </div>

<<<<<<< HEAD
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2d52] text-white text-sm font-medium rounded-lg hover:bg-[#0a1f3a]"
        >
          <Plus className="w-4 h-4" />
          {editingId !== null ? "Salvar Alterações" : "Cadastrar Usuário"}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="relative w-full max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, usuário ou chapa..."
              className="w-full border rounded-lg pl-9 pr-3 py-1.5 text-sm bg-white"
            />
          </div>
          <span className="text-xs text-slate-500">{filtered.length} usuário(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Nome</th>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Usuário / E-mail</th>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Vínculo</th>
                <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Perfis</th>
                <th className="text-right p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80">
                  <td className="p-3 font-medium text-slate-900">{u.nome}</td>
                  <td className="p-3">
                    <div>{u.usuario}</div>
                    {u.email && <div className="text-xs text-slate-500">{u.email}</div>}
                  </td>
                  <td className="p-3">{u.tipo_vinculo}</td>
                  <td className="p-3 text-xs text-slate-600">
                    {[u.admin && "Admin", u.aprovador && "Aprovador", u.sesmt && "SESMT"].filter(Boolean).join(", ") || "Campo"}
                  </td>
                  <td className="p-3 text-right space-x-1">
                    <button type="button" onClick={() => startEdit(u)} className="text-slate-600 hover:text-[#0f2d52] p-1.5 rounded hover:bg-slate-100">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(u.id)} className="text-rose-600 hover:text-rose-800 p-1.5 rounded hover:bg-rose-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
=======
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
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      </div>
    </div>
  );
}
