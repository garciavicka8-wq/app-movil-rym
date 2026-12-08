import React, {useMemo} from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {SCRIBBLE, pad2} from '../constants';

// Portado de lottopay (LotteryGameSelector/components/TemplateBody.tsx), sin la
// variante de Gana Gato (no se trajo). Agregados: botón "Al azar" junto a la
// instrucción, y Revanchita en gris cuando se juegan más números de los que
// admite (la API la rechazaría).
export default function TemplateBody({
  numbersQuantity,
  productTemplateMinNumber,
  productTemplateMaxNumber,
  productVariants,
  templateSelectedNumbers,
  templateGameColor,
  onToggleTemplateSelectNumber,
  selectedVariants,
  onToggleVariant,
  onAlAzar,
}) {
  const gridNumbers = useMemo(() => {
    const max = Number(productTemplateMaxNumber) || 56;
    const min =
      productTemplateMinNumber !== undefined &&
      productTemplateMinNumber !== null
        ? Number(productTemplateMinNumber)
        : 1;
    return Array.from({length: max - min + 1}, (_, i) => i + min);
  }, [productTemplateMinNumber, productTemplateMaxNumber]);

  return (
    <View style={{backgroundColor: '#fff'}}>
      <View style={styles.instructionRow}>
        <Text style={styles.instructionText}>
          {`Selecciona ${numbersQuantity} números del ${productTemplateMinNumber} al ${productTemplateMaxNumber}`}
        </Text>
        {onAlAzar && (
          <TouchableOpacity
            style={styles.azarButton}
            onPress={onAlAzar}
            activeOpacity={0.7}>
            <Icon name="dice-multiple" size={20} color={templateGameColor} />
            <Text style={[styles.azarText, {color: templateGameColor}]}>
              Al azar
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <NumbersPanel
        numberList={gridNumbers}
        selectedNumbers={templateSelectedNumbers}
        onToggleNumber={onToggleTemplateSelectNumber}
        templateGameColor={templateGameColor}
      />
      {productVariants && productVariants.length > 0 && (
        <VariantSelection
          variants={productVariants}
          numbersQuantity={numbersQuantity}
          selectedVariants={selectedVariants}
          onToggleVariant={onToggleVariant}
          templateGameColor={templateGameColor}
        />
      )}
    </View>
  );
}

function NumbersPanel({
  numberList,
  selectedNumbers,
  onToggleNumber,
  templateGameColor,
}) {
  return (
    <View style={styles.gridContainer}>
      {numberList.map(num => {
        const isSelected = selectedNumbers.includes(num);
        const numStr = pad2(num);

        return (
          <TouchableOpacity
            key={num}
            style={styles.numberWrapper}
            onPress={() => onToggleNumber(num)}
            activeOpacity={0.7}>
            {isSelected ? (
              <View style={styles.selectedContainer}>
                {/* Tachón */}
                <Image
                  source={SCRIBBLE}
                  style={styles.scribbleImage}
                  resizeMode="contain"
                />
                <Text style={styles.selectedNumText}>{numStr}</Text>
              </View>
            ) : (
              <View style={styles.unselectedWrapper}>
                <Text style={[styles.bracketText, {color: templateGameColor}]}>
                  [
                </Text>
                <Text style={styles.unselectedNumText}>{numStr}</Text>
                <Text style={[styles.bracketText, {color: templateGameColor}]}>
                  ]
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// Revanchita requiere Revancha y no admite más números de su máximo (6).
export function varianteDeshabilitada(
  variants,
  index,
  selectedVariants,
  numbersQuantity,
) {
  const variante = variants[index];
  const requiereRevancha = index === 1 && !selectedVariants.includes(0);
  const excedeMaximo =
    variante?.max_numeros && numbersQuantity > variante.max_numeros;
  return Boolean(requiereRevancha || excedeMaximo);
}

function VariantSelection({
  variants,
  numbersQuantity,
  selectedVariants,
  onToggleVariant,
  templateGameColor,
}) {
  if (!selectedVariants || !onToggleVariant) {
    return null;
  }

  return (
    <View style={styles.optionsContainer}>
      {variants.map((variante, index) => {
        const isChecked = selectedVariants.includes(index);
        const isDisabled = varianteDeshabilitada(
          variants,
          index,
          selectedVariants,
          numbersQuantity,
        );

        return (
          <TouchableOpacity
            key={variante.id}
            style={styles.optionRow}
            onPress={() => onToggleVariant(index)}
            activeOpacity={0.8}
            disabled={isDisabled}>
            <View
              style={[
                {...styles.checkbox, borderColor: templateGameColor},
                isDisabled && styles.checkboxDisabled,
              ]}>
              {isChecked && (
                <Image
                  source={SCRIBBLE}
                  style={styles.variantScribble}
                  resizeMode="contain"
                />
              )}
            </View>
            <Text
              style={[
                styles.optionText,
                isDisabled && styles.optionTextDisabled,
              ]}>
              {variante.nombre}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 15,
    marginHorizontal: 15,
  },
  instructionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  azarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingLeft: 10,
  },
  azarText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  numberWrapper: {
    width: '12%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scribbleImage: {
    position: 'absolute',
    width: '70%',
    height: '70%',
    opacity: 0.8,
  },
  selectedNumText: {
    zIndex: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 2,
  },
  unselectedWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  bracketText: {
    color: '#000',
    fontSize: 20,
    fontWeight: '300',
  },
  unselectedNumText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 1,
    textAlign: 'center',
  },
  optionsContainer: {
    flexDirection: 'row',
    columnGap: 20,
    paddingHorizontal: 20,
    marginTop: 10,
  },
  optionRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 15},
  checkbox: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderColor: '#000',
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
  checkboxDisabled: {borderColor: '#ccc'},
  optionText: {fontSize: 16, fontWeight: '600', color: '#000'},
  optionTextDisabled: {color: '#ccc'},
});
