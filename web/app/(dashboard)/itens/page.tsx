"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { CrudPage } from "@/components/crud-page";

export default function ItensPage() {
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
    </div>
  );
}
