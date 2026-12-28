"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import useSWR from "swr";
import {
  LayoutDashboard,
  ClipboardCheck,
  HardHat,
  Layers,
  ListChecks,
  FileText,
  Building2,
  Users,
  Award,
  ShieldAlert,
  Mail,
  History,
  LogOut,
  CheckSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface MeResponse {
  user?: {
    nome?: string;
    usuario?: string;
    admin?: boolean;
    aprovador?: boolean;
    sesmt?: boolean;
  };
}

const meFetcher = async (url: string): Promise<MeResponse> => {
  const res = await fetch(url);
  if (!res.ok) return {};
  return res.json();
};

const NAV_GROUPS = [
  {
    label: "Visão Geral",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard, requiresAdmin: false, requiresAprovador: false },
      { href: "/vistorias", label: "Validação e Relatórios", icon: ClipboardCheck, requiresAdmin: false, requiresAprovador: false },
    ],
  },
  {
    label: "Engenharia",
    items: [
      { href: "/obras", label: "Obras e Etapas", icon: HardHat, requiresAdmin: true, requiresAprovador: false },
      { href: "/tipos-obra", label: "Tipos de Obra", icon: Layers, requiresAdmin: true, requiresAprovador: false },
      { href: "/modelos", label: "Modelos de Checklist", icon: ListChecks, requiresAdmin: true, requiresAprovador: false },
      { href: "/itens", label: "Itens e Categorias", icon: CheckSquare, requiresAdmin: true, requiresAprovador: false },
    ],
  },
  {
    label: "Cadastros",
    items: [
      { href: "/contratos", label: "Contratos", icon: FileText, requiresAdmin: true, requiresAprovador: false },
      { href: "/filiais", label: "Filiais", icon: Building2, requiresAdmin: true, requiresAprovador: false },
      { href: "/usuarios", label: "Usuários", icon: Users, requiresAdmin: true, requiresAprovador: false },
      { href: "/qualificacoes", label: "Qualificações", icon: Award, requiresAdmin: true, requiresAprovador: false },
      { href: "/termos", label: "Termos / DDS", icon: ShieldAlert, requiresAdmin: true, requiresAprovador: false },
      { href: "/emails-notificacao", label: "E-mails Notificação", icon: Mail, requiresAdmin: true, requiresAprovador: false },
    ],
  },
  {
    label: "Governança",
    items: [
      { href: "/auditoria", label: "Auditoria", icon: History, requiresAdmin: false, requiresAprovador: true },
    ],
  },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ mobileOpen: externalMobileOpen, onClose }: SidebarProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me } = useSWR<MeResponse>("/api/auth/me", meFetcher);
  const user = me?.user;

  const [collapsed, setCollapsed] = useState(false);
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const isControlled = externalMobileOpen !== undefined;
  const mobileOpen = isControlled ? externalMobileOpen : internalMobileOpen;

  const closeMobile = () => {
    if (isControlled) onClose?.();
    else setInternalMobileOpen(false);
  };

  useEffect(() => {
    const saved = window.localStorage.getItem("tecal_sidebar_collapsed");
    if (saved === "true") setCollapsed(true);
  }, []);

  useEffect(() => {
    closeMobile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  function toggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem("tecal_sidebar_collapsed", String(next));
      return next;
    });
  }

  const displayName = user?.nome || user?.usuario || "";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Sessão encerrada.");
    router.push("/login");
    router.refresh();
  }

  const navContent = (isCompact: boolean) => (
    <>
      <div
        className={`relative border-b border-slate-200 flex items-center ${
          isCompact ? "justify-center px-2 py-4" : "px-3 py-3"
        }`}
      >
        {!isCompact && (
          <div className="w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-tecal-engenharia.webp"
              alt="TECAL Engenharia — Obras & Contratos"
              className="w-full h-20 object-contain"
            />
          </div>
        )}

        <button
          type="button"
          onClick={toggleCollapse}
          title={isCompact ? "Expandir menu" : "Recolher menu"}
          className={`hidden lg:inline-flex p-1.5 rounded-lg transition-colors text-slate-500 hover:bg-[#0f2d52]/10 hover:text-[#0f2d52] ${
            isCompact ? "" : "absolute top-2 right-2"
          }`}
        >
          {isCompact ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={closeMobile}
          title="Fechar menu"
          className="lg:hidden absolute top-2 right-2 inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-[#0f2d52]/10 hover:text-[#0f2d52]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-4">
        {NAV_GROUPS.map((group, groupIdx) => {
          const visibleItems = group.items.filter((item) => {
            if (!user) return true;
            if (item.requiresAdmin && !user.admin) return false;
            if (item.requiresAprovador && !user.aprovador && !user.admin) return false;
            return true;
          });
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.label} className={groupIdx > 0 ? "pt-3 border-t border-slate-200/80" : ""}>
              {!isCompact && (
                <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#0f2d52]/60">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={isCompact ? item.label : undefined}
                      className={`group relative flex items-center ${isCompact ? "justify-center px-2" : "gap-2.5 px-3"} py-2 rounded-lg text-sm transition-all ${
                        active
                          ? "bg-[#0f2d52]/10 text-[#0f2d52] font-semibold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-[#0f2d52]"
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-orange-500" />
                      )}
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          active ? "text-orange-500" : "text-slate-400 group-hover:text-[#0f2d52]"
                        }`}
                      />
                      {!isCompact && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-2.5 border-t border-slate-200 space-y-2 bg-slate-50/70">
        {user && (
          <div
            title={isCompact ? `${displayName}` : undefined}
            className={`flex items-center ${isCompact ? "justify-center p-1.5" : "gap-2.5 px-2.5 py-2"} rounded-xl bg-white border border-slate-200 shadow-xs`}
          >
            <div className="w-8 h-8 rounded-lg bg-[#0f2d52] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {initials || "U"}
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 truncate">{displayName}</div>
                <div className="text-[10px] text-slate-500">
                  {user.admin ? "Administrador" : user.aprovador ? "Gestor / Aprovador" : "Operação"}
                </div>
              </div>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          title={isCompact ? "Sair" : undefined}
          className={`w-full flex items-center ${isCompact ? "justify-center px-2" : "gap-2.5 px-3"} py-2 rounded-lg text-sm text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCompact && <span>Sair</span>}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Botão flutuante apenas se Sidebar não for controlado pelo DashboardShell */}
      {!isControlled && (
        <button
          type="button"
          onClick={() => setInternalMobileOpen(true)}
          className="no-print lg:hidden fixed top-3.5 left-3.5 z-40 p-2 rounded-lg bg-[#0f2d52] text-white shadow-md"
          aria-label="Abrir menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* Backdrop mobile */}
      {mobileOpen && (
        <div
          className="no-print lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px]"
          onClick={closeMobile}
        />
      )}

      {/* Drawer mobile */}
      <aside
        className={`no-print lg:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white text-slate-800 border-r border-slate-200 flex flex-col shadow-2xl transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="absolute inset-y-0 right-0 w-1 bg-gradient-to-b from-[#0f2d52] via-[#1d4e89] to-orange-500" />
        {navContent(false)}
      </aside>

      {/* Sidebar desktop retrátil */}
      <aside
        className={`no-print hidden lg:flex relative shrink-0 bg-white text-slate-800 flex-col min-h-screen border-r border-slate-200 shadow-[4px_0_20px_-6px_rgba(15,45,82,0.14)] transition-[width] duration-200 ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="absolute inset-y-0 right-0 w-1 bg-gradient-to-b from-[#0f2d52] via-[#1d4e89] to-orange-500" />
        {navContent(collapsed)}
      </aside>
    </>
  );
}
