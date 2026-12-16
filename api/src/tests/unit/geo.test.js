const { calcularDistanciaMetros, validarPerimetroContrato } = require("../../utils/geo");

describe("Utils — Geo / Geofencing do Contrato", () => {
  it("retorna 0 metros para coordenadas idênticas", () => {
    const dist = calcularDistanciaMetros(-23.55052, -46.633308, -23.55052, -46.633308);
    expect(dist).toBe(0);
  });

  it("identifica colaborador dentro do raio permitido do contrato", () => {
    const contrato = { latitude: -23.55052, longitude: -46.633308, raio_metros: 200 };
    // ~55 metros ao norte
    const result = validarPerimetroContrato(-23.55002, -46.633308, contrato);
    expect(result.distanciaMetros).toBeLessThan(200);
    expect(result.foraPerimetro).toBe(false);
  });

  it("identifica colaborador fora do raio permitido do contrato", () => {
    const contrato = { latitude: -23.55052, longitude: -46.633308, raio_metros: 200 };
    // ~1.1 km ao norte
    const result = validarPerimetroContrato(-23.54052, -46.633308, contrato);
    expect(result.distanciaMetros).toBeGreaterThan(200);
    expect(result.foraPerimetro).toBe(true);
  });
});
