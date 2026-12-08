import React, {useEffect, useMemo, useState} from 'react';
import {Alert, ScrollView, View} from 'react-native';
import {StackActions, useNavigation} from '@react-navigation/native';
import {APP_NAVIGATION} from '../../../constants';
import {useThermalPrinter} from '../../../hooks';
import {Money, Print} from '../../../utils';
import {obtenerSorteosApi, venderApi} from '../../../services/pronosticos';
import {AGENTE} from '../constants';
import {
  CODIGOS,
  TRIS_MODALIDADES,
  TRIS_MONTO_MINIMO,
  totalAutomatico,
  totalTris,
} from '../precios';
import FechasDisponibles from './FechasDisponibles';
import NumberSelector from './NumberSelector';
import PillSelector from './PillSelector';
import BetAmountControl from './BetAmountControl';
import FixedFooter from './FixedFooter';
import ActionOrLoadingModal from './ActionOrLoadingModal';

// Melate: "Tipo de juego" (lottopay Opciones.jsx → OPTIONS). Solo se ofrecen
// los extras que la API tiene activos.
const TIPOS_MELATE = [
  {
    id: 1,
    label: 'Melate Sencillo',
    value: {revancha: false, revanchita: false},
  },
  {
    id: 2,
    label: 'Melate con Revancha',
    value: {revancha: true, revanchita: false},
  },
  {
    id: 3,
    label: 'Melate con Revancha y Revanchita',
    value: {revancha: true, revanchita: true},
  },
];

// Melate/Chispazo: "Modalidad" = cuántos números lleva cada apuesta
// (Tradicional = el mínimo; Múltiple de N = más números, C(N, mínimo) apuestas).
function modalidadesDe(juego) {
  const modalidades = [];
  for (let n = juego.min_numeros; n <= juego.max_numeros; n++) {
    modalidades.push({
      id: n,
      label: n === juego.min_numeros ? 'Tradicional' : `Múltiple de ${n}`,
    });
  }
  return modalidades;
}

const PILLS_TRIS = TRIS_MODALIDADES.map(m => ({id: m.valor, label: m.nombre}));

/**
 * Pantalla "Jugar" de la app del agente de lottopay (Home/components/Juegos/
 * components/Jugar): solo venta automática. Fechas → cantidad de apuestas →
 * tipo de juego (Melate) → modalidad → monto (Tris) → Confirmar.
 *
 * Diferencias con lottopay: la venta pasa por la API de Rym, revisa la
 * impresora antes, imprime cada boleto y luego muestra el boleto vendido (o la
 * lista si fueron varios sorteos) en vez de regresar al inicio.
 */
