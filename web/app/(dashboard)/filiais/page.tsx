"use client";

import { CrudPage } from "@/components/crud-page";

export default function FiliaisPage() {
  return (
    <CrudPage
      title="Filiais"
      subtitle="Unidades e filiais da empresa."
      endpoint="/filiais"
      fields={[{ name: "nome", label: "Nome da Filial", required: true }]}
      columns={[
        { key: "id", label: "ID" },
        { key: "nome", label: "Nome" },
      ]}
    />
  );
}
