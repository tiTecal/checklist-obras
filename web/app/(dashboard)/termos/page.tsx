"use client";

import { CrudPage } from "@/components/crud-page";

export default function TermosPage() {
  return (
    <CrudPage
      title="Termos de Segurança / DDS"
      subtitle="Termos obrigatórios exibidos ao colaborador antes do início do checklist."
      endpoint="/termos"
      fields={[
        { name: "titulo", label: "Título", required: true },
        { name: "conteudo", label: "Conteúdo do Termo", type: "textarea", required: true },
      ]}
      columns={[
        { key: "id", label: "ID" },
        { key: "titulo", label: "Título" },
      ]}
    />
  );
}
