jest.mock("../../config/prisma", () => {
  const mockTx = {
    vistoria: { create: jest.fn() },
    logAuditoria: { create: jest.fn() },
  };
  return {
    vistoria: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    obra: { findUnique: jest.fn() },
    logAuditoria: { create: jest.fn() },
    $transaction: jest.fn((cb) => cb(mockTx)),
    __mockTx: mockTx,
  };
});

jest.mock("../../services/EmailService", () => ({
  sendRefusedAlert: jest.fn(),
  sendUnauthorizedAlert: jest.fn(),
}));

const prisma = require("../../config/prisma");
const VistoriaService = require("../../services/VistoriaService");

describe("VistoriaService — Idempotência, Status Padrão e Reprovação", () => {
  it("retorna idempotency: true se uuid já existir no banco", async () => {
    prisma.vistoria.findUnique.mockResolvedValue({ id: 99, uuid: "uuid-123", status: "CONCLUIDA" });

    const result = await VistoriaService.create({ uuid: "uuid-123", obra_id: 1, etapa_id: 1, modelo_checklist_id: 1 }, { id: 10 });

    expect(result.idempotency).toBe(true);
    expect(result.vistoria.id).toBe(99);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it("cria vistoria com status padrão CONCLUIDA e calcula perímetro do contrato", async () => {
    prisma.vistoria.findUnique.mockResolvedValue(null);
    prisma.obra.findUnique.mockResolvedValue({
      id: 1,
      codigo: "OBR-01",
      contrato: { latitude: -23.55052, longitude: -46.633308, raio_metros: 200 },
    });
    prisma.__mockTx.vistoria.create.mockResolvedValue({
      id: 101,
      uuid: "uuid-novo",
      status: "CONCLUIDA",
      fora_perimetro: false,
    });

    const result = await VistoriaService.create(
      {
        uuid: "uuid-novo",
        obra_id: 1,
        etapa_id: 2,
        modelo_checklist_id: 3,
        latitude: -23.55052,
        longitude: -46.633308,
      },
      { id: 10 }
    );

    expect(result.idempotency).toBe(false);
    expect(prisma.__mockTx.vistoria.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: "CONCLUIDA",
          obra_codigo: "OBR-01",
          distancia_contrato_metros: 0,
          fora_perimetro: false,
        }),
      })
    );
  });

  it("exige motivo_reprovacao ao reprovar uma vistoria", async () => {
    await expect(
      VistoriaService.updateStatus(1, { status: "REPROVADA", motivo_reprovacao: "  " }, { id: 5 })
    ).rejects.toThrow("motivo_reprovacao");
  });
});