export default function JugarAgente({juego, simulado}) {
  const navigation = useNavigation();
  const thermalPrinter = useThermalPrinter();
  const esTris = juego.codigo === CODIGOS.TRIS;

  const [sorteos, setSorteos] = useState([]);
  const [cargandoSorteos, setCargandoSorteos] = useState(true);
  const [seleccionados, setSeleccionados] = useState([]);
  const [opciones, setOpciones] = useState({
    cantidad_combinaciones: 1,
    cantidad_numeros: juego.min_numeros,
    tipo: TIPOS_MELATE[0].id,
    modalidad: TRIS_MODALIDADES[0].valor,
    monto_apuesta: TRIS_MONTO_MINIMO,
  });
  const [modal, setModal] = useState({
    visible: false,
    isLoading: false,
    title: '',
    message: '',
  });
  const [submittingData, setSubmittingData] = useState(false);

  useEffect(() => {
    obtenerSorteosApi(juego.id)
      .then(lista => {
        if (lista.length === 0) {
          Alert.alert(
            'Mensaje',
            'No hay concursos disponibles para este juego.',
            [{text: 'OK', onPress: () => navigation.goBack()}],
          );
          return;
        }
        setSorteos(lista);
        setSeleccionados([lista[0].id]);
      })
      .catch(error =>
        Alert.alert('Error', error.message, [
          {text: 'OK', onPress: () => navigation.goBack()},
        ]),
      )
      .finally(() => setCargandoSorteos(false));
  }, [juego.id, navigation]);

  const tiposMelate = useMemo(() => {
    const codigos = (juego.extras || []).map(e => e.codigo);
    return TIPOS_MELATE.filter(
      t =>
        (!t.value.revancha || codigos.includes(CODIGOS.REVANCHA)) &&
        (!t.value.revanchita || codigos.includes(CODIGOS.REVANCHITA)),
    );
  }, [juego.extras]);

  const modalidadTris = TRIS_MODALIDADES.find(
    m => m.valor === opciones.modalidad,
  );
  const tipoMelate = TIPOS_MELATE.find(t => t.id === opciones.tipo).value;

  const totalPorSorteo = esTris
    ? totalTris(
        opciones.modalidad,
        opciones.monto_apuesta,
        opciones.cantidad_combinaciones,
      )
    : totalAutomatico(juego, {
        cantidad_numeros: opciones.cantidad_numeros,
        cantidad_combinaciones: opciones.cantidad_combinaciones,
        ...(juego.codigo === CODIGOS.MELATE ? tipoMelate : {}),
      });
  const finalTotal = totalPorSorteo * seleccionados.length;

  const cambiar = cambios => setOpciones(prev => ({...prev, ...cambios}));

  const opcionesVenta = () => {
    if (esTris) {
      return {
        modalidad: opciones.modalidad,
        monto_apuesta: opciones.monto_apuesta,
        ...(modalidadTris.directa
          ? {cantidad_combinaciones: opciones.cantidad_combinaciones}
          : {}),
      };
    }
    return {
      cantidad_numeros: opciones.cantidad_numeros,
      cantidad_combinaciones: opciones.cantidad_combinaciones,
      ...(juego.codigo === CODIGOS.MELATE ? tipoMelate : {}),
    };
  };

  const configModal = cambios => setModal(prev => ({...prev, ...cambios}));

  const handleSubmit = () => {
    if (submittingData || finalTotal <= 0) {
      return;
    }
    configModal({
      visible: true,
      isLoading: false,
      title: 'Confirmar compra',
      message:
        `¿Deseas confirmar la compra por ${Money(finalTotal)}?` +
        (simulado
          ? '\n\nSIMULACIÓN: no se cobra ni se registra en Pronósticos.'
          : ''),
    });
  };

  const impresoraLista = async () => {
    try {
      return Boolean(await thermalPrinter.isPrintingPossible());
    } catch ({message}) {
      // PRINTING_NOT_POSSIBLE: el hook ya mostró la alerta (sin impresora, BT apagado...)
      if (message !== 'PRINTING_NOT_POSSIBLE') {
        Alert.alert('Impresora', 'No se pudo conectar con la impresora.');
      }
      return false;
    }
  };

  const handleConfirm = async () => {
    if (submittingData) {
      return;
    }
    setSubmittingData(true);
    configModal({visible: false});

    if (!(await impresoraLista())) {
      setSubmittingData(false);
      return;
    }

    configModal({
      visible: true,
      isLoading: true,
      message: 'Procesando compra por favor, espera...',
    });
    try {
      const boletos = await venderApi({
        juego_id: juego.id,
        sorteos: seleccionados,
        tipo: 'automatica',
        opciones: opcionesVenta(),
      });

      for (const boleto of boletos) {
        if (boleto.estado === 'registrado') {
          await thermalPrinter.print(() => Print.boletoPronosticos(boleto));
        }
      }

      configModal({visible: false});
      // La pantalla se reemplaza por lo vendido: "atrás" regresa a Juegos.
      navigation.dispatch(
        boletos.length === 1
          ? StackActions.replace(APP_NAVIGATION.SCREENS.PRONOSTICOS_BOLETO, {
              id: boletos[0].id,
              simulado,
            })
          : StackActions.replace(APP_NAVIGATION.SCREENS.PRONOSTICOS_BOLETOS, {
              boletos,
              titulo: 'Venta registrada',
              simulado,
            }),
      );
    } catch (error) {
      setSubmittingData(false);
      configModal({visible: false, isLoading: false, message: ''});
      Alert.alert('Mensaje', error.message);
    }
  };

  return (
    <View style={{flex: 1, backgroundColor: AGENTE.tertiary}}>
      <FechasDisponibles
        sorteos={sorteos}
        seleccionados={seleccionados}
        onChange={setSeleccionados}
        cargando={cargandoSorteos}
        disabled={submittingData}
      />
      <ScrollView
        style={{marginTop: 20, marginHorizontal: 10}}
        contentContainerStyle={{paddingBottom: 90}}>
        <NumberSelector
          label="Cantidad de Apuestas"
          minNum={1}
          maxNum={juego.max_combinaciones}
          value={opciones.cantidad_combinaciones}
          onChange={value => cambiar({cantidad_combinaciones: value})}
          disabled={submittingData}
          listValue={
            esTris && !modalidadTris.directa
              ? modalidadTris.multiplicador
              : null
          }
        />
        {juego.codigo === CODIGOS.MELATE && tiposMelate.length > 1 && (
          <PillSelector
            label="Tipo de juego"
            data={tiposMelate}
            selectedValue={opciones.tipo}
            onSelected={item => cambiar({tipo: item.id})}
            disabled={submittingData}
          />
        )}
        <PillSelector
          label="Modalidad"
          data={esTris ? PILLS_TRIS : modalidadesDe(juego)}
          selectedValue={
            esTris ? opciones.modalidad : opciones.cantidad_numeros
          }
          onSelected={item =>
            cambiar(
              esTris
                ? {modalidad: item.id, cantidad_combinaciones: 1}
                : {cantidad_numeros: item.id, cantidad_combinaciones: 1},
            )
          }
          disabled={submittingData}
        />
        {esTris && (
          <BetAmountControl
            value={opciones.monto_apuesta}
            onChange={value => cambiar({monto_apuesta: value})}
            disabled={submittingData}
          />
        )}
      </ScrollView>
      <FixedFooter
        total={finalTotal}
        onConfirmar={handleSubmit}
        disabled={submittingData || cargandoSorteos}
      />
      <ActionOrLoadingModal
        visible={modal.visible}
        isLoading={modal.isLoading}
        title={modal.title}
        message={modal.message}
        onCancel={() => configModal({visible: false})}
        onDismiss={() => configModal({visible: false})}
        onConfirm={handleConfirm}
      />
    </View>
  );
}
