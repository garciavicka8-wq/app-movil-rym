import React from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {TEMA} from '../constants';

const screenWidth = Dimensions.get('window').width;
// Dos tarjetas por fila: (ancho − 3 márgenes de 15) / 2
const cardWidth = (screenWidth - 15 * 3) / 2;

// Portado de lottopay (features/Home/components/LotteryCard.tsx). El logo va
// dentro de la app; sin logo se muestra el nombre del juego.
export default function LotteryCard({
  title,
  prizeAmount,
  timeRemaining,
  logo,
  color,
  onSelect,
}) {
  return (
    <Pressable
      onPress={onSelect}
      style={({pressed}) => [
        styles.cardContainer,
        {opacity: pressed ? 0.85 : 1.0},
      ]}
      android_ripple={{color: '#444'}}>
      <View style={styles.cardContent}>
        <View style={styles.iconArea}>
          {logo ? (
            <Image
              source={logo}
              style={styles.logoImage}
              resizeMode="contain"
            />
          ) : (
            <Text style={[styles.titleFallback, {color}]}>{title}</Text>
          )}
        </View>

        <Text style={styles.prizeText}>{prizeAmount}</Text>
        <Text style={styles.timeText}>
          {timeRemaining ? `Faltan: ${timeRemaining}` : 'Sin sorteos abiertos'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    width: cardWidth,
    marginRight: 15,
    marginBottom: 15,
    borderRadius: 15,
    overflow: 'hidden',
  },
  cardContent: {
    backgroundColor: TEMA.tarjeta,
    borderRadius: 15,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    aspectRatio: 1,
    width: '100%',
  },
  iconArea: {
    height: '40%',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
    width: '100%',
  },
  logoImage: {
    width: 80,
    height: 80,
  },
  titleFallback: {
    fontSize: 28,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  prizeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 5,
  },
  timeText: {
    color: TEMA.textoSecundario,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 5,
  },
});
