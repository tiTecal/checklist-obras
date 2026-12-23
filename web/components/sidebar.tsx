"use client";

<<<<<<< HEAD
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import useSWR from "swr";
=======
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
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
<<<<<<< HEAD
  KeyRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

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
=======
} from "lucide-react";
import { toast } from "sonner";
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

const NAV_GROUPS = [
  {
    label: "Visão Geral",
    items: [
<<<<<<< HEAD
      { href: "/", label: "Dashboard", icon: LayoutDashboard, requiresAdmin: false, requiresAprovador: false },
      { href: "/vistorias", label: "Validação e Relatórios", icon: ClipboardCheck, requiresAdmin: false, requiresAprovador: false },
=======
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/vistorias", label: "Validação e Relatórios", icon: ClipboardCheck },
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    ],
  },
  {
    label: "Engenharia",
    items: [
<<<<<<< HEAD
      { href: "/obras", label: "Obras e Etapas", icon: HardHat, requiresAdmin: true, requiresAprovador: false },
      { href: "/tipos-obra", label: "Tipos de Obra", icon: Layers, requiresAdmin: true, requiresAprovador: false },
      { href: "/modelos", label: "Modelos de Checklist", icon: ListChecks, requiresAdmin: true, requiresAprovador: false },
      { href: "/itens", label: "Itens e Categorias", icon: CheckSquare, requiresAdmin: true, requiresAprovador: false },
=======
      { href: "/obras", label: "Obras e Etapas", icon: HardHat },
      { href: "/tipos-obra", label: "Tipos de Obra", icon: Layers },
      { href: "/modelos", label: "Modelos de Checklist", icon: ListChecks },
      { href: "/itens", label: "Itens de Checklist", icon: CheckSquare },
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    ],
  },
  {
    label: "Cadastros",
    items: [
<<<<<<< HEAD
      { href: "/contratos", label: "Contratos", icon: FileText, requiresAdmin: true, requiresAprovador: false },
      { href: "/filiais", label: "Filiais", icon: Building2, requiresAdmin: true, requiresAprovador: false },
      { href: "/usuarios", label: "Usuários", icon: Users, requiresAdmin: true, requiresAprovador: false },
      { href: "/qualificacoes", label: "Qualificações", icon: Award, requiresAdmin: true, requiresAprovador: false },
      { href: "/termos", label: "Termos / DDS", icon: ShieldAlert, requiresAdmin: true, requiresAprovador: false },
      { href: "/emails-notificacao", label: "E-mails Notificação", icon: Mail, requiresAdmin: true, requiresAprovador: false },
=======
      { href: "/contratos", label: "Contratos", icon: FileText },
      { href: "/filiais", label: "Filiais", icon: Building2 },
      { href: "/usuarios", label: "Usuários", icon: Users },
      { href: "/qualificacoes", label: "Qualificações", icon: Award },
      { href: "/termos", label: "Termos / DDS", icon: ShieldAlert },
      { href: "/emails-notificacao", label: "E-mails Notificação", icon: Mail },
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    ],
  },
  {
    label: "Governança",
<<<<<<< HEAD
    items: [
      { href: "/auditoria", label: "Auditoria", icon: History, requiresAdmin: false, requiresAprovador: true },
    ],
  },
];

export function Sidebar({ mobileOpen = false, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me } = useSWR<MeResponse>("/api/auth/me", meFetcher);
  const user = me?.user;

  const [pwdOpen, setPwdOpen] = useState(false);
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  const displayName = user?.nome || user?.usuario || "";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");
=======
    items: [{ href: "/auditoria", label: "Auditoria", icon: History }],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Sessão encerrada.");
    router.push("/login");
    router.refresh();
  }

<<<<<<< HEAD
  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (novaSenha.length < 6) {
      toast.error("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (novaSenha !== confirmarSenha) {
      toast.error("A confirmação da nova senha não confere.");
      return;
    }
    try {
      setSavingPwd(true);
      await apiFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ senha_atual: senhaAtual, nova_senha: novaSenha }),
      });
      toast.success("Senha alterada com sucesso.");
      setPwdOpen(false);
      setSenhaAtual("");
      setNovaSenha("");
      setConfirmarSenha("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao alterar senha.");
    } finally {
      setSavingPwd(false);
    }
  }

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onClose}
          className="no-print fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 w-64 shrink-0 bg-gradient-to-b from-[#0f2d52] via-[#0c2544] to-[#08192e] text-slate-100 flex flex-col min-h-screen border-r border-slate-800/80 shadow-xl transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-orange-500/15 border border-orange-400/30 text-orange-400 shrink-0">
              <HardHat className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-orange-400 font-bold">TECAL</div>
              <div className="text-base font-bold tracking-tight text-white leading-tight">Engenharia & Obras</div>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar menu"
              className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {NAV_GROUPS.map((group, groupIdx) => {
          const visibleItems = group.items.filter((item) => {
            if (!user) return true;
            if (item.requiresAdmin && !user.admin) return false;
            if (item.requiresAprovador && !user.aprovador && !user.admin) return false;
            return true;
          });
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.label} className={groupIdx > 0 ? "pt-3 border-t border-white/5" : ""}>
              <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400/90">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`group relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                        active
                          ? "bg-white/12 text-white font-medium shadow-xs"
                          : "text-slate-300 hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-orange-500" />
                      )}
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          active ? "text-orange-400" : "text-slate-400 group-hover:text-slate-200"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2 bg-black/10">
        {user && (
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/6 border border-white/10">
            <div className="w-8 h-8 rounded-lg bg-orange-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {initials || "U"}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">{displayName}</div>
              <div className="text-[10px] text-slate-400">
                {user.admin ? "Administrador" : user.aprovador ? "Gestor / Aprovador" : "Operação"}
              </div>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setPwdOpen(true)}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
        >
          <KeyRound className="w-4 h-4" />
          <span>Alterar Senha</span>
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors"
=======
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
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
        >
          <LogOut className="w-4 h-4" />
          <span>Sair</span>
        </button>
      </div>
    </aside>
<<<<<<< HEAD

    {pwdOpen && (
      <div className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#0f2d52]" />
              <h3 className="text-sm font-semibold text-slate-900">Alterar Minha Senha</h3>
            </div>
            <button
              type="button"
              onClick={() => setPwdOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleChangePassword} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Senha Atual</label>
              <input
                type="password"
                required
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nova Senha (mín. 6 caracteres)</label>
              <input
                type="password"
                required
                minLength={6}
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Confirmar Nova Senha</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPwdOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingPwd}
                className="px-4 py-2 rounded-lg bg-[#0f2d52] hover:bg-[#0a1f3a] text-white text-xs font-medium disabled:opacity-60"
              >
                {savingPwd ? "Salvando..." : "Salvar Nova Senha"}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
    </>
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
  );
}
