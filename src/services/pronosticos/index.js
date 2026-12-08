import * as Request from '../http';

// Pronósticos (Melate, Chispazo, Tris). Solo para las agencias que la API
// habilita (PRONOSTICOS_AGENCIAS); por ahora la venta es simulada.

async function getData(endpoint) {
  try {
    const response = await Request.get(endpoint);
    if (response.data.error) {
      throw new Error(response.data.error_message);
    }
    return response.data.data;
  } catch (error) {
    throw new Error(error.message);
  }
}

async function postData(endpoint, data) {
  try {
    const response = await Request.post(endpoint, data);
    if (response.data.error) {
      throw new Error(response.data.error_message);
    }
    return response.data.data;
  } catch (error) {
    throw new Error(error.message);
  }
}

// {habilitado, simulado}
export function obtenerHabilitadoApi() {
  return getData('pronosticos/habilitado');
}

export function obtenerJuegosApi() {
  return getData('pronosticos/juegos');
}

export function obtenerSorteosApi(juegoId) {
  return getData(`pronosticos/juegos/${juegoId}/sorteos`);
}

// datos: {juego_id, sorteos: [ids], tipo: 'manual'|'automatica', jugadas?, opciones?}
// Devuelve un boleto por sorteo.
export function venderApi(datos) {
  return postData('pronosticos/boletos/vender', datos);
}

export function obtenerBoletosApi(fecha = null) {
  return getData(`pronosticos/boletos${fecha ? `?fecha=${fecha}` : ''}`);
}

export function obtenerBoletoApi(id) {
  return getData(`pronosticos/boletos/${id}`);
}

export function cancelarBoletoApi(id) {
  return postData(`pronosticos/boletos/${id}/cancelar`, {});
}
