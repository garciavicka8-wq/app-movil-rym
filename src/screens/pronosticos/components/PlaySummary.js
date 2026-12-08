import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {TEMA, dinero, pad2} from '../constants';

// Portado de lottopay (LotteryGameSelector/components/PlaySummary.tsx).
export default function PlaySummary({jugadas, onDelete, onEdit}) {
  if (jugadas.length === 0) {
    return null;
  }

  // * = un extra (Revancha), ** = dos (Revancha + Revanchita)
  const getAsteriscos = jugada => {
    const extras = jugada.modos_juego || [];
    if (extras.length === 2) {
      return '** ';
    }
    if (extras.length === 1) {
      return '* ';
    }
    return '';
  };

  return (
    <View style={styles.summaryContainer}>
      <Text style={styles.summaryTitle}>Tus Jugadas ({jugadas.length})</Text>

      {jugadas.map((j, index) => (
        <View key={j.id} style={styles.summaryRow}>
          <View style={styles.infoContainer}>
            <Text style={styles.summaryIndex}>
              {String.fromCharCode(65 + index)} -{' '}
            </Text>
            <Text style={styles.summaryNumbers}>
              <Text style={styles.asteriskText}>{getAsteriscos(j)}</Text>
              {j.numeros.map(pad2).join(' ')}
            </Text>
            <Text style={styles.summaryPrice}>{dinero(j.precio)}</Text>
          </View>

          <View style={styles.actionsContainer}>
            <TouchableOpacity
              onPress={() => onEdit(j)}
              style={styles.iconButton}>
              <Ionicons name="pencil" size={20} color={TEMA.ambar} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onDelete(j.id)}
              style={[styles.iconButton, {marginLeft: 10}]}>
              <Ionicons name="trash" size={20} color={TEMA.rojo} />
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  summaryContainer: {marginTop: 20, paddingHorizontal: 20},
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 10,
    borderRadius: 8,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 5,
  },
  summaryIndex: {fontWeight: 'bold', fontSize: 16, color: '#fff'},
  summaryNumbers: {
    flex: 1,
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
    marginHorizontal: 5,
  },
  asteriskText: {color: TEMA.ambar, fontWeight: 'bold'},
  summaryPrice: {fontSize: 14, fontWeight: 'bold', color: TEMA.verde},
});
