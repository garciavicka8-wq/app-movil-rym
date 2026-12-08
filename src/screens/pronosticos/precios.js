// Cálculo del total que se muestra mientras se llena la plantilla. Es solo
// informativo: el total que vale es el que devuelve la API al vender
// (api/app/Services/Pronosticos/Juegos). Las pruebas de __tests__/pronosticos
// usan los mismos casos que tests/Pronosticos/MotorJuegoTest.php para que
// ambos lados no se separen sin que se note.

export const CODIGOS = {
  MELATE: 40,
  REVANCHA: 41,
  REVANCHITA: 34,
  CHISPAZO: 19,
  TRIS: 23,
};

// C(n, k): jugar más números que el mínimo = todas las combinaciones de
// tamaño mínimo que se forman con ellos.
export function combinaciones(n, k) {
  if (k < 0 || k > n) {
    return 0;
  }
  const kk = Math.min(k, n - k);
  let resultado = 1;
  for (let i = 1; i <= kk; i++) {
    resultado = (resultado * (n - kk + i)) / i;
  }
  return Math.round(resultado);
}

// Precio de una jugada de Melate/Chispazo: (precio del juego + extras) × C(n, mínimo).
export function precioJugada(juego, cantidadNumeros, extras = []) {
  const unitario =
    Number(juego.precio) + extras.reduce((acc, e) => acc + Number(e.precio), 0);
  return unitario * combinaciones(cantidadNumeros, juego.min_numeros);
}

// Venta automática de Melate/Chispazo (pantalla del agente de lottopay), por
// sorteo: (precio + extras elegidos) × C(números, mínimo) × apuestas.
// opciones: {cantidad_numeros, cantidad_combinaciones, revancha, revanchita}
export function totalAutomatico(juego, opciones) {
  const extras = (juego.extras || []).filter(
    e =>
      (opciones.revancha && e.codigo === CODIGOS.REVANCHA) ||
      (opciones.revanchita && e.codigo === CODIGOS.REVANCHITA),
  );
  return (
    precioJugada(juego, opciones.cantidad_numeros, extras) *
    opciones.cantidad_combinaciones
  );
}

// Modalidades de Tris, en el orden y con los nombres de la app del agente de
// lottopay (constants/TrisModalidades.js + Opciones.jsx).
//  - directas: N combinaciones distintas, cada una por el monto
//  - combos: 7 líneas; Combo 10 lleva Directa 5, Inicial y Final al doble
//  - super / super candado: una combinación por monto × N
export const TRIS_MODALIDADES = [
  {valor: 'directa-5', nombre: 'Directa 5', directa: true, multiplicador: 1},
  {valor: 'directa-4', nombre: 'Directa 4', directa: true, multiplicador: 1},
  {valor: 'directa-3', nombre: 'Directa 3', directa: true, multiplicador: 1},
  {
    valor: 'par-inicial',
    nombre: 'Par Inicial',
    directa: true,
    multiplicador: 1,
  },
  {valor: 'par-final', nombre: 'Par Final', directa: true, multiplicador: 1},
  {valor: 'inicial', nombre: 'Inicial', directa: true, multiplicador: 1},
  {valor: 'final', nombre: 'Final', directa: true, multiplicador: 1},
  {valor: 'super-3', nombre: 'Super 3', directa: false, multiplicador: 3},
  {valor: 'super-6', nombre: 'Super 6', directa: false, multiplicador: 6},
  {
    valor: 'super-candado-4',
    nombre: 'Super Candado 4',
    directa: false,
    multiplicador: 4,
  },
  {
    valor: 'super-candado-6',
    nombre: 'Super Candado 6',
    directa: false,
    multiplicador: 6,
  },
  {
    valor: 'super-candado-12',
    nombre: 'Super Candado 12',
    directa: false,
    multiplicador: 12,
  },
  {
    valor: 'super-candado-24',
    nombre: 'Super Candado 24',
    directa: false,
    multiplicador: 24,
  },
  {valor: 'combo-7', nombre: 'Combo 7', directa: false, multiplicador: 7},
  {valor: 'combo-10', nombre: 'Combo 10', directa: false, multiplicador: 10},
];

export const TRIS_MONTO_MINIMO = 1;
export const TRIS_MONTO_MAXIMO = 500;

export function totalTris(valorModalidad, monto, cantidadCombinaciones = 1) {
  const modalidad = TRIS_MODALIDADES.find(m => m.valor === valorModalidad);
  if (!modalidad) {
    return 0;
  }
  return modalidad.directa
    ? monto * cantidadCombinaciones
    : monto * modalidad.multiplicador;
}

// Números distintos al azar dentro del rango, para el botón "Al azar".
export function numerosAlAzar(cantidad, minimo, maximo, random = Math.random) {
  const rango = [];
  for (let n = minimo; n <= maximo; n++) {
    rango.push(n);
  }
  for (let i = rango.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [rango[i], rango[j]] = [rango[j], rango[i]];
  }
  return rango.slice(0, cantidad);
}
