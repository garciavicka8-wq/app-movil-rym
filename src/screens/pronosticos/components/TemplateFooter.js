import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {dinero} from '../constants';

// Portado de lottopay (LotteryGameSelector/components/TemplateFooter.tsx).
export default function TemplateFooter({
  templateGameColor,
  totalToPay,
  disabledButton,
  onButtonPress,
  texto = 'Agregar jugada',
}) {
  return (
    <View
      style={[
        styles.actionContainer,
        {backgroundColor: templateGameColor || 'black'},
      ]}>
      <TouchableOpacity
        style={[
          styles.addButton,
          disabledButton && {borderColor: 'rgba(0,0,0,0.2)'},
        ]}
        onPress={onButtonPress}
        disabled={disabledButton}>
        <Text
          style={[
            styles.addButtonText,
            disabledButton && {color: 'rgba(0,0,0,0.2)'},
          ]}>
          {texto} {dinero(totalToPay)}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  actionContainer: {
    width: '100%',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  addButton: {
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#fff',
    paddingVertical: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
