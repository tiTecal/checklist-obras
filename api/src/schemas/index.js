const { z } = require("zod");

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const loginSchema = z.object({
  identificador: z.string().min(1, "Informe usuário ou chapa."),
  senha: z.string().min(1, "Informe a senha."),
  origem: z.enum(["web", "mobile"]).optional().default("web"),
});

const contratoSchema = z.object({
  numero_contrato: z.string().min(1),
  razao_social: z.string().min(1),
  cnpj: z.string().min(11),
  responsavel: z.string().optional().nullable(),
  latitude: z.number(),
  longitude: z.number(),
  raio_metros: z.number().int().positive().optional().default(200),
  ativo: z.boolean().optional().default(true),
});

const tipoObraSchema = z.object({
  nome: z.string().min(1),
  descricao: z.string().optional().nullable(),
  ativo: z.boolean().optional().default(true),
  modelos: z
    .array(
      z.object({
        modelo_checklist_id: z.number().int().positive(),
        nome_etapa_padrao: z.string().min(1),
        ordem: z.number().int().positive().optional().default(1),
      })
    )
    .optional()
    .default([]),
  qualificacoes_ids: z.array(z.number().int().positive()).optional().default([]),
  termos_ids: z.array(z.number().int().positive()).optional().default([]),
});

const obraSchema = z.object({
  codigo: z.string().min(1),
  nome: z.string().min(1),
  filial_id: z.number().int().positive(),
  contrato_id: z.number().int().positive(),
  localizacao: z.string().optional().nullable(),
  tipos_obra_ids: z.array(z.number().int().positive()).optional().default([]),
  etapas: z
    .array(
      z.object({
        tipo_obra_id: z.number().int().positive().optional().nullable(),
        nome: z.string().min(1),
        ordem: z.number().int().positive().optional().default(1),
        modelo_checklist_id: z.number().int().positive(),
      })
    )
    .optional(),
  qualificacoes_ids: z.array(z.number().int().positive()).optional(),
  termos_ids: z.array(z.number().int().positive()).optional(),
  aprovadores_ids: z.array(z.number().int().positive()).optional().default([]),
});

const modeloChecklistSchema = z.object({
  nome: z.string().min(1),
  ativo: z.boolean().optional().default(true),
  itens: z
    .array(
      z.object({
        item_id: z.number().int().positive(),
        ordem: z.number().int().positive().optional().default(1),
        obrigatorio: z.boolean().optional().default(true),
      })
    )
    .optional(),
});

const modeloItensSchema = z.object({
  itens: z.array(
    z.object({
      item_id: z.number().int().positive(),
      ordem: z.number().int().positive().optional().default(1),
      obrigatorio: z.boolean().optional().default(true),
    })
  ),
});

const createVistoriaSchema = z.object({
  uuid: z.string().min(8),
  obra_id: z.number().int().positive(),
  etapa_id: z.number().int().positive(),
  medicao_ref: z.string().optional().nullable(),
  modelo_checklist_id: z.number().int().positive(),
  status: z.enum(["CONCLUIDA", "RECUSADA"]).optional().default("CONCLUIDA"),
  motivo_recusa: z.string().optional().nullable(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  distancia_contrato_metros: z.number().optional().nullable(),
  fora_perimetro: z.boolean().optional(),
  data_vistoria: z.string().datetime().optional(),
  respostas: z
    .array(
      z.object({
        item_id: z.number().int().positive(),
        resposta: z.string(),
        observacao: z.string().optional().nullable(),
      })
    )
    .optional()
    .default([]),
  imagens: z
    .array(
      z.object({
        item_id: z.number().int().positive().optional().nullable(),
        base64: z.string().min(1),
        type: z.string().optional().default("image/webp"),
        descricao: z.string().optional().nullable(),
      })
    )
    .optional()
    .default([]),
});

const updateVistoriaStatusSchema = z
  .object({
    status: z.enum(["VALIDADA", "REPROVADA"]),
    motivo_reprovacao: z.string().optional().nullable(),
  })
  .refine(
    (data) => data.status !== "REPROVADA" || Boolean(data.motivo_reprovacao && data.motivo_reprovacao.trim()),
    {
      message: "Informe o motivo_reprovacao ao reprovar uma vistoria.",
      path: ["motivo_reprovacao"],
    }
  );

const unauthorizedAuditSchema = z.object({
  obra_id: z.number().int().positive().optional().nullable(),
  motivo: z.string().min(1),
  tipo_evento: z
    .enum(["SEM_QUALIFICACAO", "FORA_PERIMETRO", "FAKE_GPS", "OUTRO"])
    .optional()
    .default("OUTRO"),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
});

module.exports = {
  idParamSchema,
  loginSchema,
  contratoSchema,
  tipoObraSchema,
  obraSchema,
  modeloChecklistSchema,
  modeloItensSchema,
  createVistoriaSchema,
  updateVistoriaStatusSchema,
  unauthorizedAuditSchema,
};
