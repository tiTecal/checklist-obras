"use client";

<<<<<<< HEAD
import { useState } from "react";
import useSWR from "swr";
import { ChevronLeft, ChevronRight } from "lucide-react";
=======
import useSWR from "swr";
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
import { fetcher } from "@/lib/api";

interface AuditLog {
  id: number;
  acao: string;
  tabela: string;
  registro_id?: string | null;
  created_at: string;
  usuario?: { nome: string; usuario: string } | null;
}

<<<<<<< HEAD
interface PaginatedAudit {
  data: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function AuditoriaPage() {
  const [page, setPage] = useState(1);
  const { data } = useSWR<PaginatedAudit>(`/auditoria?page=${page}&limit=25`, fetcher);
  const logs = data?.data || [];
  const totalPages = data?.totalPages || 1;
  const total = data?.total || 0;
=======
export default function AuditoriaPage() {
  const { data: logs = [] } = useSWR<AuditLog[]>("/auditoria", fetcher);
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Trilha de Auditoria</h1>
        <p className="text-sm text-slate-500">Histórico de alterações e alertas de segurança (geofencing, qualificações e recusas).</p>
      </div>

<<<<<<< HEAD
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Data/Hora</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Usuário</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Ação</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Tabela</th>
              <th className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Registro</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-sm text-slate-400">
                  Nenhum registro de auditoria encontrado.
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/70">
                  <td className="p-3 text-slate-500 tabular-nums">{new Date(l.created_at).toLocaleString("pt-BR")}</td>
                  <td className="p-3">{l.usuario?.nome || "Sistema"}</td>
                  <td className="p-3 font-medium text-slate-900">{l.acao}</td>
                  <td className="p-3 text-slate-600">{l.tabela}</td>
                  <td className="p-3 text-slate-600">{l.registro_id || "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>
          Total: <strong>{total}</strong> registro(s) — Página <strong>{page}</strong> de <strong>{totalPages}</strong>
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
      </div>
=======
      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3">Data/Hora</th>
              <th className="text-left p-3">Usuário</th>
              <th className="text-left p-3">Ação</th>
              <th className="text-left p-3">Tabela</th>
              <th className="text-left p-3">Registro</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="p-3 text-slate-500">{new Date(l.created_at).toLocaleString("pt-BR")}</td>
                <td className="p-3">{l.usuario?.nome || "Sistema"}</td>
                <td className="p-3 font-medium">{l.acao}</td>
                <td className="p-3">{l.tabela}</td>
                <td className="p-3">{l.registro_id || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    </div>
  );
}
