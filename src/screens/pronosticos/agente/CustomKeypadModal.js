import React, {useState, useEffect} from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
} from 'react-native';
// lottopay usa Icon de react-native-paper (>= 5.11); Rym tiene 5.10.
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AGENTE} from '../constants';

const screenHeight = Dimensions.get('window').height;

// Portado de lottopay (app-react-native/src/components/CustomKeypadModal.jsx):
// teclado numérico que sube desde abajo para capturar el monto de Tris.
const TECLAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'DEL', 0, 'DEL'];

const CustomKeypadModal = ({
  isVisible,
  onClose,
  onConfirm,
  initialValue,
  min,
  max,
}) => {
  const [inputValue, setInputValue] = useState(initialValue.toString());

  useEffect(() => {
    if (isVisible) {
      setInputValue(initialValue.toString());
    }
  }, [isVisible, initialValue]);

  const handleKeypadPress = key => {
    let newInputValue = inputValue;

    if (key === 'DEL') {
      newInputValue = newInputValue.slice(0, -1) || '0';
    } else if (newInputValue === '0') {
      newInputValue = key.toString();
    } else {
      newInputValue += key.toString();
    }

    // No se puede pasar del máximo
    if (parseInt(newInputValue, 10) > max) {
      return;
    }

    setInputValue(newInputValue);
  };

  const handleConfirm = () => {
    const finalAmount = Math.max(
      min,
      parseInt(inputValue || min.toString(), 10),
    );
    onConfirm(finalAmount);
  };

  const formatDisplay = amountString =>
    `$${parseInt(amountString || min.toString(), 10)}`;

  const renderKey = (key, index) => (
    <TouchableOpacity
      key={`${key}-${index}`}
      style={styles.key}
      onPress={() => handleKeypadPress(key)}>
      {key === 'DEL' ? (
        <Icon name="backspace-outline" size={30} color="#000" />
      ) : (
        <Text style={[styles.keyText, {color: '#000'}]}>{key}</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <SafeAreaView
          style={[styles.keypadContainer, {backgroundColor: '#fff'}]}>
          <View style={styles.displayRow}>
            <Text style={[styles.modalTitle, {color: '#000'}]}>
              Ingresar Monto
            </Text>
            <Text style={[styles.displayAmount, {color: AGENTE.primary}]}>
              {formatDisplay(inputValue)}
            </Text>
          </View>

          <View style={styles.keypadGrid}>{TECLAS.map(renderKey)}</View>

          <TouchableOpacity
            style={[styles.confirmButton, {backgroundColor: AGENTE.primary}]}
            onPress={handleConfirm}>
            <Text style={[styles.confirmButtonText, {color: AGENTE.onPrimary}]}>
              Confirmar Monto
            </Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  keypadContainer: {
    width: '100%',
    paddingTop: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: screenHeight * 0.7,
  },
  displayRow: {
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 5,
  },
  displayAmount: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  keypadGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    padding: 10,
  },
  key: {
    width: '30%',
    height: 60,
    margin: 4,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyText: {
    fontSize: 24,
    fontWeight: '500',
  },
  confirmButton: {
    padding: 15,
    alignItems: 'center',
    margin: 10,
    borderRadius: 8,
  },
  confirmButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default CustomKeypadModal;
