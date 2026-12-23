"use client";

<<<<<<< HEAD
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from "recharts";
=======
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

const COLORS: Record<string, string> = {
  CONCLUIDA: "#0284c7",
  VALIDADA: "#059669",
  REPROVADA: "#e11d48",
  RECUSADA: "#ea580c",
};

export function VistoriasChart({ data }: { data: Array<{ status: string; total: number }> }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
<<<<<<< HEAD
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="status" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ fill: "#f8fafc" }}
            contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
          />
          <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={56}>
=======
        <BarChart data={data}>
          <XAxis dataKey="status" fontSize={12} />
          <YAxis allowDecimals={false} fontSize={12} />
          <Tooltip />
          <Bar dataKey="total" radius={[4, 4, 0, 0]}>
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
            {data.map((entry) => (
              <Cell key={entry.status} fill={COLORS[entry.status] || "#64748b"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
