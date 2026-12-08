import React from 'react';
import {
  Dimensions,
  Image,
  Text,
  TouchableWithoutFeedback,
  View,
  StyleSheet,
} from 'react-native';
import {Money, Moment} from '../../../utils';
import {AGENTE} from '../constants';

// lottopay: 170 fijo. En pantallas de 360 dp dos de 170 + márgenes no caben,
// así que se encoge lo necesario para que siempre queden dos por fila.
export const PRODUCTO_CARD_SIZE = Math.min(
  170,
  Math.floor((Dimensions.get('window').width - 30 - 20) / 2),
);

// "Faltan: 2 días 4h" / "3 horas 12m" / "5 minutos 30s" / "40 segundos",
// igual que useCountdown de lottopay, pero con la hora del servidor.
export function tiempoRestante(fecha, ahora) {
  // Moment interpreta la fecha en America/Mexico_City (hora de la API)
  const ms = Moment(fecha).valueOf() - ahora;
  if (ms <= 0) {
    return 'Sorteo terminado';
  }
  const totalSeconds = Math.floor(ms / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);

  if (totalDays > 0) {
    const h = totalHours % 24;
    return `${totalDays} día${totalDays !== 1 ? 's' : ''}${
      h > 0 ? ` ${h}h` : ''
    }`;
  }
  if (totalHours > 0) {
    const m = totalMinutes % 60;
    return `${totalHours} hora${totalHours !== 1 ? 's' : ''}${
      m > 0 ? ` ${m}m` : ''
    }`;
  }
  if (totalMinutes > 0) {
    const s = totalSeconds % 60;
    return `${totalMinutes} minuto${totalMinutes !== 1 ? 's' : ''}${
      s > 0 ? ` ${s}s` : ''
    }`;
  }
  return `${totalSeconds} segundo${totalSeconds !== 1 ? 's' : ''}`;
}

function CountdownTimer({fecha, ahora}) {
  const timeLeftString = tiempoRestante(fecha, ahora);
  const isFinished = timeLeftString === 'Sorteo terminado';

  return (
    <View style={styles.countdown}>
      <Text
        style={[
          styles.countdownText,
          {color: isFinished ? AGENTE.error : AGENTE.gris},
        ]}>
        {isFinished ? timeLeftString : `Faltan: ${timeLeftString}`}
      </Text>
    </View>
  );
}

// Portado de lottopay (Juegos/components/ProductoCard.jsx + CountdownTimer.jsx):
// logo, bolsa y cuenta regresiva al cierre del próximo sorteo. Sin la animación
// de entrada (ZoomIn de reanimated, que Rym no tiene).
export function ProductoCard({juego, logo, ahora, onPress}) {
  const proximo = juego.proximo_sorteo;

  return (
    <TouchableWithoutFeedback onPress={onPress}>
      <View style={[styles.card, {backgroundColor: AGENTE.itemBgcolor}]}>
        <View style={styles.imageContainer}>
          <Image source={logo} style={styles.image} resizeMode="contain" />
        </View>

        <Text style={[styles.name, {color: AGENTE.quaternary}]}>
          {Money(proximo?.bolsa || juego.bolsa)}
        </Text>
        {proximo && (
          <CountdownTimer fecha={proximo.fecha_cierre} ahora={ahora} />
        )}
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    width: PRODUCTO_CARD_SIZE,
    height: PRODUCTO_CARD_SIZE,
    margin: 5,
  },
  imageContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 10,
  },
  image: {
    width: 100,
    height: 100,
  },
  name: {
    textAlign: 'center',
    fontWeight: 'bold',
  },
  countdown: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },
  countdownText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
