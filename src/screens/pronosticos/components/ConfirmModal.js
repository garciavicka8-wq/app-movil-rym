import React from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {TEMA} from '../constants';

// Portado de lottopay (components/ConfirmModal.tsx), sin el campo de texto
// (allá era para el nombre de la plantilla; aquí no se guardan plantillas).
export default function ConfirmModal({
  isVisible,
  onClose,
  onConfirm,
  title = 'Confirmar acción',
  message = '¿Estás seguro de continuar?',
  cancelText = 'Cancelar',
  confirmText = 'Confirmar',
  confirmColor = TEMA.verde,
  isLoading = false,
}) {
  // Bloquea el botón "Atrás" de Android mientras carga
  const handleRequestClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isVisible}
      onRequestClose={handleRequestClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
              disabled={isLoading}>
              <Text style={[styles.textCancel, isLoading && {color: '#ccc'}]}>
                {cancelText}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.confirmButton,
                {backgroundColor: confirmColor},
                isLoading && styles.disabledBtn,
              ]}
              onPress={onConfirm}
              disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.textConfirm}>{confirmText}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#666',
    marginBottom: 25,
    textAlign: 'justify',
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  confirmButton: {
    marginLeft: 10,
  },
  // lottopay: verde más claro/apagado
  disabledBtn: {
    opacity: 0.5,
  },
  textCancel: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
  },
  textConfirm: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
