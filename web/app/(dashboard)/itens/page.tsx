"use client";

<<<<<<< HEAD
import { useState } from "react";
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { CrudPage } from "@/components/crud-page";

export default function ItensPage() {
<<<<<<< HEAD
  const [tab, setTab] = useState<"itens" | "categorias">("itens");
  const { data: categorias = [], mutate: mutateCategorias } = useSWR<Array<{ id: number; nome: string }>>(
    "/categorias",
    fetcher
  );

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => {
            setTab("itens");
            mutateCategorias();
          }}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            tab === "itens" ? "bg-[#0f2d52] text-white" : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Itens de Checklist
        </button>
        <button
          type="button"
          onClick={() => setTab("categorias")}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            tab === "categorias" ? "bg-[#0f2d52] text-white" : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Categorias ({categorias.length})
        </button>
      </div>

      {tab === "itens" ? (
        <CrudPage
          title="Itens de Checklist"
          subtitle="Perguntas e verificações reutilizáveis nos modelos de checklist."
          endpoint="/itens"
          fields={[
            { name: "titulo", label: "Pergunta / Item", required: true },
            {
              name: "categoria_id",
              label: "Categoria",
              type: "select",
              required: true,
              options: categorias.map((c) => ({ value: c.id, label: c.nome })),
            },
            {
              name: "tipo_resposta",
              label: "Tipo de Resposta",
              type: "select",
              required: true,
              options: [
                { value: "CONFORME_NAO_CONFORME", label: "Conforme / Não Conforme" },
                { value: "TEXTO", label: "Texto Livre" },
                { value: "NUMERO", label: "Numérico" },
                { value: "OPCOES", label: "Opções Customizadas" },
              ],
            },
            {
              name: "opcoes_customizadas",
              label: "Opções Customizadas (JSON array, opcional)",
            },
            { name: "precisa_imagem", label: "Exige Foto Obrigatória?", type: "checkbox" },
          ]}
          columns={[
            { key: "titulo", label: "Item" },
            { key: "tipo_resposta", label: "Tipo" },
            {
              key: "categoria",
              label: "Categoria",
              render: (r) => (r.categoria as { nome?: string })?.nome || "-",
            },
            {
              key: "precisa_imagem",
              label: "Foto Obrigatória",
              render: (r) => (r.precisa_imagem ? "Sim" : "Não"),
            },
          ]}
        />
      ) : (
        <CrudPage
          title="Categorias de Checklist"
          subtitle="Agrupadores temáticos para os itens de verificação."
          endpoint="/categorias"
          fields={[{ name: "nome", label: "Nome da Categoria", required: true }]}
          columns={[
            { key: "id", label: "ID" },
            { key: "nome", label: "Nome" },
          ]}
        />
      )}
=======
  const { data: categorias = [] } = useSWR<Array<{ id: number; nome: string }>>("/categorias", fetcher);

  return (
    <div className="space-y-8">
      <CrudPage
        title="Itens de Checklist"
        subtitle="Perguntas e verificações reutilizáveis nos modelos de checklist."
        endpoint="/itens"
        fields={[
          { name: "titulo", label: "Pergunta / Item", required: true },
          {
            name: "categoria_id",
            label: "Categoria",
            type: "select",
            required: true,
            options: categorias.map((c) => ({ value: c.id, label: c.nome })),
          },
          {
            name: "tipo_resposta",
            label: "Tipo de Resposta",
            type: "select",
            required: true,
            options: [
              { value: "CONFORME_NAO_CONFORME", label: "Conforme / Não Conforme" },
              { value: "TEXTO", label: "Texto Livre" },
              { value: "NUMERO", label: "Numérico" },
              { value: "OPCOES", label: "Opções Customizadas" },
            ],
          },
          { name: "precisa_imagem", label: "Exige Foto Obrigatória?", type: "checkbox" },
        ]}
        columns={[
          { key: "titulo", label: "Item" },
          { key: "tipo_resposta", label: "Tipo" },
          {
            key: "categoria",
            label: "Categoria",
            render: (r) => ((r.categoria as { nome?: string })?.nome || "-"),
          },
          {
            key: "precisa_imagem",
            label: "Foto Obrigatória",
            render: (r) => (r.precisa_imagem ? "Sim" : "Não"),
          },
        ]}
      />
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    </div>
  );
}
