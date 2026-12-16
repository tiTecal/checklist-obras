"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
} from "lucide-react";
import { toast } from "sonner";

const NAV_GROUPS = [
  {
    label: "Visão Geral",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/vistorias", label: "Validação e Relatórios", icon: ClipboardCheck },
    ],
  },
  {
    label: "Engenharia",
    items: [
      { href: "/obras", label: "Obras e Etapas", icon: HardHat },
      { href: "/tipos-obra", label: "Tipos de Obra", icon: Layers },
      { href: "/modelos", label: "Modelos de Checklist", icon: ListChecks },
      { href: "/itens", label: "Itens de Checklist", icon: CheckSquare },
    ],
  },
  {
    label: "Cadastros",
    items: [
      { href: "/contratos", label: "Contratos", icon: FileText },
      { href: "/filiais", label: "Filiais", icon: Building2 },
      { href: "/usuarios", label: "Usuários", icon: Users },
      { href: "/qualificacoes", label: "Qualificações", icon: Award },
      { href: "/termos", label: "Termos / DDS", icon: ShieldAlert },
      { href: "/emails-notificacao", label: "E-mails Notificação", icon: Mail },
    ],
  },
  {
    label: "Governança",
    items: [{ href: "/auditoria", label: "Auditoria", icon: History }],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Sessão encerrada.");
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="no-print w-64 shrink-0 bg-[#0f2d52] text-slate-100 flex flex-col min-h-screen border-r border-slate-800">
      <div className="p-5 border-b border-slate-700/60">
        <div className="text-xs uppercase tracking-widest text-orange-400 font-semibold">TECAL</div>
        <div className="text-lg font-bold tracking-tight">Engenharia & Obras</div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                      active
                        ? "bg-orange-500 text-white font-medium"
                        : "text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-700/60">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
