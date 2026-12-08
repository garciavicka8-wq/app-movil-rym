import React from 'react';
import {View, StyleSheet, SafeAreaView, Platform} from 'react-native';
import {Button, Text} from 'react-native-paper';
import {Money} from '../../../utils';
import {AGENTE} from '../constants';

// Portado de lottopay (Jugar/components/FixedFooter.jsx): total y "Confirmar"
// fijos abajo. En lottopay el fondo quedaba transparente (su tema no define
// surface); aquí lleva el fondo de la pantalla para que no se transparente
// lo que pasa por debajo al hacer scroll.
const FixedFooter = ({total, onConfirmar, disabled}) => {
  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: AGENTE.tertiary}]}>
      <View style={styles.container}>
        <View style={styles.totalContainer}>
          <Text variant="titleMedium" style={{color: AGENTE.onPrimary}}>
            {`Total: ${Money(total)}`}
          </Text>
        </View>

        <Button
          mode="contained"
          onPress={onConfirmar}
          disabled={disabled}
          style={styles.button}
          labelStyle={styles.buttonLabel}
          buttonColor={AGENTE.primary}
          textColor={AGENTE.onPrimary}>
          Confirmar
        </Button>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    ...Platform.select({
      ios: {
        shadowColor: 'black',
        shadowOffset: {width: 0, height: -3},
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    minHeight: 60,
  },
  totalContainer: {
    justifyContent: 'center',
    paddingRight: 15,
  },
  button: {
    flex: 1,
    borderRadius: 8,
    height: 45,
    justifyContent: 'center',
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default FixedFooter;
