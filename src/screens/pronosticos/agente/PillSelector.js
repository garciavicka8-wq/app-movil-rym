import React from 'react';
import {View, TouchableOpacity, Text, StyleSheet} from 'react-native';
import {AGENTE} from '../constants';

// Portado de lottopay (app-react-native/src/components/PillSelector.jsx):
// píldoras de selección única que se acomodan en varias filas. Cambio: es
// controlado (`selectedValue`); la pantalla fija el valor inicial en su
// estado en vez de esperar el onSelected del montaje.
export default function PillSelector({
  label,
  data,
  onSelected,
  selectedValue,
  keyExtractorField = 'id',
  labelExtractorField = 'label',
  disabled = false,
}) {
  const handlePillPress = item => {
    const value = item[keyExtractorField];
    if (disabled || value === selectedValue) {
      return;
    }
    onSelected(item);
  };

  return (
    <View style={styles.container}>
      {label ? (
        <Text style={[styles.label, {color: '#fff'}]}>{label}</Text>
      ) : null}

      <View style={styles.pillContainer}>
        {data.map(item => {
          const value = item[keyExtractorField];
          const isSelected = value === selectedValue;

          const pillStyles = [
            styles.pillBase,
            {borderColor: AGENTE.primary},
            isSelected && {backgroundColor: AGENTE.primary},
          ];

          const textStyles = [
            styles.pillText,
            {color: AGENTE.primary},
            isSelected && {color: AGENTE.onPrimary},
          ];

          return (
            <TouchableOpacity
              key={value.toString()}
              style={pillStyles}
              onPress={() => handlePillPress(item)}
              activeOpacity={0.7}>
              <Text style={textStyles}>{item[labelExtractorField]}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    width: '100%',
    paddingHorizontal: 15,
  },
  pillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginRight: -10,
    marginBottom: -10,
  },
  pillBase: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1.5,
    marginRight: 10,
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
});
