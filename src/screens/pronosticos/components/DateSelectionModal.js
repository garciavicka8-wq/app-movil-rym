import React, {useEffect, useState} from 'react';
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {ActivityIndicator} from 'react-native-paper';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {TEMA} from '../constants';

// Portado de lottopay (components/DateSelectionModal.tsx). Allá generaba el QR
// de la plantilla; aquí elige los sorteos en los que se vende (uno o varios).
export default function DateSelectionModal({
  isVisible,
  onClose,
  fechas,
  onGenerate,
  isLoading = false,
  cargandoFechas = false,
  mensajeVacio = 'No hay fechas disponibles.',
}) {
  const [selectedIds, setSelectedIds] = useState([]);

  // Limpia la selección al abrir
  useEffect(() => {
    if (isVisible) {
      setSelectedIds([]);
    }
  }, [isVisible]);

  const toggleDate = id => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(itemId => itemId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleConfirm = () => {
    if (selectedIds.length === 0) {
      Alert.alert('Atención', 'Por favor selecciona al menos una fecha.');
      return;
    }
    onGenerate(selectedIds);
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Elegir fechas</Text>
            <TouchableOpacity onPress={onClose} disabled={isLoading}>
              <Ionicons name="close-circle-outline" size={28} color="black" />
            </TouchableOpacity>
          </View>

          {/* El modal se abre al instante; las fechas llegan después */}
          {cargandoFechas && (
            <View style={styles.estado}>
              <ActivityIndicator size="large" color={TEMA.verde} />
              <Text style={styles.estadoTexto}>Cargando fechas...</Text>
            </View>
          )}
          {!cargandoFechas && fechas.length === 0 && (
            <View style={styles.estado}>
              <Text style={styles.estadoTexto}>{mensajeVacio}</Text>
            </View>
          )}

          <View style={styles.datesContainer}>
            {fechas.map(item => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.dateButton,
                    isSelected && styles.dateButtonSelected,
                  ]}
                  onPress={() => toggleDate(item.id)}>
                  <Text
                    style={[
                      styles.dateText,
                      isSelected && styles.dateTextSelected,
                    ]}>
                    {item.fecha}
                  </Text>
                  {isSelected && (
                    <View style={styles.checkIcon}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color="white"
                      />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[
              styles.qrButton,
              selectedIds.length === 0 && styles.qrButtonDisabled,
            ]}
            onPress={handleConfirm}
            disabled={selectedIds.length === 0 || isLoading}>
            {isLoading ? (
              <>
                <Text style={styles.qrButtonText}>Cargando...</Text>
                <ActivityIndicator
                  size="small"
                  color="white"
                  style={{marginLeft: 10}}
                />
              </>
            ) : (
              <>
                <Text style={styles.qrButtonText}>Continuar</Text>
                <Ionicons
                  name="arrow-forward-circle-outline"
                  size={24}
                  color="white"
                  style={{marginLeft: 10}}
                />
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
  },
  modalTitle: {fontSize: 18, fontWeight: 'bold'},
  estado: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  estadoTexto: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
    textAlign: 'center',
  },
  datesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  dateButton: {
    width: '48%',
    paddingVertical: 12,
    paddingHorizontal: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    position: 'relative',
  },
  dateButtonSelected: {
    backgroundColor: TEMA.verde,
    borderColor: TEMA.verde,
  },
  dateText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
    textAlign: 'center',
  },
  dateTextSelected: {color: 'white'},
  checkIcon: {
    position: 'absolute',
    top: 2,
    right: 2,
  },
  qrButton: {
    backgroundColor: TEMA.verde,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: 8,
    minHeight: 50,
  },
  qrButtonDisabled: {
    backgroundColor: '#ccc',
  },
  qrButtonText: {color: 'white', fontSize: 18, fontWeight: 'bold'},
});
