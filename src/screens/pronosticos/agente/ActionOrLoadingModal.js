import React from 'react';
import {View, StyleSheet, ActivityIndicator} from 'react-native';
import {Modal, Portal, Text, Button} from 'react-native-paper';
import {AGENTE} from '../constants';

// Portado de lottopay (app-react-native/src/components/ActionOrLoadingModal.jsx):
// el mismo modal sirve para confirmar ("Confirmar compra") y para esperar
// ("Procesando compra..."). Los colores van explícitos porque el tema de Paper
// de Rym es el de fábrica.
const ActionOrLoadingModal = ({
  visible,
  isLoading,
  title,
  message,
  onDismiss,
  confirmText = 'Aceptar',
  onConfirm,
  cancelText = 'Cancelar',
  onCancel,
}) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContent}>
          <ActivityIndicator
            animating={true}
            color={AGENTE.primary}
            size="large"
          />
          <Text variant="titleMedium" style={styles.loadingText}>
            {message || 'Cargando...'}
          </Text>
        </View>
      );
    }
    return (
      <View>
        <Text variant="titleLarge" style={styles.title}>
          {title || 'Confirmar Acción'}
        </Text>
        <Text variant="bodyMedium" style={styles.message}>
          {message}
        </Text>
        <View style={styles.actions}>
          <Button
            onPress={onCancel || onDismiss}
            mode="text"
            textColor={AGENTE.primary}
            style={styles.button}>
            {cancelText}
          </Button>
          <Button
            onPress={onConfirm}
            mode="contained"
            buttonColor={AGENTE.primary}
            textColor={AGENTE.onPrimary}
            style={styles.button}>
            {confirmText}
          </Button>
        </View>
      </View>
    );
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={[
          styles.modalContainer,
          {backgroundColor: 'white'},
        ]}
        theme={{colors: {backdrop: 'rgba(0, 0, 0, 0.6)'}}}
        dismissable={!isLoading}>
        {renderContent()}
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    margin: 20,
    padding: 25,
    borderRadius: 12,
  },
  title: {
    marginBottom: 10,
    fontWeight: 'bold',
    color: '#000',
  },
  message: {
    marginBottom: 20,
    color: '#000',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  button: {
    marginLeft: 8,
  },
  loadingContent: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  loadingText: {
    marginTop: 15,
    color: '#000',
  },
});

export default ActionOrLoadingModal;
