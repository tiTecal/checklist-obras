"use client";

import { CrudPage } from "@/components/crud-page";

export default function QualificacoesPage() {
  return (
    <CrudPage
      title="Qualificações e Certificações"
      subtitle="Habilitações exigidas em campo (ex.: NR-35, NR-18, NR-10)."
      endpoint="/qualificacoes"
      fields={[
        { name: "nome", label: "Nome", required: true },
        { name: "descricao", label: "Descrição" },
      ]}
      columns={[
        { key: "id", label: "ID" },
        { key: "nome", label: "Qualificação" },
        { key: "descricao", label: "Descrição" },
      ]}
    />
  );
}
