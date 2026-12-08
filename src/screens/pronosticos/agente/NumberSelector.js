import React from 'react';
import {View, StyleSheet, Text, TouchableOpacity} from 'react-native';
import {AGENTE} from '../constants';

// Portado de lottopay (app-react-native/src/components/NumberSelector.jsx).
// Cambio: es controlado (`value`) para que al cambiar de modalidad el círculo
// marcado vuelva a 1 junto con el total (en lottopay se quedaba marcado otro).
//
// Modo fijo (`listValue`): solo muestra ese número, sin poder cambiarlo
// (Tris Combo/Super: la cantidad la fija la modalidad).
const NumberSelector = ({
  minNum = 1,
  maxNum = 5,
  onChange,
  label,
  value = null,
  listValue = null,
  disabled = false,
}) => {
  const isFixedValueMode = listValue !== null && listValue !== undefined;

  const numbersToRender = isFixedValueMode
    ? [listValue]
    : Array.from({length: maxNum - minNum + 1}, (_, i) => minNum + i);

  const handleSelectNumber = num => {
    if (isFixedValueMode || disabled) {
      return;
    }
    onChange && onChange(num);
  };

  const renderNumberChip = num => {
    const isSelected = isFixedValueMode ? num === listValue : num === value;

    const chipStyles = [
      styles.chipCircle,
      {
        borderColor: AGENTE.primary,
        backgroundColor: isSelected ? AGENTE.primary : undefined,
      },
    ];

    const textStyles = [
      styles.chipText,
      {color: isSelected ? AGENTE.onPrimary : AGENTE.primary},
    ];

    return (
      <TouchableOpacity
        key={num}
        style={chipStyles}
        onPress={() => handleSelectNumber(num)}
        activeOpacity={0.7}
        disabled={isFixedValueMode}>
        <Text style={textStyles}>{num}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.outerContainer}>
      {label !== undefined && (
        <Text style={[styles.label, {color: AGENTE.onPrimary}]}>{label}</Text>
      )}
      <View style={styles.listContainer}>
        {numbersToRender.map(renderNumberChip)}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    width: '100%',
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    textAlign: 'center',
  },
  listContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  chipCircle: {
    width: 50,
    height: 50,
    borderRadius: 22.5,
    borderWidth: 1.5,
    marginRight: 8,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default NumberSelector;
