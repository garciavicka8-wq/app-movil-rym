import {
  combinaciones,
  numerosAlAzar,
  precioJugada,
  totalAutomatico,
  totalTris,
  TRIS_MODALIDADES,
} from '../../src/screens/pronosticos/precios';

// Mismos casos que api/tests/Pronosticos/MotorJuegoTest.php: si la API cambia
// un precio, aquí debe cambiar también.
const melate = {precio: 15, min_numeros: 6};
const revancha = {precio: 10};
const revanchita = {precio: 5};
const chispazo = {precio: 10, min_numeros: 5};

describe('combinaciones', () => {
  test.each([
    [6, 6, 1],
    [7, 6, 7],
    [10, 6, 210],
    [7, 5, 21],
    [5, 6, 0],
  ])('C(%i, %i) = %i', (n, k, esperado) => {
    expect(combinaciones(n, k)).toBe(esperado);
  });
});

describe('precioJugada', () => {
  test.each([
    ['6 números', 6, [], 15],
    ['7 números (7 comb.)', 7, [], 105],
    ['10 números (210 comb.)', 10, [], 3150],
    ['6 + revancha', 6, [revancha], 25],
    ['6 + revancha + revanchita', 6, [revancha, revanchita], 30],
    ['8 + revancha (28 comb.)', 8, [revancha], 700],
    ['7 + ambas (7 comb.)', 7, [revancha, revanchita], 210],
    ['10 + ambas (210 comb.)', 10, [revancha, revanchita], 6300],
  ])('Melate %s', (_, cantidad, extras, esperado) => {
    expect(precioJugada(melate, cantidad, extras)).toBe(esperado);
  });

  test('Chispazo', () => {
    expect(precioJugada(chispazo, 5)).toBe(10);
    expect(precioJugada(chispazo, 7)).toBe(210);
  });

  test('acepta precios que llegan como texto desde la API', () => {
    expect(
      precioJugada({precio: '15.00', min_numeros: 6}, 6, [{precio: '10.00'}]),
    ).toBe(25);
  });
});

describe('totalAutomatico', () => {
  const melateConExtras = {
    ...melate,
    extras: [
      {codigo: 41, precio: 10},
      {codigo: 34, precio: 5},
    ],
  };
  const opciones = {
    cantidad_numeros: 6,
    cantidad_combinaciones: 1,
    revancha: false,
    revanchita: false,
  };

  test('Melate sencillo, 3 apuestas', () => {
    expect(
      totalAutomatico(melateConExtras, {
        ...opciones,
        cantidad_combinaciones: 3,
      }),
    ).toBe(45);
  });

  test('Múltiple de 7 con Revancha y Revanchita, 3 apuestas (mismo caso que la API)', () => {
    expect(
      totalAutomatico(melateConExtras, {
        cantidad_numeros: 7,
        cantidad_combinaciones: 3,
        revancha: true,
        revanchita: true,
      }),
    ).toBe(630);
  });

  test('Chispazo múltiple de 6', () => {
    expect(totalAutomatico(chispazo, {...opciones, cantidad_numeros: 6})).toBe(
      60,
    );
  });
});

describe('totalTris', () => {
  test('directas: monto × combinaciones', () => {
    expect(totalTris('directa-3', 2, 4)).toBe(8);
  });

  test('combos', () => {
    expect(totalTris('combo-7', 3)).toBe(21);
    expect(totalTris('combo-10', 3)).toBe(30);
  });

  test.each([
    ['super-3', 6],
    ['super-6', 12],
    ['super-candado-4', 8],
    ['super-candado-6', 12],
    ['super-candado-12', 24],
    ['super-candado-24', 48],
  ])('%s con monto 2', (modalidad, esperado) => {
    expect(totalTris(modalidad, 2)).toBe(esperado);
  });

  test('las 15 modalidades de la API, en el orden de lottopay', () => {
    expect(TRIS_MODALIDADES.map(m => m.valor)).toEqual([
      'directa-5',
      'directa-4',
      'directa-3',
      'par-inicial',
      'par-final',
      'inicial',
      'final',
      'super-3',
      'super-6',
      'super-candado-4',
      'super-candado-6',
      'super-candado-12',
      'super-candado-24',
      'combo-7',
      'combo-10',
    ]);
  });

  test('modalidad desconocida', () => {
    expect(totalTris('directa-9', 2)).toBe(0);
  });
});

describe('numerosAlAzar', () => {
  test('distintos y dentro del rango', () => {
    for (let i = 0; i < 50; i++) {
      const numeros = numerosAlAzar(10, 1, 56);
      expect(numeros).toHaveLength(10);
      expect(new Set(numeros).size).toBe(10);
      numeros.forEach(n => {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(56);
      });
    }
  });

  test('puede tomar el rango completo', () => {
    expect(numerosAlAzar(28, 1, 28).sort((a, b) => a - b)).toEqual(
      Array.from({length: 28}, (_, i) => i + 1),
    );
  });
});
