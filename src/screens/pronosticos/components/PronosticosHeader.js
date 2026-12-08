import React from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import {Appbar} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import CustomStatusBar from '../../../components/CustomStatusBar';
import {TEMA} from '../constants';

// Header de las pantallas de Pronósticos, mismo estilo que JugarTickets.
// (subtitle de Appbar.Content no se ve en el tema MD3: va como nodo en title)
// `logo`: el del juego antes del nombre, como HeaderGameLogo de lottopay.
export default function PronosticosHeader({titulo, simulado = true, logo}) {
  const navigation = useNavigation();

  return (
    <>
      <CustomStatusBar color="darkBackground" />
      <Appbar.Header style={styles.appBar}>
        <Appbar.BackAction color="white" onPress={() => navigation.goBack()} />
        {logo ? (
          <View style={styles.logoContainer}>
            <Image source={logo} style={styles.logo} resizeMode="contain" />
          </View>
        ) : null}
        <Appbar.Content
          title={
            <View>
              <Text style={styles.titulo}>{titulo}</Text>
              {simulado && (
                <Text style={styles.simulacion}>SIMULACIÓN — SIN VALOR</Text>
              )}
            </View>
          }
        />
      </Appbar.Header>
    </>
  );
}

const styles = StyleSheet.create({
  appBar: {
    backgroundColor: TEMA.fondo,
    elevation: 5,
  },
  logoContainer: {
    marginRight: 10,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 50,
    padding: 5,
  },
  logo: {
    width: 35,
    height: 35,
  },
  titulo: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  simulacion: {
    color: TEMA.ambar,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginTop: 2,
  },
});
