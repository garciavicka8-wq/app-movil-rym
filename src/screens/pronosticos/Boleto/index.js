import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useRoute} from '@react-navigation/native';
import {useServerClock, useThermalPrinter} from '../../../hooks';
import {Moment, Print} from '../../../utils';
import {
  cancelarBoletoApi,
  obtenerBoletoApi,
} from '../../../services/pronosticos';
import PronosticosHeader from '../components/PronosticosHeader';
import ConfirmModal from '../components/ConfirmModal';
import {ESTADOS, colorPorNombre} from '../components/BoletoCard';
import {LOGO_JUEGO, TEMA, dinero} from '../constants';
import {CODIGOS} from '../precios';

const LOGO_POR_NOMBRE = {
  Melate: LOGO_JUEGO[CODIGOS.MELATE],
  Chispazo: LOGO_JUEGO[CODIGOS.CHISPAZO],
  Tris: LOGO_JUEGO[CODIGOS.TRIS],
};

// Detalle del boleto con el mismo "papel" de la plantilla: barra del color del
// juego arriba y cuerpo blanco. Cancelar solo para registrados con el sorteo
// abierto (Reimprimir está comentado, retirado a pedido del cliente).
export default function PronosticosBoleto() {
  const {id, simulado = true} = useRoute().params;
  const ahora = useServerClock();
  const thermalPrinter = useThermalPrinter();
  const [boleto, setBoleto] = useState(null);
  const [error, setError] = useState(null);
  const [confirmarCancelacion, setConfirmarCancelacion] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [imprimiendo, setImprimiendo] = useState(false);

  const cargar = useCallback(() => {
    setError(null);
    obtenerBoletoApi(id)
      .then(setBoleto)
      .catch(e => setError(e.message));
  }, [id]);

  useEffect(cargar, [cargar]);

  // Agrupa cada combinación con sus extras (Revancha, Revanchita)
  const grupos = useMemo(() => {
    if (!boleto) {
      return [];
    }
    if (boleto.juego === 'Tris') {
      return boleto.jugadas.map(j => ({base: j, extras: []}));
    }
    const lista = [];
    boleto.jugadas.forEach(j => {
      const grupo = lista.find(g => g.base.grupo === j.grupo);
      grupo ? grupo.extras.push(j) : lista.push({base: j, extras: []});
    });
    return lista;
  }, [boleto]);

  const reimprimir = async () => {
    setImprimiendo(true);
    try {
      if (await thermalPrinter.isPrintingPossible()) {
        await thermalPrinter.print(() => Print.boletoPronosticos(boleto, true));
      }
    } catch ({message}) {
      if (message !== 'PRINTING_NOT_POSSIBLE') {
        Alert.alert('Impresora', 'No se pudo conectar con la impresora.');
      }
    } finally {
      setImprimiendo(false);
    }
  };

  const cancelar = async () => {
    setCancelando(true);
    try {
      setBoleto(await cancelarBoletoApi(id));
      setConfirmarCancelacion(false);
      Alert.alert('Boleto cancelado', 'El boleto se canceló correctamente.');
    } catch (e) {
      setConfirmarCancelacion(false);
      Alert.alert('No se pudo cancelar', e.message);
    } finally {
      setCancelando(false);
    }
  };

  if (!boleto) {
    return (
      <View style={styles.container}>
        <PronosticosHeader titulo="Boleto" simulado={simulado} />
        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <ActivityIndicator
            size="large"
            color={TEMA.verde}
            style={{marginTop: 40}}
          />
        )}
      </View>
    );
  }

  const color = colorPorNombre(boleto.juego);
  const estado = ESTADOS[boleto.estado] || {
    texto: boleto.estado,
    color: TEMA.textoSecundario,
  };
  const sorteoAbierto = Moment(boleto.fecha_sorteo).isAfter(Moment(ahora));
  const puedeCancelar = boleto.estado === 'registrado' && sorteoAbierto;

  return (
    <View style={styles.container}>
      <PronosticosHeader
        titulo={`Boleto ${boleto.juego}`}
        simulado={boleto.simulado}
      />
      <ScrollView contentContainerStyle={{paddingBottom: 30}}>
        <View style={styles.papel}>
          <View style={[styles.barra, {backgroundColor: color}]}>
            {LOGO_POR_NOMBRE[boleto.juego] ? (
              <Image
                source={LOGO_POR_NOMBRE[boleto.juego]}
                style={styles.logo}
                resizeMode="contain"
              />
            ) : (
              <Text style={styles.nombreJuego}>{boleto.juego}</Text>
            )}
            <View style={[styles.badge, {backgroundColor: estado.color}]}>
              <Text style={styles.badgeText}>{estado.texto}</Text>
            </View>
          </View>

          <View style={styles.cuerpo}>
            {boleto.simulado && (
              <View style={styles.simulacion}>
                <Text style={styles.simulacionTexto}>
                  SIMULACIÓN — SIN VALOR
                </Text>
              </View>
            )}
            <Fila etiqueta="Sorteo" valor={`${boleto.numero_sorteo}`} />
            <Fila
              etiqueta="Cierra"
              valor={Moment(boleto.fecha_sorteo).format(
                'ddd DD MMM YYYY · HH:mm',
              )}
            />
            <Fila etiqueta="Folio" valor={boleto.folio || 'Sin folio'} />
            <Fila
              etiqueta="Vendido"
              valor={Moment(boleto.fecha_venta).format('DD/MM/YYYY HH:mm')}
            />
            {boleto.cancelado_at && (
              <Fila
                etiqueta="Cancelado"
                valor={Moment(boleto.cancelado_at).format('DD/MM/YYYY HH:mm')}
              />
            )}

            <Text style={[styles.subtitulo, {color}]}>Jugadas</Text>
            {grupos.map(({base, extras}, i) => (
              <View key={`${base.grupo}-${i}`} style={styles.jugada}>
                <Text style={styles.jugadaNumeros}>
                  {boleto.juego === 'Tris'
                    ? `${(base.modalidad || '')
                        .split(':')
                        .pop()}  ${base.numeros.split(',').join(' ')}`
                    : `${String.fromCharCode(65 + i)} - ${base.numeros
                        .split(',')
                        .join(' ')}`}
                </Text>
                <Text style={styles.jugadaImporte}>{dinero(base.importe)}</Text>
                {extras.map(extra => (
                  <Text key={extra.juego} style={styles.extra}>
                    + {extra.juego} {dinero(extra.importe)}
                  </Text>
                ))}
              </View>
            ))}

            <View style={styles.totalRow}>
              <Text style={styles.totalEtiqueta}>Total</Text>
              <Text style={styles.totalValor}>{dinero(boleto.total)}</Text>
            </View>
          </View>
        </View>

        {puedeCancelar && (
          <View style={styles.acciones}>
            {/* Reimprimir retirado a pedido del cliente; se deja comentado por si se
                reactiva (la función reimprimir() de arriba sigue lista).
            <TouchableOpacity
              style={[styles.boton, styles.botonReimprimir]}
              onPress={reimprimir}
              disabled={imprimiendo}>
              <Text style={styles.botonTexto}>
                {imprimiendo ? 'Imprimiendo...' : 'Reimprimir'}
              </Text>
            </TouchableOpacity>
            */}
            <TouchableOpacity
              style={[styles.boton, styles.botonCancelar]}
              onPress={() => setConfirmarCancelacion(true)}>
              <Text style={styles.botonTexto}>Cancelar boleto</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <ConfirmModal
        isVisible={confirmarCancelacion}
        onClose={() => setConfirmarCancelacion(false)}
        onConfirm={cancelar}
        title="¿Cancelar este boleto?"
        message={`Se cancelará el boleto ${boleto.folio} de ${
          boleto.juego
        } por ${dinero(boleto.total)}. Esta acción no se puede deshacer.`}
        confirmText="Sí, cancelar"
        cancelText="No"
        confirmColor={TEMA.rojo}
        isLoading={cancelando}
      />
    </View>
  );
}

function Fila({etiqueta, valor}) {
  return (
    <View style={styles.fila}>
      <Text style={styles.filaEtiqueta}>{etiqueta}</Text>
      <Text style={styles.filaValor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: TEMA.fondo},
  error: {
    color: TEMA.rojo,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 40,
    paddingHorizontal: 20,
  },
  papel: {marginHorizontal: '2.5%', marginTop: 15},
  barra: {
    padding: 10,
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {width: 100, height: 60},
  nombreJuego: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  badge: {borderRadius: 6, paddingHorizontal: 12, paddingVertical: 5},
  badgeText: {color: '#fff', fontSize: 15, fontWeight: 'bold'},
  cuerpo: {backgroundColor: '#fff', padding: 15},
  simulacion: {
    backgroundColor: TEMA.rojo,
    borderRadius: 6,
    paddingVertical: 8,
    marginBottom: 12,
  },
  simulacionTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1,
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  filaEtiqueta: {color: '#64748B', fontSize: 16},
  filaValor: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'capitalize',
    flexShrink: 1,
    textAlign: 'right',
  },
  subtitulo: {fontSize: 18, fontWeight: 'bold', marginTop: 15, marginBottom: 8},
  jugada: {borderTopWidth: 1, borderTopColor: '#eee', paddingVertical: 8},
  jugadaNumeros: {color: '#000', fontSize: 18, fontWeight: 'bold'},
  jugadaImporte: {color: TEMA.verde, fontSize: 15, fontWeight: 'bold'},
  extra: {color: '#334155', fontSize: 15, marginLeft: 10},
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 2,
    borderTopColor: '#000',
    marginTop: 10,
    paddingTop: 10,
  },
  totalEtiqueta: {color: '#000', fontSize: 20, fontWeight: 'bold'},
  totalValor: {color: '#000', fontSize: 20, fontWeight: 'bold'},
  acciones: {paddingHorizontal: '2.5%', marginTop: 20},
  boton: {
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 12,
  },
  botonReimprimir: {
    backgroundColor: TEMA.barraInferior,
    borderWidth: 2,
    borderColor: TEMA.ambar,
  },
  botonCancelar: {backgroundColor: TEMA.rojo},
  botonTexto: {color: '#fff', fontSize: 20, fontWeight: 'bold'},
});
