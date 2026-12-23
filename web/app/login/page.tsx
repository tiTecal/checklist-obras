"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { HardHat, Lock, User } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [identificador, setIdentificador] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identificador, senha }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Falha no login.");
        return;
      }
      toast.success(`Bem-vindo, ${data.user?.nome || "Usuário"}!`);
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#0a1f3a] via-[#0f2d52] to-[#163d6e] p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-[#0f2d52] via-orange-500 to-orange-400" />
        <form onSubmit={handleSubmit} className="p-7 space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-orange-500 text-white shadow-sm">
              <HardHat className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">TECAL Engenharia</h1>
              <p className="text-xs text-slate-500">Checklists de Obras e Contratos</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Usuário ou Chapa</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={identificador}
                  onChange={(e) => setIdentificador(e.target.value)}
                  className="w-full border rounded-lg pl-9 pr-3 py-2 text-sm bg-slate-50/50 focus:bg-white"
                  placeholder="admin"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Senha</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full border rounded-lg pl-9 pr-3 py-2 text-sm bg-slate-50/50 focus:bg-white"
                  placeholder="••••••"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[#0f2d52] text-white rounded-lg text-sm font-semibold hover:bg-[#0a1f3a] disabled:opacity-50 transition-colors shadow-sm"
          >
            {loading ? "Entrando..." : "Entrar no Painel"}
          </button>
        </form>
      </div>
      <p className="mt-6 text-xs text-slate-300/80">TECAL Engenharia • Gestão Técnica e Auditoria de Campo</p>
    </div>
  );
}
