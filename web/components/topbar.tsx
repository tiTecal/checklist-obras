"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import useSWR from "swr";
import { ChevronRight, ClipboardCheck, Menu, ShieldCheck } from "lucide-react";

const ROUTE_META: Record<string, { title: string; section: string }> = {
  "/": { title: "Dashboard Executivo", section: "Visão Geral" },
  "/vistorias": { title: "Validação e Relatórios", section: "Visão Geral" },
  "/obras": { title: "Obras e Etapas", section: "Engenharia" },
  "/tipos-obra": { title: "Tipos de Obra", section: "Engenharia" },
  "/modelos": { title: "Modelos de Checklist", section: "Engenharia" },
  "/itens": { title: "Itens e Categorias", section: "Engenharia" },
  "/contratos": { title: "Contratos", section: "Cadastros" },
  "/filiais": { title: "Filiais", section: "Cadastros" },
  "/usuarios": { title: "Usuários", section: "Cadastros" },
  "/qualificacoes": { title: "Qualificações", section: "Cadastros" },
  "/termos": { title: "Termos / DDS", section: "Cadastros" },
  "/emails-notificacao": { title: "E-mails de Notificação", section: "Cadastros" },
  "/auditoria": { title: "Auditoria do Sistema", section: "Governança" },
};

const healthFetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("offline");
  return res.json() as Promise<{ status: string; db: string }>;
};

export function Topbar({ onOpenMenu }: { onOpenMenu?: () => void }) {
  const pathname = usePathname();
  const meta = ROUTE_META[pathname] || { title: "Painel", section: "Sistema" };
  const { data: health, error: healthError } = useSWR("/api/proxy/health", healthFetcher, {
    refreshInterval: 30000,
    revalidateOnFocus: false,
  });

  const isOnline = !healthError && health?.status === "ok" && health?.db === "connected";

  return (
    <header className="no-print sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {onOpenMenu && (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Abrir menu"
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2 text-xs text-slate-500 truncate">
            <span className="hidden sm:inline font-medium text-slate-400">{meta.section}</span>
            <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-slate-300" />
            <span className="font-semibold text-slate-800 text-sm truncate">{meta.title}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            title={isOnline ? "API e Banco SQL Server conectados" : "Falha na comunicação com API ou Banco"}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
              isOnline
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                : "bg-rose-50 text-rose-700 border border-rose-200/80"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isOnline ? "bg-emerald-500" : "bg-rose-500 animate-pulse"}`} />
            <span>{isOnline ? "Sistema Online" : "API Offline"}</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0f2d52]" />
            <span>Ambiente Corporativo</span>
          </div>
          {pathname !== "/vistorias" && (
            <Link
              href="/vistorias"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f2d52] hover:bg-[#0a1f3a] text-white text-xs font-medium transition-colors shadow-xs"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-orange-400" />
              <span className="hidden sm:inline">Validar Vistorias</span>
              <span className="sm:hidden">Vistorias</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
