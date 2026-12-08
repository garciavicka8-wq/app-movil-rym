import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Alert, ScrollView, StyleSheet, View} from 'react-native';
import {uuid} from '../../../utils';
import {COLOR_JUEGO, LOGO_JUEGO, TEMA} from '../constants';
import {CODIGOS, numerosAlAzar, precioJugada} from '../precios';
import useScribbleSound from '../hooks/useScribbleSound';
import useVentaPronosticos from '../hooks/useVentaPronosticos';
import TemplateHeader from './TemplateHeader';
import TemplateBody from './TemplateBody';
import TemplateFooter from './TemplateFooter';
import PlaySummary from './PlaySummary';
import ActionFooter from './ActionFooter';
import JugadaAgregadaFab from './JugadaAgregadaFab';

const AVISO_MS = 4000;

// Portado de lottopay (components/LotteryGameSelector/index.tsx) para Melate y
// Chispazo. Mismo tablero y mismas reglas; "Continuar" ya no guarda una
// plantilla con nombre, sino que vende (useVentaPronosticos).
//
// Agregados respecto a lottopay: botón "Al azar", tope de jugadas por boleto
// (max_combinaciones de la API) y Revanchita fuera cuando se juegan más
// números de los que admite.
export default function LotteryGameSelector({juego, simulado}) {
  const productVariants = useMemo(() => juego.extras || [], [juego.extras]);
  const productMinNumberSelect = juego.min_numeros;
  const templateColor = COLOR_JUEGO[juego.codigo] || TEMA.verde;

  const scrollViewRef = useRef(null);
  const reproducirTachon = useScribbleSound();
  const venta = useVentaPronosticos(juego, simulado);
  const [selectedNumbers, setSelectedNumbers] = useState([]);
  const [selectedVariants, setSelectedVariants] = useState([]);
  const [numbersQuantity, setNumbersQuantity] = useState(
    productMinNumberSelect,
  );
  const [jugadas, setJugadas] = useState([]);

  // Aviso "Jugada agregada ↓": se oculta solo, al tocarlo o al ver la lista
  const [avisoJugada, setAvisoJugada] = useState(false);
  const avisoTimer = useRef(null);
  const resumenY = useRef(Number.MAX_SAFE_INTEGER);

  useEffect(() => () => clearTimeout(avisoTimer.current), []);

  const ocultarAviso = () => {
    clearTimeout(avisoTimer.current);
    setAvisoJugada(false);
  };

  const mostrarAviso = () => {
    clearTimeout(avisoTimer.current);
    setAvisoJugada(true);
    avisoTimer.current = setTimeout(() => setAvisoJugada(false), AVISO_MS);
  };

  const handleScroll = ({nativeEvent}) => {
    const visibleHasta =
      nativeEvent.contentOffset.y + nativeEvent.layoutMeasurement.height;
    if (avisoJugada && visibleHasta >= resumenY.current + 60) {
      ocultarAviso();
    }
  };

  const irAJugadas = () => {
    ocultarAviso();
    scrollViewRef.current?.scrollToEnd({animated: true});
  };

  // Logo según extras: Revanchita > Revancha > juego (con su animación de campana)
  const currentLogo = useMemo(() => {
    if (
      selectedVariants.includes(1) &&
      LOGO_JUEGO[productVariants[1]?.codigo]
    ) {
      return LOGO_JUEGO[productVariants[1].codigo];
    }
    if (
      selectedVariants.includes(0) &&
      LOGO_JUEGO[productVariants[0]?.codigo]
    ) {
      return LOGO_JUEGO[productVariants[0].codigo];
    }
    return LOGO_JUEGO[juego.codigo] || null;
  }, [selectedVariants, productVariants, juego.codigo]);

  // Quita los extras que no admiten esa cantidad de números (Revanchita: 6)
  const variantesValidas = (variantes, cantidad) =>
    variantes.filter(
      idx =>
        !productVariants[idx]?.max_numeros ||
        cantidad <= productVariants[idx].max_numeros,
    );

  const handleSelectNumber = (num, prevNumber) => {
    if (num !== prevNumber) {
      reproducirTachon();
      setNumbersQuantity(num);
      setSelectedNumbers([]);
      setSelectedVariants(actuales => variantesValidas(actuales, num));
    }
  };

  const handleToggleTemplateSelectNumber = num => {
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== num));
    } else if (selectedNumbers.length < numbersQuantity) {
      reproducirTachon();
      setSelectedNumbers([...selectedNumbers, num]);
    }
  };

  const handleAlAzar = () => {
    reproducirTachon();
    setSelectedNumbers(
      numerosAlAzar(numbersQuantity, juego.numero_min, juego.numero_max),
    );
  };

  const handleToggleVariant = index => {
    const nuevasVariantes = [...selectedVariants];
    if (nuevasVariantes.includes(index)) {
      const filtrado = nuevasVariantes.filter(i => i !== index);
      // Quitar Revancha quita también Revanchita
      setSelectedVariants(
        index === 0 && nuevasVariantes.includes(1) ? [] : filtrado,
      );
    } else {
      if (index === 1 && !nuevasVariantes.includes(0)) {
        Alert.alert(
          'Atención',
          `Para jugar ${productVariants[1].nombre} debes jugar ${productVariants[0].nombre} primero.`,
        );
        return;
      }
      reproducirTachon();
      setSelectedVariants([...nuevasVariantes, index]);
    }
  };

  // Cálculo de precio DINÁMICO: (juego + extras) × combinaciones
  const precioActual = useMemo(
    () =>
      precioJugada(
        juego,
        numbersQuantity,
        selectedVariants.map(idx => productVariants[idx]),
      ),
    [juego, numbersQuantity, selectedVariants, productVariants],
  );

  const handleAddJugada = () => {
    if (selectedNumbers.length !== numbersQuantity) {
      Alert.alert(
        'Faltan números',
        `Debes seleccionar exactamente ${numbersQuantity} números.`,
      );
      return;
    }
    if (jugadas.length >= juego.max_combinaciones) {
      Alert.alert(
        'Boleto lleno',
        `Un boleto admite hasta ${juego.max_combinaciones} jugadas.`,
      );
      return;
    }

    // Misma combinación = misma jugada, aunque cambien los extras (la API
    // también la rechaza). Para agregar Revancha se edita la jugada existente.
    const numeros = [...selectedNumbers].sort((a, b) => a - b);
    const repetida = jugadas.findIndex(
      j => j.numeros.join(',') === numeros.join(','),
    );
    if (repetida >= 0) {
      Alert.alert(
        'Jugada repetida',
        `Esos números ya están en la jugada ${String.fromCharCode(
          65 + repetida,
        )}. ` + 'Si quieres agregarle Revancha o Revanchita, edita esa jugada.',
      );
      return;
    }

    const nuevaJugada = {
      id: uuid(),
      numeros,
      modos_juego: selectedVariants
        .map(idx => productVariants[idx]?.codigo)
        .filter(c => c !== undefined),
      precio: precioActual,
    };

    setJugadas([...jugadas, nuevaJugada]);
    setSelectedNumbers([]);
    setSelectedVariants([]);
    mostrarAviso();
  };

  const handleDeleteJugada = idToDelete => {
    Alert.alert('Eliminar jugada', '¿Quieres quitar esta fila de tu boleto?', [
      {text: 'Cancelar', style: 'cancel'},
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () =>
          setJugadas(actuales => actuales.filter(j => j.id !== idToDelete)),
      },
    ]);
  };

  // Editar: "sube" la jugada al tablero y la quita de la lista
  const handleEditJugada = jugada => {
    if (selectedNumbers.length > 0) {
      Alert.alert(
        'Tablero ocupado',
        'Tienes números seleccionados arriba. Termina de agregarlos o límpialos antes de editar otra jugada.',
      );
      return;
    }

    setSelectedNumbers(jugada.numeros.map(Number));
    setSelectedVariants(
      jugada.modos_juego
        .map(codigo => productVariants.findIndex(v => v.codigo === codigo))
        .filter(i => i >= 0),
    );
    setJugadas(actuales => actuales.filter(j => j.id !== jugada.id));
    setNumbersQuantity(jugada.numeros.length);
  };

  const resetGame = () => {
    setSelectedNumbers([]);
    setNumbersQuantity(productMinNumberSelect);
    setSelectedVariants([]);
    setJugadas([]);
  };

  const totalCarrito = useMemo(
    () => jugadas.reduce((a, b) => a + b.precio, 0),
    [jugadas],
  );

  const handleContinuePress = () => {
    if (jugadas.length === 0 || venta.cargandoSorteos) {
      return;
    }
    venta.iniciar({
      tipo: 'manual',
      jugadas: jugadas.map(j => ({
        numeros: j.numeros,
        revancha: j.modos_juego.includes(CODIGOS.REVANCHA),
        revanchita: j.modos_juego.includes(CODIGOS.REVANCHITA),
      })),
      totalPorSorteo: totalCarrito,
      onVendido: resetGame,
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        onScroll={handleScroll}
        scrollEventThrottle={100}
        contentContainerStyle={{paddingBottom: 100}}>
        <View style={styles.gameTemplate}>
          <TemplateHeader
            productName={juego.nombre}
            minNumberSelect={productMinNumberSelect}
            maxNumberSelect={juego.max_numeros}
            logo={currentLogo}
            templateGameColor={templateColor}
            onSelectNumber={handleSelectNumber}
            currentSelectedQuantity={numbersQuantity}
          />
          <TemplateBody
            numbersQuantity={numbersQuantity}
            productTemplateMinNumber={juego.numero_min}
            productTemplateMaxNumber={juego.numero_max}
            productVariants={productVariants}
            templateGameColor={templateColor}
            templateSelectedNumbers={selectedNumbers}
            onToggleTemplateSelectNumber={handleToggleTemplateSelectNumber}
            selectedVariants={selectedVariants}
            onToggleVariant={handleToggleVariant}
            onAlAzar={handleAlAzar}
          />
          <TemplateFooter
            templateGameColor={templateColor}
            disabledButton={selectedNumbers.length !== numbersQuantity}
            totalToPay={precioActual}
            onButtonPress={handleAddJugada}
          />
        </View>
        <View onLayout={e => (resumenY.current = e.nativeEvent.layout.y)}>
          <PlaySummary
            jugadas={jugadas}
            onDelete={handleDeleteJugada}
            onEdit={handleEditJugada}
          />
        </View>
      </ScrollView>
      <JugadaAgregadaFab visible={avisoJugada} onPress={irAJugadas} />
      <ActionFooter
        total={totalCarrito}
        onPress={handleContinuePress}
        disabled={venta.cargandoSorteos}
      />
      {venta.modales}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TEMA.fondo,
  },
  gameTemplate: {
    marginHorizontal: '2.5%',
  },
});
