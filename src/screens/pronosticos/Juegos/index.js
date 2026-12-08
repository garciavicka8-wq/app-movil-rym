import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {APP_NAVIGATION} from '../../../constants';
import {useServerClock} from '../../../hooks';
import {obtenerJuegosApi} from '../../../services/pronosticos';
import PronosticosHeader from '../components/PronosticosHeader';
// Tarjeta de app-plantillas de lottopay; el agente usa ProductoCard.
// import LotteryCard from '../components/LotteryCard';
import {ProductoCard} from '../agente/ProductoCard';
import {AGENTE, LOGO_JUEGO, TEMA} from '../constants';

// Elegir juego: lista "Juegos" de la app del agente de lottopay
// (Home/components/Juegos), dos tarjetas por fila.
export default function PronosticosJuegos() {
  const navigation = useNavigation();
  const {simulado = true} = useRoute().params || {};
  const ahora = useServerClock();
  const [juegos, setJuegos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    obtenerJuegosApi()
      .then(setJuegos)
      .catch(e => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const contenido = () => {
    if (cargando) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={AGENTE.primary} />
          <Text style={styles.loadingText}>Cargando juegos...</Text>
        </View>
      );
    }
    if (error) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
          <Text style={styles.subErrorText}>Por favor, intenta de nuevo.</Text>
        </View>
      );
    }
    return (
      <FlatList
        ListHeaderComponent={<Text style={styles.header}>Juegos</Text>}
        ListEmptyComponent={
          <Text style={styles.errorText}>No hay juegos disponibles.</Text>
        }
        style={{flex: 1}}
        contentContainerStyle={styles.listContent}
        numColumns={2}
        data={juegos}
        keyExtractor={item => item.id.toString()}
        renderItem={({item}) => (
          <ProductoCard
            juego={item}
            logo={LOGO_JUEGO[item.codigo]}
            ahora={ahora}
            onPress={() =>
              navigation.navigate(APP_NAVIGATION.SCREENS.PRONOSTICOS_JUGAR, {
                juego: item,
                simulado,
              })
            }
          />
        )}
      />
    );
  };

  return (
    <View style={styles.container}>
      <PronosticosHeader titulo="Pronósticos" simulado={simulado} />
      {contenido()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: AGENTE.tertiary},
  // lottopay: H5 (Righteous, 22) — la fuente no existe en Rym
  header: {
    marginHorizontal: 15,
    marginBottom: 20,
    marginTop: 15,
    color: AGENTE.quaternary,
    fontSize: 22,
    fontWeight: '600',
  },
  listContent: {
    marginHorizontal: 15,
    marginBottom: 20,
    paddingBottom: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {marginTop: 10, color: AGENTE.primary, fontSize: 16},
  errorText: {
    color: TEMA.rojo,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  subErrorText: {
    color: TEMA.textoSecundario,
    fontSize: 14,
    textAlign: 'center',
  },
});
