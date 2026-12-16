const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/**
 * Calcula a distância em metros entre duas coordenadas geográficas usando a fórmula de Haversine.
 */
function calcularDistanciaMetros(lat1, lon1, lat2, lon2) {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c * 100) / 100;
}

/**
 * Valida se as coordenadas fornecidas estão dentro do raio permitido do contrato.
 */
function validarPerimetroContrato(latitude, longitude, contrato) {
  if (
    latitude === null ||
    latitude === undefined ||
    longitude === null ||
    longitude === undefined ||
    !contrato ||
    contrato.latitude === undefined ||
    contrato.longitude === undefined
  ) {
    return { distanciaMetros: null, foraPerimetro: false };
  }

  const distanciaMetros = calcularDistanciaMetros(
    Number(latitude),
    Number(longitude),
    Number(contrato.latitude),
    Number(contrato.longitude)
  );
  const raio = Number(contrato.raio_metros || 200);

  return {
    distanciaMetros,
    foraPerimetro: distanciaMetros > raio,
  };
}

module.exports = {
  calcularDistanciaMetros,
  validarPerimetroContrato,
};
