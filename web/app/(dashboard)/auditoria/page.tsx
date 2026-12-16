"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api";

interface AuditLog {
  id: number;
  acao: string;
  tabela: string;
  registro_id?: string | null;
  created_at: string;
  usuario?: { nome: string; usuario: string } | null;
}

export default function AuditoriaPage() {
  const { data: logs = [] } = useSWR<AuditLog[]>("/auditoria", fetcher);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Trilha de Auditoria</h1>
        <p className="text-sm text-slate-500">Histórico de alterações e alertas de segurança (geofencing, qualificações e recusas).</p>
      </div>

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
    </div>
  );
}
