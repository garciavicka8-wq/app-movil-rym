import React, {useRef, useState} from 'react';
import {Alert} from 'react-native';
import {StackActions, useNavigation} from '@react-navigation/native';
import {APP_NAVIGATION} from '../../../constants';
import {useThermalPrinter} from '../../../hooks';
import {Moment, Print} from '../../../utils';
import {obtenerSorteosApi, venderApi} from '../../../services/pronosticos';
import DateSelectionModal from '../components/DateSelectionModal';
import ConfirmModal from '../components/ConfirmModal';
import {dinero} from '../constants';

/**
 * "Continuar" de la plantilla: elegir sorteos (DateSelectionModal) → confirmar
 * (ConfirmModal) → revisar impresora → vender → imprimir cada boleto → boleto
 * vendido (o lista, si fueron varios). Un boleto por sorteo; el total por sorteo es el de la
 * plantilla.
 *
 * iniciar({tipo, jugadas | opciones, totalPorSorteo, onVendido})
 */
export default function useVentaPronosticos(juego, simulado = true) {
  const navigation = useNavigation();
  const thermalPrinter = useThermalPrinter();
  const venta = useRef(null);
  const [fechas, setFechas] = useState([]);
  const [cargandoSorteos, setCargandoSorteos] = useState(false);
  const [modalFechas, setModalFechas] = useState(false);
  const [confirmacion, setConfirmacion] = useState(null);
  const [vendiendo, setVendiendo] = useState(false);

  // Cada apertura del modal tiene su número; si el agente cierra y vuelve a
  // abrir mientras carga, la respuesta vieja se ignora.
  const solicitud = useRef(0);

  const iniciar = async datos => {
    venta.current = datos;
    const actual = ++solicitud.current;
    setFechas([]);
    setCargandoSorteos(true);
    setModalFechas(true); // se abre al instante con "Cargando fechas..."
    try {
      const sorteos = await obtenerSorteosApi(juego.id);
      if (actual !== solicitud.current) {
        return;
      }
      setFechas(
        sorteos.map(s => ({
          id: s.id,
          fecha: `${Moment(s.fecha_cierre).format(
            'ddd DD MMM · HH:mm',
          )}\nSorteo ${s.numero_sorteo}`,
        })),
      );
    } catch (error) {
      if (actual === solicitud.current) {
        setModalFechas(false);
        Alert.alert('Error', error.message);
      }
    } finally {
      if (actual === solicitud.current) {
        setCargandoSorteos(false);
      }
    }
  };

  const cerrarFechas = () => {
    solicitud.current++;
    setCargandoSorteos(false);
    setModalFechas(false);
  };

  const elegirSorteos = ids => {
    setModalFechas(false);
    setConfirmacion({
      sorteos: ids,
      total: venta.current.totalPorSorteo * ids.length,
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

  const vender = async () => {
    const datos = venta.current;
    const {sorteos} = confirmacion;

    setVendiendo(true);
    if (!(await impresoraLista())) {
      setVendiendo(false);
      setConfirmacion(null);
      return;
    }

    try {
      const boletos = await venderApi({
        juego_id: juego.id,
        sorteos,
        tipo: datos.tipo,
        jugadas: datos.jugadas,
        opciones: datos.opciones,
      });

      for (const boleto of boletos) {
        if (boleto.estado === 'registrado') {
          await thermalPrinter.print(() => Print.boletoPronosticos(boleto));
        }
      }

      setConfirmacion(null);
      datos.onVendido?.();
      // La plantilla se reemplaza por el resultado: "atrás" regresa directo al
      // menú de juegos. Un sorteo → su boleto; varios → la lista de lo vendido.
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
      Alert.alert('No se pudo vender', error.message);
    } finally {
      setVendiendo(false);
    }
  };

  const modales = (
    <>
      <DateSelectionModal
        isVisible={modalFechas}
        onClose={cerrarFechas}
        fechas={fechas}
        onGenerate={elegirSorteos}
        cargandoFechas={cargandoSorteos}
        mensajeVacio={`No hay sorteos abiertos de ${juego.nombre}.`}
      />
      <ConfirmModal
        isVisible={confirmacion !== null}
        onClose={() => setConfirmacion(null)}
        onConfirm={vender}
        title="¿Confirmas la venta?"
        message={
          confirmacion
            ? `${confirmacion.sorteos.length} ${
                confirmacion.sorteos.length === 1 ? 'boleto' : 'boletos'
              } de ${juego.nombre} por ${dinero(confirmacion.total)}.` +
              (simulado
                ? '\n\nSIMULACIÓN: no se cobra ni se registra en Pronósticos.'
                : '')
            : ''
        }
        confirmText="Vender"
        isLoading={vendiendo}
      />
    </>
  );

  return {iniciar, cargandoSorteos, modales};
}
