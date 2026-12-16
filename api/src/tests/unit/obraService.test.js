jest.mock("../../config/prisma", () => ({
  tipoObra: { findMany: jest.fn() },
  obra: { findMany: jest.fn(), findUnique: jest.fn() },
}));

const prisma = require("../../config/prisma");
const ObraService = require("../../services/ObraService");

describe("ObraService — Pré-carregamento e Deduplicação por Tipos de Obra", () => {
  it("deduplica checklists, qualificações e termos quando múltiplos tipos compartilham itens", async () => {
    prisma.tipoObra.findMany.mockResolvedValue([
      {
        id: 1,
        nome: "Civil",
        modelos: [
          { modelo_checklist_id: 10, nome_etapa_padrao: "Segurança Geral", ordem: 1 },
          { modelo_checklist_id: 11, nome_etapa_padrao: "Fundação", ordem: 2 },
        ],
        qualificacoes: [{ qualificacao_id: 1 }, { qualificacao_id: 2 }],
        termos: [{ termo_id: 5 }],
      },
      {
        id: 2,
        nome: "Elétrica",
        modelos: [
          { modelo_checklist_id: 10, nome_etapa_padrao: "Segurança Geral", ordem: 1 }, // duplicado
          { modelo_checklist_id: 12, nome_etapa_padrao: "Painel Elétrico", ordem: 2 },
        ],
        qualificacoes: [{ qualificacao_id: 2 }, { qualificacao_id: 3 }],
        termos: [{ termo_id: 5 }, { termo_id: 6 }],
      },
    ]);

    const defaults = await ObraService.buildDefaultsFromTiposObra([1, 2]);

    expect(defaults.etapas).toHaveLength(3);
    expect(defaults.etapas.map((e) => e.modelo_checklist_id)).toEqual([10, 11, 12]);
    expect(defaults.etapas.map((e) => e.ordem)).toEqual([1, 2, 3]);
    expect(defaults.qualificacoesIds).toEqual([1, 2, 3]);
    expect(defaults.termosIds).toEqual([5, 6]);
  });
});
