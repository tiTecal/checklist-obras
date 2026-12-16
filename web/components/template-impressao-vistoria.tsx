import { StatusBadge } from "./status-badge";
import type { VistoriaImagem } from "./evidence-gallery";

export interface VistoriaDetalhada {
  id: number;
  uuid: string;
  obra_codigo: string;
  medicao_ref?: string | null;
  status: string;
  motivo_recusa?: string | null;
  motivo_reprovacao?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  distancia_contrato_metros?: number | null;
  fora_perimetro?: boolean;
  data_vistoria: string;
  obra?: {
    nome: string;
    codigo: string;
    localizacao?: string | null;
    contrato?: { numero_contrato: string; razao_social: string };
  };
  etapa?: { nome: string };
  modelo?: { nome: string; versao: number };
  usuario?: { nome: string; chapa?: string | null };
  revisor?: { nome: string } | null;
  respostas?: Array<{
    id: number;
    resposta: string;
    observacao?: string | null;
    item?: { titulo: string; categoria?: { nome: string } };
  }>;
  imagens?: VistoriaImagem[];
}

export function TemplateImpressaoVistoria({ vistoria }: { vistoria: VistoriaDetalhada }) {
  return (
    <div className="bg-white p-6 rounded-lg border border-slate-200 space-y-6">
      <div className="flex items-start justify-between border-b pb-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-orange-600 font-semibold">TECAL Engenharia</p>
          <h2 className="text-xl font-bold text-slate-900">Relatório Oficial de Vistoria de Obra</h2>
          <p className="text-xs text-slate-500">UUID: {vistoria.uuid}</p>
        </div>
        <div className="text-right space-y-1">
          <StatusBadge status={vistoria.status} />
          <p className="text-xs text-slate-500">
            {new Date(vistoria.data_vistoria).toLocaleString("pt-BR")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-md border">
        <div>
          <span className="text-slate-500 block text-xs">Obra</span>
          <strong className="text-slate-900">{vistoria.obra?.codigo} — {vistoria.obra?.nome}</strong>
        </div>
        <div>
          <span className="text-slate-500 block text-xs">Contrato</span>
          <strong className="text-slate-900">
            {vistoria.obra?.contrato?.numero_contrato} ({vistoria.obra?.contrato?.razao_social})
          </strong>
        </div>
        <div>
          <span className="text-slate-500 block text-xs">Etapa / Frente</span>
          <strong className="text-slate-900">{vistoria.etapa?.nome || "-"}</strong>
        </div>
        <div>
          <span className="text-slate-500 block text-xs">Medição / Referência</span>
          <strong className="text-slate-900">{vistoria.medicao_ref || "-"}</strong>
        </div>
        <div>
          <span className="text-slate-500 block text-xs">Responsável em Campo</span>
          <strong className="text-slate-900">
            {vistoria.usuario?.nome} {vistoria.usuario?.chapa ? `(Chapa ${vistoria.usuario.chapa})` : ""}
          </strong>
        </div>
        <div>
          <span className="text-slate-500 block text-xs">Localização / Perímetro do Contrato</span>
          <strong className={vistoria.fora_perimetro ? "text-rose-600" : "text-emerald-700"}>
            {vistoria.distancia_contrato_metros != null
              ? `${vistoria.distancia_contrato_metros} m (${vistoria.fora_perimetro ? "FORA DO PERÍMETRO" : "Dentro do perímetro"})`
              : "Sem coordenadas"}
          </strong>
        </div>
      </div>

      {vistoria.motivo_recusa && (
        <div className="p-3 bg-orange-50 border border-orange-200 rounded text-sm text-orange-900">
          <strong>Motivo da Recusa em Campo:</strong> {vistoria.motivo_recusa}
        </div>
      )}

      {vistoria.motivo_reprovacao && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded text-sm text-rose-900">
          <strong>Motivo da Reprovação ({vistoria.revisor?.nome || "Gestor"}):</strong> {vistoria.motivo_reprovacao}
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-slate-800 mb-2">Itens Verificados</h3>
        <table className="w-full text-sm border-collapse border border-slate-200">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-slate-200 p-2 text-left">Categoria</th>
              <th className="border border-slate-200 p-2 text-left">Item</th>
              <th className="border border-slate-200 p-2 text-left">Resposta</th>
              <th className="border border-slate-200 p-2 text-left">Observação</th>
            </tr>
          </thead>
          <tbody>
            {(vistoria.respostas || []).map((r) => (
              <tr key={r.id}>
                <td className="border border-slate-200 p-2 text-slate-600">{r.item?.categoria?.nome || "-"}</td>
                <td className="border border-slate-200 p-2 font-medium">{r.item?.titulo || "-"}</td>
                <td className="border border-slate-200 p-2">{r.resposta}</td>
                <td className="border border-slate-200 p-2 text-slate-600">{r.observacao || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
