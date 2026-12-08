import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useRoute} from '@react-navigation/native';
import PronosticosHeader from '../components/PronosticosHeader';
// Plantillas para tachar números (diseño de app-plantillas de lottopay). El
// agente no las usa: solo vende automáticos. Se quedan para cuando lleguen las
// plantillas del cliente (QR).
// import LotteryGameSelector from '../components/LotteryGameSelector';
// import TrisSelector from '../components/TrisSelector';
import JugarAgente from '../agente/JugarAgente';
import {AGENTE, LOGO_JUEGO} from '../constants';

// Venta automática con la pantalla de la app del agente de lottopay.
export default function PronosticosJugar() {
  const {juego, simulado = true} = useRoute().params;

  return (
    <View style={styles.container}>
      <PronosticosHeader
        titulo={juego.nombre}
        simulado={simulado}
        logo={LOGO_JUEGO[juego.codigo]}
      />
      <JugarAgente juego={juego} simulado={simulado} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: AGENTE.tertiary},
});
