import {CODIGOS} from './precios';

// Diseño de plantilla portado de lottopay (app-plantillas). Mismas formas y
// comportamiento; solo los colores se ajustaron a la paleta de Rym.
export const TEMA = {
  fondo: '#0E1321', // lottopay: #121212
  barraInferior: '#1E293B', // lottopay: #222
  tarjeta: '#1E293B', // lottopay: #2A2A2A
  verde: '#10B981', // lottopay: #009B3A / #008000 / #28a745
  verdeApagado: 'rgba(16, 185, 129, 0.5)', // lottopay: #8cb38c
  ambar: '#FBBF24', // lottopay: #FFD700
  rojo: '#EF4444', // lottopay: #ff4444
  textoSecundario: '#94A3B8', // lottopay: #B0B0B0
};

// Pantallas del agente portadas de lottopay (app-react-native): mismos
// componentes; los colores de su tema (theme.js) pasan a la paleta de Rym.
export const AGENTE = {
  primary: TEMA.verde, // lottopay: #009108
  onPrimary: '#FFFFFF', // lottopay: #ffffff
  tertiary: TEMA.fondo, // lottopay: #282828 (fondo)
  quaternary: '#EDEEF0', // lottopay: #edeef0 (texto)
  itemBgcolor: TEMA.tarjeta, // lottopay: #383838
  gris: TEMA.textoSecundario, // lottopay: gray (cuenta regresiva)
  error: TEMA.rojo, // lottopay: error del tema de Paper
};

// Color de cada plantilla (barra superior, corchetes, casillas).
export const COLOR_JUEGO = {
  [CODIGOS.MELATE]: '#C72C33', // lottopay: #E30613
  [CODIGOS.CHISPAZO]: '#F8C10D',
  [CODIGOS.TRIS]: '#B6CE4B', // verde de las letras del logo oficial de Tris
};

export const LOGO_JUEGO = {
  [CODIGOS.MELATE]: require('../../assets/pronosticos/melate.png'),
  [CODIGOS.REVANCHA]: require('../../assets/pronosticos/revancha.png'),
  [CODIGOS.REVANCHITA]: require('../../assets/pronosticos/revanchita.png'),
  [CODIGOS.CHISPAZO]: require('../../assets/pronosticos/chispazo.png'),
  [CODIGOS.TRIS]: require('../../assets/pronosticos/tris.png'),
};

export const SCRIBBLE = require('../../assets/pronosticos/scribble.png');

export const pad2 = num => (num < 10 ? `0${num}` : `${num}`);

export const dinero = valor => `$${Number(valor).toFixed(2)}`;
