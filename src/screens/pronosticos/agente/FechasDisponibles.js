import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {Moment} from '../../../utils';
import {AGENTE} from '../constants';

// Portado de lottopay (Jugar/components/FechasDisponibles.jsx): fichas de los
// próximos sorteos; la primera llega marcada (la pantalla la elige al cargar)
// y no se puede desmarcar la última que queda.
export default function FechasDisponibles({
  sorteos,
  seleccionados,
  onChange,
  cargando = false,
  disabled = false,
}) {
  const handlePress = id => {
    if (disabled) {
      return;
    }
    if (seleccionados.includes(id)) {
      if (seleccionados.length === 1) {
        return;
      }
      onChange(seleccionados.filter(itemId => itemId !== id));
    } else {
      onChange([...seleccionados, id]);
    }
  };

  return (
    <View style={{marginTop: 10}}>
      <Text style={styles.titulo}>Elige una o varias fechas</Text>
      {cargando ? (
        <ActivityIndicator
          color={AGENTE.primary}
          style={{marginTop: 20, alignSelf: 'flex-start', marginLeft: 25}}
        />
      ) : (
        <ScrollView
          horizontal
          style={{
            display: 'flex',
            flexDirection: 'row',
            marginLeft: 25,
            marginTop: 20,
          }}>
          {sorteos.map((item, index) => (
            <ConcursoItem
              key={item.id}
              sorteo={item}
              selected={seleccionados.includes(item.id)}
              isLastItem={index === sorteos.length - 1}
              onPress={() => handlePress(item.id)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function ConcursoItem({sorteo, selected, isLastItem, onPress}) {
  const color = selected ? 'white' : AGENTE.primary;
  const fecha = Moment(sorteo.fecha_cierre);

  return (
    <TouchableWithoutFeedback onPress={onPress}>
      <View
        style={{
          width: 70,
          borderRadius: 8,
          marginRight: !isLastItem ? 10 : 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          backgroundColor: selected ? AGENTE.primary : undefined,
          borderWidth: 1,
          borderColor: AGENTE.primary,
        }}>
        <Text style={{fontSize: 16, fontWeight: 'bold', color}}>
          {fecha.format('DD MMM')}
        </Text>
        <Text style={{fontSize: 14, color}}>{fecha.format('HH:mm')}</Text>
        <Text style={{fontSize: 14, color}}>{fecha.format('ddd')}</Text>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  // lottopay: H6 (Righteous, 18) — la fuente no existe en Rym
  titulo: {
    marginLeft: 20,
    color: AGENTE.quaternary,
    fontSize: 18,
    fontWeight: '600',
  },
});
