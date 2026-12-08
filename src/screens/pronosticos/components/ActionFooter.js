import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {TEMA, dinero} from '../constants';

// Portado de lottopay (LotteryGameSelector/components/ActionFooter.tsx).
export default function ActionFooter({total, onPress, disabled = false}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.footer, {paddingBottom: insets.bottom + 15}]}>
      <TouchableOpacity
        style={styles.continueButton}
        onPress={onPress}
        disabled={disabled}>
        <Text
          style={[
            styles.continueButtonText,
            total === 0 && styles.continueButtonTextVacio,
          ]}>
          Continuar {dinero(total)}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: TEMA.barraInferior,
    padding: 15,
  },
  continueButton: {
    backgroundColor: TEMA.verde,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  continueButtonText: {color: '#fff', fontSize: 20, fontWeight: 'bold'},
  // lottopay: el texto se "apaga" (verde oscuro sobre verde) cuando no hay jugadas
  continueButtonTextVacio: {color: '#047857'},
});
