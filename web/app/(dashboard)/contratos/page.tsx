"use client";

import { CrudPage } from "@/components/crud-page";

export default function ContratosPage() {
  return (
    <CrudPage
      title="Contratos"
      subtitle="Cadastro de contratos, responsáveis e cerca eletrônica (geofencing) para validação em campo."
      endpoint="/contratos"
      fields={[
        { name: "numero_contrato", label: "Número do Contrato", required: true },
        { name: "razao_social", label: "Razão Social", required: true },
        { name: "cnpj", label: "CNPJ", required: true },
        { name: "responsavel", label: "Responsável" },
        { name: "latitude", label: "Latitude", type: "number", required: true },
        { name: "longitude", label: "Longitude", type: "number", required: true },
        { name: "raio_metros", label: "Raio Permitido (metros)", type: "number", required: true },
      ]}
      columns={[
        { key: "numero_contrato", label: "Contrato" },
        { key: "razao_social", label: "Razão Social" },
        { key: "cnpj", label: "CNPJ" },
        { key: "raio_metros", label: "Raio (m)" },
        {
          key: "coords",
          label: "Coordenadas",
          render: (r) => `${r.latitude}, ${r.longitude}`,
        },
      ]}
    />
  );
}
