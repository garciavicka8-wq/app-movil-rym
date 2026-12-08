import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Moment} from '../../../utils';
import {COLOR_JUEGO, TEMA, dinero} from '../constants';

export const ESTADOS = {
  registrado: {texto: 'Registrado', color: TEMA.verde},
  pendiente: {texto: 'Pendiente', color: TEMA.ambar},
  rechazado: {texto: 'Rechazado', color: TEMA.rojo},
  cancelado: {texto: 'Cancelado', color: TEMA.rojo},
};

// color del juego a partir del nombre que manda la API en el boleto
export const colorPorNombre = nombre =>
  ({Melate: COLOR_JUEGO[40], Chispazo: COLOR_JUEGO[19], Tris: COLOR_JUEGO[23]}[
    nombre
  ] || TEMA.verde);

export default function BoletoCard({boleto, onPress}) {
  const estado = ESTADOS[boleto.estado] || {
    texto: boleto.estado,
    color: TEMA.textoSecundario,
  };

  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [
        styles.card,
        {
          borderLeftColor: colorPorNombre(boleto.juego),
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <View style={styles.row}>
        <Text style={styles.juego}>
          {boleto.juego} · Sorteo {boleto.numero_sorteo}
        </Text>
        <Text style={styles.total}>{dinero(boleto.total)}</Text>
      </View>
      <Text style={styles.detalle}>
        {Moment(boleto.fecha_sorteo).format('ddd DD MMM · HH:mm')}
      </Text>
      <View style={styles.row}>
        <Text style={styles.folio}>{boleto.folio || 'Sin folio'}</Text>
        <View style={[styles.badge, {backgroundColor: estado.color}]}>
          <Text style={styles.badgeText}>{estado.texto}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: TEMA.tarjeta,
    borderRadius: 12,
    borderLeftWidth: 6,
    padding: 15,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  juego: {color: '#fff', fontSize: 18, fontWeight: 'bold', flex: 1},
  total: {color: TEMA.verde, fontSize: 18, fontWeight: 'bold'},
  detalle: {
    color: TEMA.textoSecundario,
    fontSize: 15,
    marginVertical: 6,
    textTransform: 'capitalize',
  },
  folio: {color: '#fff', fontSize: 15, fontFamily: 'monospace'},
  badge: {borderRadius: 6, paddingHorizontal: 10, paddingVertical: 3},
  badgeText: {color: '#fff', fontSize: 13, fontWeight: 'bold'},
});
