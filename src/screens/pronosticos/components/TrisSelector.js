import React, {useMemo, useState} from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {COLOR_JUEGO, LOGO_JUEGO, SCRIBBLE, TEMA} from '../constants';
import {TRIS_MODALIDADES, totalTris} from '../precios';
import useScribbleSound from '../hooks/useScribbleSound';
import useVentaPronosticos from '../hooks/useVentaPronosticos';
import TemplateHeader from './TemplateHeader';
import TemplateFooter from './TemplateFooter';

// Tris no existe en la app de plantillas de lottopay: esta pantalla se arma con
// las mismas piezas (barra de color, cuerpo blanco, opciones [ ] que se tachan,
// selector tachado como "Cantidad de números"). Solo venta automática: el
// sistema genera los dígitos según la modalidad.
const MONTOS = [1, 2, 3, 5, 10, 20];
const COMBINACIONES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function TrisSelector({juego, simulado}) {
  const color = COLOR_JUEGO[juego.codigo] || TEMA.verde;
  const reproducirTachon = useScribbleSound();
  const venta = useVentaPronosticos(juego, simulado);
  const [modalidad, setModalidad] = useState(null);
  const [monto, setMonto] = useState(MONTOS[0]);
  const [combinaciones, setCombinaciones] = useState(1);

  const seleccionada = TRIS_MODALIDADES.find(m => m.valor === modalidad);
  const total = useMemo(
    () => (modalidad ? totalTris(modalidad, monto, combinaciones) : 0),
    [modalidad, monto, combinaciones],
  );

  const tachar = setter => valor => {
    reproducirTachon();
    setter(valor);
  };

  const handleContinuar = () => {
    if (!seleccionada || venta.cargandoSorteos) {
      return;
    }
    venta.iniciar({
      tipo: 'automatica',
      opciones: {
        modalidad,
        monto_apuesta: monto,
        ...(seleccionada.directa
          ? {cantidad_combinaciones: combinaciones}
          : {}),
      },
      totalPorSorteo: total,
      onVendido: () => setModalidad(null),
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{paddingBottom: 30}}>
        <View style={styles.gameTemplate}>
          <TemplateHeader
            productName={juego.nombre}
            minNumberSelect={juego.min_numeros}
            maxNumberSelect={juego.max_numeros}
            logo={LOGO_JUEGO[juego.codigo]}
            templateGameColor={color}
            onSelectNumber={() => {}}
            currentSelectedQuantity={juego.min_numeros}
            ocultarSelector
          />
          <View style={styles.body}>
            <Text style={styles.instructionText}>Elige la modalidad</Text>
            <View style={styles.modalidades}>
              {TRIS_MODALIDADES.map(m => {
                const isChecked = modalidad === m.valor;
                return (
                  <TouchableOpacity
                    key={m.valor}
                    style={styles.optionRow}
                    onPress={() => tachar(setModalidad)(m.valor)}
                    activeOpacity={0.8}>
                    <View style={[styles.checkbox, {borderColor: color}]}>
                      {isChecked && (
                        <Image
                          source={SCRIBBLE}
                          style={styles.variantScribble}
                          resizeMode="contain"
                        />
                      )}
                    </View>
                    <Text style={styles.optionText}>{m.nombre}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {seleccionada?.directa && (
              <SelectorTachado
                etiqueta="Combinaciones"
                opciones={COMBINACIONES}
                valor={combinaciones}
                onSelect={tachar(setCombinaciones)}
              />
            )}
            <SelectorTachado
              etiqueta={
                seleccionada && !seleccionada.directa
                  ? `Monto (× ${seleccionada.multiplicador})`
                  : 'Monto por combinación'
              }
              opciones={MONTOS}
              valor={monto}
              onSelect={tachar(setMonto)}
              formato={v => `$${v}`}
            />
          </View>
          <TemplateFooter
            templateGameColor={color}
            disabledButton={!seleccionada}
            totalToPay={total}
            onButtonPress={handleContinuar}
            texto="Continuar"
          />
        </View>
      </ScrollView>
      {venta.modales}
    </View>
  );
}

// Mismo estilo que el selector "Cantidad de números" del encabezado
function SelectorTachado({
  etiqueta,
  opciones,
  valor,
  onSelect,
  formato = v => `${v < 10 ? '0' : ''}${v}`,
}) {
  return (
    <View style={styles.selectorArea}>
      <Text style={styles.selectorLabel}>{etiqueta}</Text>
      <View style={styles.selectorRow}>
        {opciones.map(opcion => (
          <TouchableOpacity
            key={opcion}
            style={styles.selectorBtn}
            onPress={() => onSelect(opcion)}>
            {valor === opcion && (
              <Image
                source={SCRIBBLE}
                style={styles.scribbleBg}
                resizeMode="stretch"
              />
            )}
            <Text style={styles.selectorText}>{formato(opcion)}</Text>
          </TouchableOpacity>
        ))}
      </View>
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
  body: {
    backgroundColor: '#fff',
    paddingBottom: 15,
  },
  instructionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 15,
    marginLeft: 15,
    marginBottom: 10,
  },
  modalidades: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
  },
  optionRow: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderWidth: 2,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  variantScribble: {
    position: 'absolute',
    width: '140%',
    height: '140%',
    opacity: 0.9,
  },
  optionText: {fontSize: 16, fontWeight: '600', color: '#000'},
  selectorArea: {paddingHorizontal: 20, marginTop: 5, marginBottom: 10},
  selectorLabel: {
    color: '#000',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  selectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 2,
    alignSelf: 'flex-start',
  },
  selectorBtn: {
    minWidth: 36,
    height: 36,
    margin: 1,
    paddingHorizontal: 2,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  scribbleBg: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.9,
  },
  selectorText: {color: '#000', fontWeight: 'bold', fontSize: 16, zIndex: 1},
});
