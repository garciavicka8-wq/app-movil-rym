import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {APP_NAVIGATION} from '../../../constants';
import {Moment} from '../../../utils';
import {obtenerBoletosApi} from '../../../services/pronosticos';
import PronosticosHeader from '../components/PronosticosHeader';
import BoletoCard from '../components/BoletoCard';
import {TEMA, dinero} from '../constants';

// Dos usos:
//  - Mis boletos: los del día, con flechas para cambiar de fecha.
//  - Venta registrada: recibe `boletos` recién vendidos (uno por sorteo).
export default function PronosticosBoletos() {
  const navigation = useNavigation();
  const {boletos: vendidos, titulo, simulado = true} = useRoute().params || {};
  const [fecha, setFecha] = useState(Moment().format('YYYY-MM-DD'));
  const [boletos, setBoletos] = useState(vendidos || []);
  const [cargando, setCargando] = useState(!vendidos);
  const [error, setError] = useState(null);

  // Se recarga al volver del detalle (ej. después de cancelar)
  useFocusEffect(
    useCallback(() => {
      if (vendidos) {
        return;
      }
      setCargando(true);
      setError(null);
      obtenerBoletosApi(fecha)
        .then(setBoletos)
        .catch(e => setError(e.message))
        .finally(() => setCargando(false));
    }, [fecha, vendidos]),
  );

  const moverFecha = dias =>
    setFecha(Moment(fecha).add(dias, 'days').format('YYYY-MM-DD'));
  const esHoy = fecha === Moment().format('YYYY-MM-DD');
  const total = boletos
    .filter(b => b.estado === 'registrado')
    .reduce((acc, b) => acc + Number(b.total), 0);

  return (
    <View style={styles.container}>
      <PronosticosHeader titulo={titulo || 'Mis boletos'} simulado={simulado} />

      {!vendidos && (
        <View style={styles.fechaRow}>
          <TouchableOpacity
            onPress={() => moverFecha(-1)}
            style={styles.flecha}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.fechaTexto}>
            {esHoy ? 'Hoy' : Moment(fecha).format('ddd DD MMM YYYY')}
          </Text>
          <TouchableOpacity
            onPress={() => moverFecha(1)}
            style={styles.flecha}
            disabled={esHoy}>
            <Ionicons
              name="chevron-forward"
              size={28}
              color={esHoy ? '#334155' : '#fff'}
            />
          </TouchableOpacity>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.lista}>
        {cargando && (
          <ActivityIndicator
            size="large"
            color={TEMA.verde}
            style={{marginTop: 30}}
          />
        )}
        {!cargando && error && <Text style={styles.vacio}>{error}</Text>}
        {!cargando && !error && boletos.length === 0 && (
          <Text style={styles.vacio}>No hay boletos en esta fecha.</Text>
        )}
        {!cargando &&
          !error &&
          boletos.map(boleto => (
            <BoletoCard
              key={boleto.id}
              boleto={boleto}
              onPress={() =>
                navigation.navigate(APP_NAVIGATION.SCREENS.PRONOSTICOS_BOLETO, {
                  id: boleto.id,
                  simulado,
                })
              }
            />
          ))}
      </ScrollView>

      {boletos.length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.footerTexto}>
            {boletos.length} {boletos.length === 1 ? 'boleto' : 'boletos'} ·
            Registrados {dinero(total)}
          </Text>
          {vendidos && (
            <TouchableOpacity
              style={styles.boton}
              onPress={() => navigation.goBack()}>
              <Text style={styles.botonTexto}>Seguir vendiendo</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: TEMA.fondo},
  fechaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  flecha: {padding: 5},
  fechaTexto: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  lista: {padding: 15, paddingBottom: 30},
  vacio: {
    color: TEMA.textoSecundario,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 30,
  },
  footer: {backgroundColor: TEMA.barraInferior, padding: 15},
  footerTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  boton: {
    backgroundColor: TEMA.verde,
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  botonTexto: {color: '#fff', fontSize: 20, fontWeight: 'bold'},
});
