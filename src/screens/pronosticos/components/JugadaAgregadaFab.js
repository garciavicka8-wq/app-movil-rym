import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {TEMA} from '../constants';

// Aviso flotante "Jugada agregada ↓" al agregar una jugada: centrado, encima de
// la barra de "Continuar". Al tocarlo baja a "Tus Jugadas". La visibilidad la
// controla LotteryGameSelector (se oculta solo, al tocarlo o al ver la lista).
export default function JugadaAgregadaFab({visible, onPress}) {
  const insets = useSafeAreaInsets();
  const aparicion = useRef(new Animated.Value(0)).current;
  const rebote = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(aparicion, {
      toValue: visible ? 1 : 0,
      duration: 200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [visible, aparicion]);

  // Rebote de la flecha mientras está visible
  useEffect(() => {
    if (!visible) {
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(rebote, {
          toValue: 4,
          duration: 350,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(rebote, {
          toValue: 0,
          duration: 350,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [visible, rebote]);

  return (
    <Animated.View
      pointerEvents={visible ? 'box-none' : 'none'}
      style={[
        styles.contenedor,
        {
          bottom: insets.bottom + 100,
          opacity: aparicion,
          transform: [
            {
              translateY: aparicion.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              }),
            },
          ],
        },
      ]}>
      <TouchableOpacity
        style={styles.boton}
        onPress={onPress}
        activeOpacity={0.85}>
        <Text style={styles.texto}>Jugada agregada</Text>
        <Animated.View style={{transform: [{translateY: rebote}]}}>
          <Ionicons name="arrow-down" size={20} color="#fff" />
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: TEMA.verde,
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 20,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  texto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
});
