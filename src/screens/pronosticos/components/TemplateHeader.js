import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SCRIBBLE, pad2} from '../constants';

// Portado de lottopay (LotteryGameSelector/components/TemplateHeader.tsx).
// La animación de "campana" del logo usaba reanimated; aquí es Animated de
// React Native con la misma secuencia y tiempos.
export default function TemplateHeader({
  productName,
  minNumberSelect,
  maxNumberSelect,
  onSelectNumber,
  logo,
  templateGameColor = '#eee',
  currentSelectedQuantity,
  ocultarSelector = false,
}) {
  const [selectedNumber, setSelectedNumber] = useState(minNumberSelect || 0);
  const selectNumberList = useMemo(() => {
    const arr = [];
    for (let i = minNumberSelect; i <= maxNumberSelect; i++) {
      arr.push(i);
    }
    return arr;
  }, [minNumberSelect, maxNumberSelect]);

  const rotation = useRef(new Animated.Value(0)).current;

  // Secuencia de "campana" cada vez que cambia el logo (Revancha/Revanchita):
  // derecha (15°) → izquierda (-10°) → derecha (5°) → centro con rebote.
  useEffect(() => {
    if (!logo) {
      return;
    }
    rotation.setValue(0);
    Animated.sequence([
      Animated.timing(rotation, {
        toValue: 15,
        duration: 150,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(rotation, {
        toValue: -10,
        duration: 150,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(rotation, {
        toValue: 5,
        duration: 150,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(rotation, {
        toValue: 0,
        duration: 250,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
    ]).start();
  }, [logo, rotation]);

  useEffect(() => {
    setSelectedNumber(currentSelectedQuantity);
    onSelectNumber(currentSelectedQuantity, currentSelectedQuantity);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSelectedQuantity]);

  const animatedStyle = {
    transform: [
      {
        rotateZ: rotation.interpolate({
          inputRange: [-360, 360],
          outputRange: ['-360deg', '360deg'],
        }),
      },
    ],
  };

  return (
    <View style={[styles.topBar, {backgroundColor: templateGameColor}]}>
      <View style={styles.logoArea}>
        <Animated.View style={[styles.logoContainer, animatedStyle]}>
          {logo ? (
            <Image source={logo} style={styles.gameLogo} resizeMode="contain" />
          ) : (
            // Sin logo: el nombre del juego
            <Text style={styles.productTitle}>{productName}</Text>
          )}
        </Animated.View>
      </View>

      {!ocultarSelector && (
        <View style={styles.selectorArea}>
          <Text style={styles.selectorLabel}>Cantidad de números</Text>
          <View style={styles.selectorRow}>
            {selectNumberList.map(num => {
              const isSelected = selectedNumber === num;
              return (
                <TouchableOpacity
                  key={num}
                  style={styles.selectorBtn}
                  onPress={() => {
                    setSelectedNumber(num);
                    onSelectNumber(num, selectedNumber);
                  }}>
                  {isSelected && (
                    <Image
                      source={SCRIBBLE}
                      style={styles.scribbleBg}
                      resizeMode="stretch"
                    />
                  )}
                  <Text style={styles.selectorText}>{pad2(num)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 80,
  },
  logoArea: {
    justifyContent: 'center',
    maxWidth: '60%',
    alignItems: 'flex-start',
    zIndex: 10,
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameLogo: {
    width: 120,
    maxWidth: 100,
    height: 60,
  },
  productTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  selectorArea: {alignItems: 'flex-end', flex: 1},
  selectorLabel: {color: '#fff', fontSize: 10, marginBottom: 4},
  selectorRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 4,
    padding: 2,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  selectorBtn: {
    width: 28,
    height: 28,
    borderRadius: 2,
    margin: 1,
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
  selectorText: {color: '#000', fontWeight: 'bold', fontSize: 14, zIndex: 1},
});
