"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
<<<<<<< HEAD
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
=======
import { Plus, Trash2 } from "lucide-react";
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
import { apiFetch, fetcher } from "@/lib/api";

export interface FieldDef {
  name: string;
  label: string;
  type?: "text" | "number" | "textarea" | "checkbox" | "select";
  required?: boolean;
  options?: Array<{ value: string | number; label: string }>;
}

interface CrudPageProps {
  title: string;
  subtitle: string;
  endpoint: string;
  fields: FieldDef[];
  columns: Array<{ key: string; label: string; render?: (row: Record<string, unknown>) => React.ReactNode }>;
}

export function CrudPage({ title, subtitle, endpoint, fields, columns }: CrudPageProps) {
  const { data = [], mutate, isLoading } = useSWR<Array<Record<string, unknown>>>(endpoint, fetcher);
  const [form, setForm] = useState<Record<string, unknown>>({});
<<<<<<< HEAD
  const [editingId, setEditingId] = useState<unknown>(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  function startEdit(row: Record<string, unknown>) {
    const initial: Record<string, unknown> = {};
    for (const f of fields) {
      initial[f.name] = row[f.name] ?? "";
    }
    setForm(initial);
    setEditingId(row.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setForm({});
    setEditingId(null);
  }

  async function handleSubmit(e: React.FormEvent) {
=======
  const [saving, setSaving] = useState(false);

  async function handleCreate(e: React.FormEvent) {
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {};
      for (const f of fields) {
        const val = form[f.name];
        if (f.type === "number") payload[f.name] = Number(val ?? 0);
        else if (f.type === "checkbox") payload[f.name] = Boolean(val);
<<<<<<< HEAD
        else if (f.type === "select" && val !== "" && !Number.isNaN(Number(val)) && typeof val === "string" && /^\d+$/.test(val)) {
          payload[f.name] = Number(val);
        } else {
          payload[f.name] = val === "" ? null : (val ?? "");
        }
      }

      if (editingId !== null) {
        await apiFetch(`${endpoint}/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
        toast.success("Registro atualizado com sucesso.");
      } else {
        await apiFetch(endpoint, { method: "POST", body: JSON.stringify(payload) });
        toast.success("Registro salvo com sucesso.");
      }
      setForm({});
      setEditingId(null);
=======
        else payload[f.name] = val ?? "";
      }
      await apiFetch(endpoint, { method: "POST", body: JSON.stringify(payload) });
      toast.success("Registro salvo com sucesso.");
      setForm({});
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: unknown) {
    try {
      await apiFetch(`${endpoint}/${id}`, { method: "DELETE" });
      toast.success("Registro inativado.");
      mutate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao remover.");
    }
  }

<<<<<<< HEAD
  const filtered = data.filter((row) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(term));
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            {editingId !== null ? `Editando Registro #${String(editingId)}` : "Novo Cadastro"}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
            >
              <X className="w-3.5 h-3.5" /> Cancelar edição
            </button>
          )}
        </div>
=======
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-5 rounded-lg border border-slate-200 space-y-4">
        <h2 className="text-sm font-semibold text-slate-800">Novo Cadastro</h2>
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {fields.map((f) => (
            <div key={f.name} className={f.type === "textarea" ? "md:col-span-3" : ""}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{f.label}</label>
              {f.type === "textarea" ? (
                <textarea
                  required={f.required}
                  value={String(form[f.name] ?? "")}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
<<<<<<< HEAD
                  className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
                  rows={3}
                />
              ) : f.type === "checkbox" ? (
                <label className="inline-flex items-center gap-2 mt-1.5 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form[f.name])}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span>Sim</span>
                </label>
=======
                  className="w-full border rounded-md px-3 py-2 text-sm"
                  rows={3}
                />
              ) : f.type === "checkbox" ? (
                <input
                  type="checkbox"
                  checked={Boolean(form[f.name])}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })}
                  className="h-4 w-4"
                />
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
              ) : f.type === "select" ? (
                <select
                  required={f.required}
                  value={String(form[f.name] ?? "")}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
<<<<<<< HEAD
                  className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
=======
                  className="w-full border rounded-md px-3 py-2 text-sm bg-white"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                >
                  <option value="">Selecione...</option>
                  {(f.options || []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.type || "text"}
                  step={f.type === "number" ? "any" : undefined}
                  required={f.required}
                  value={String(form[f.name] ?? "")}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
<<<<<<< HEAD
                  className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
=======
                  className="w-full border rounded-md px-3 py-2 text-sm"
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                />
              )}
            </div>
          ))}
        </div>
        <button
          type="submit"
          disabled={saving}
<<<<<<< HEAD
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2d52] text-white text-sm font-medium rounded-lg hover:bg-[#0a1f3a] disabled:opacity-50 transition-colors"
        >
          <Plus className="w-4 h-4" />
          {saving ? "Salvando..." : editingId !== null ? "Salvar Alterações" : "Cadastrar"}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar registros..."
              className="w-full border rounded-lg pl-9 pr-3 py-1.5 text-sm bg-white"
            />
          </div>
          <span className="text-xs text-slate-500">{filtered.length} registro(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className="text-left p-3 font-semibold text-slate-600 text-xs uppercase tracking-wider">
                    {c.label}
                  </th>
                ))}
                <th className="text-right p-3 font-semibold text-slate-600 text-xs uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={columns.length + 1} className="p-6 text-center text-slate-500">
                    Carregando...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="p-6 text-center text-slate-500">
                    Nenhum registro encontrado.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={String(row.id)} className="hover:bg-slate-50/80 transition-colors">
                    {columns.map((c) => (
                      <td key={c.key} className="p-3 text-slate-700">
                        {c.render ? c.render(row) : String(row[c.key] ?? "-")}
                      </td>
                    ))}
                    <td className="p-3 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => startEdit(row)}
                        className="text-slate-600 hover:text-[#0f2d52] p-1.5 rounded hover:bg-slate-100"
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row.id)}
                        className="text-rose-600 hover:text-rose-800 p-1.5 rounded hover:bg-rose-50"
                        title="Inativar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
=======
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2d52] text-white text-sm font-medium rounded-md hover:bg-slate-800 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          {saving ? "Salvando..." : "Cadastrar"}
        </button>
      </form>

      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className="text-left p-3 font-semibold text-slate-700">
                  {c.label}
                </th>
              ))}
              <th className="text-right p-3 font-semibold text-slate-700">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td colSpan={columns.length + 1} className="p-4 text-center text-slate-500">
                  Carregando...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="p-4 text-center text-slate-500">
                  Nenhum registro encontrado.
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={String(row.id)} className="hover:bg-slate-50">
                  {columns.map((c) => (
                    <td key={c.key} className="p-3 text-slate-700">
                      {c.render ? c.render(row) : String(row[c.key] ?? "-")}
                    </td>
                  ))}
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(row.id)}
                      className="text-rose-600 hover:text-rose-800 p-1"
                      title="Inativar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
      </div>
    </div>
  );
}
