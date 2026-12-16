"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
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
  const [saving, setSaving] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {};
      for (const f of fields) {
        const val = form[f.name];
        if (f.type === "number") payload[f.name] = Number(val ?? 0);
        else if (f.type === "checkbox") payload[f.name] = Boolean(val);
        else payload[f.name] = val ?? "";
      }
      await apiFetch(endpoint, { method: "POST", body: JSON.stringify(payload) });
      toast.success("Registro salvo com sucesso.");
      setForm({});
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-5 rounded-lg border border-slate-200 space-y-4">
        <h2 className="text-sm font-semibold text-slate-800">Novo Cadastro</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {fields.map((f) => (
            <div key={f.name} className={f.type === "textarea" ? "md:col-span-3" : ""}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{f.label}</label>
              {f.type === "textarea" ? (
                <textarea
                  required={f.required}
                  value={String(form[f.name] ?? "")}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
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
              ) : f.type === "select" ? (
                <select
                  required={f.required}
                  value={String(form[f.name] ?? "")}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  className="w-full border rounded-md px-3 py-2 text-sm bg-white"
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
                  className="w-full border rounded-md px-3 py-2 text-sm"
                />
              )}
            </div>
          ))}
        </div>
        <button
          type="submit"
          disabled={saving}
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
      </div>
    </div>
  );
}
