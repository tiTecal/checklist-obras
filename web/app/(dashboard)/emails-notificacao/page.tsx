"use client";

import { CrudPage } from "@/components/crud-page";

export default function EmailsNotificacaoPage() {
  return (
    <CrudPage
      title="E-mails de Notificação"
      subtitle="Destinatários que recebem alertas automáticos de recusa e desvios de segurança."
      endpoint="/emails-notificacao"
      fields={[
        { name: "nome", label: "Nome", required: true },
        { name: "email", label: "E-mail", required: true },
      ]}
      columns={[
        { key: "nome", label: "Nome" },
        { key: "email", label: "E-mail" },
      ]}
    />
  );
}
