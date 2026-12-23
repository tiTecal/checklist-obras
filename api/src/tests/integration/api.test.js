const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../../config/prisma", () => ({
  obra: { findMany: jest.fn() },
  modeloChecklist: { findMany: jest.fn() },
}));

const prisma = require("../../config/prisma");
const env = require("../../config/env");
const app = require("../../app");

describe("Integração API — Segurança, RLS de Contrato e X-Source: mobile", () => {
  it("GET /api/app/version é pública e retorna versão do app", async () => {
    const res = await request(app).get("/api/app/version");
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("versionCode");
    expect(res.body).toHaveProperty("apkUrl");
  });

  it("bloqueia rotas protegidas sem token JWT (401)", async () => {
    const res = await request(app).get("/api/obras");
    expect(res.status).toBe(401);
  });

  it("valida payload com Zod e retorna 400 em POST /api/auth/login inválido", async () => {
    const res = await request(app).post("/api/auth/login").send({ identificador: "" });
    expect(res.status).toBe(400);
  });

  it("aplica RLS por contrato_id e filtro CONFIRMADO quando X-Source: mobile", async () => {
    prisma.obra.findMany.mockResolvedValue([]);
    const token = jwt.sign(
      { id: 2, nome: "Apontador", tipo_vinculo: "CONTRATO", contrato_id: 42, admin: false, aprovador: false },
      env.jwtSecret
    );

    const res = await request(app)
      .get("/api/obras")
      .set("Authorization", `Bearer ${token}`)
      .set("X-Source", "mobile");

    expect(res.status).toBe(200);
    expect(prisma.obra.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: "CONFIRMADO", ativo: true, contrato_id: 42 },
      })
    );
  });

  it("bloqueia atualização de status de vistoria para usuário sem perfil aprovador/admin (403)", async () => {
    const token = jwt.sign(
      { id: 3, nome: "Colaborador", tipo_vinculo: "CONTRATO", contrato_id: 42, admin: false, aprovador: false },
      env.jwtSecret
    );

    const res = await request(app)
      .post("/api/vistorias/1/status")
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "VALIDADA" });

    expect(res.status).toBe(403);
  });
<<<<<<< HEAD

  it("bloqueia criação de contrato por usuário não administrador (403)", async () => {
    const token = jwt.sign(
      { id: 3, nome: "Colaborador", tipo_vinculo: "CONTRATO", contrato_id: 42, admin: false, aprovador: false },
      env.jwtSecret
    );

    const res = await request(app)
      .post("/api/contratos")
      .set("Authorization", `Bearer ${token}`)
      .send({
        numero_contrato: "CT-999",
        razao_social: "Teste",
        cnpj: "12345678000199",
        latitude: -23.5,
        longitude: -46.6,
      });

    expect(res.status).toBe(403);
  });

  it("valida schema Zod ao criar filial sem nome (400)", async () => {
    const token = jwt.sign(
      { id: 1, nome: "Admin", tipo_vinculo: "INTERNO", admin: true, aprovador: true },
      env.jwtSecret
    );

    const res = await request(app)
      .post("/api/filiais")
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "" });

    expect(res.status).toBe(400);
  });
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
});
