import React, {useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {AGENTE} from '../constants';
import {TRIS_MONTO_MAXIMO, TRIS_MONTO_MINIMO} from '../precios';
import CustomKeypadModal from './CustomKeypadModal';

// Portado de lottopay (app-react-native/src/components/BetAmountControl.jsx):
// "Monto de Apuesta" de Tris; al tocarlo abre el teclado. $1 a $500 (la API
// valida lo mismo).
const BetAmountControl = ({value, onChange, disabled = false}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const handleOpenModal = () => {
    if (!disabled) {
      setModalVisible(true);
    }
  };

  const handleAmountChange = newAmount => {
    let finalAmount = Math.max(TRIS_MONTO_MINIMO, newAmount);
    finalAmount = Math.min(TRIS_MONTO_MAXIMO, finalAmount);

    onChange(finalAmount);
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, {color: '#fff'}]}>Monto de Apuesta</Text>

      <TouchableOpacity
        style={[styles.inputContainer, {borderColor: AGENTE.primary}]}
        onPress={handleOpenModal}
        activeOpacity={0.7}>
        <Text style={[styles.amountText, {color: '#000'}]}>{`$${value}`}</Text>
      </TouchableOpacity>

      <CustomKeypadModal
        isVisible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={handleAmountChange}
        initialValue={value}
        min={TRIS_MONTO_MINIMO}
        max={TRIS_MONTO_MAXIMO}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 55,
    borderRadius: 8,
    borderWidth: 2,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
  },
  amountText: {
    fontSize: 20,
    fontWeight: '500',
  },
});

export default BetAmountControl;
