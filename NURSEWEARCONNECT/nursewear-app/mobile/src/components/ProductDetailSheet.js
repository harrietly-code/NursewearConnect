import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Dimensions } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';

const { height } = Dimensions.get('window');
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export default function ProductDetailSheet({ product, isFav, onFav, onClose, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [embroidery, setEmbroidery] = useState('');

  const colors = Array.isArray(product.available_colors) ? product.available_colors : [];
  const sizes = Array.isArray(product.available_sizes) ? product.available_sizes : SIZES;

  const categoryIcon = { 'Scrubs': '👕', 'Lab Coats': '🥼', 'Jackets': '🧥', 'Shoes': '👟', 'Accessories': '🩺' }[product.category] || '👕';

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose} />
      <View style={styles.sheet}>
        {/* Handle */}
        <View style={styles.handle} />

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View style={styles.imgBox}>
            <Text style={styles.heroEmoji}>{categoryIcon}</Text>
            <TouchableOpacity style={styles.favBtn} onPress={onFav}>
              <Text style={{ fontSize: 20 }}>{isFav ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
            <View style={styles.badge360}><Text style={styles.badge360Text}>🔄 360° View</Text></View>
          </View>

          <View style={styles.content}>
            {/* Info */}
            <View style={styles.infoRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.catLabel}>{product.gender?.toUpperCase()} • {product.category?.toUpperCase()}</Text>
                <Text style={styles.name}>{product.name}</Text>
              </View>
              <Text style={styles.price}>KSh {Number(product.price_kes || 0).toLocaleString()}</Text>
            </View>

            <View style={styles.ratingRow}>
              <Text>⭐</Text>
              <Text style={styles.ratingNum}> {Number(product.rating || 0).toFixed(1)} </Text>
              <Text style={styles.ratingCount}>({product.reviews_count || 0} reviews)</Text>
            </View>

            <View style={styles.divider} />

            {/* Sizes */}
            <Text style={styles.sectionLabel}>Select Size</Text>
            <View style={styles.sizesRow}>
              {sizes.map(s => (
                <TouchableOpacity key={s} style={[styles.sizeChip, selectedSize === s && styles.sizeChipActive]} onPress={() => setSelectedSize(s)}>
                  <Text style={[styles.sizeText, selectedSize === s && styles.sizeTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Colors */}
            {colors.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>Select Colour</Text>
                <View style={styles.colorsRow}>
                  {colors.map((c, i) => {
                    const hex = typeof c === 'object' ? '#' + (c.hex?.toString(16).padStart(6, '0') || 'ccc') : c;
                    const name = typeof c === 'object' ? c.name : c;
                    return (
                      <TouchableOpacity key={i} style={[styles.colorCircle, { backgroundColor: hex }, selectedColor === name && styles.colorCircleActive]} onPress={() => setSelectedColor(name)}>
                        {selectedColor === name && <Text style={styles.colorCheck}>✓</Text>}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            {/* Description */}
            <View style={styles.descBox}>
              <Text style={styles.sectionLabel}>Description</Text>
              <Text style={styles.descText}>{product.description || 'High-quality nursing apparel designed for all-day comfort.'}</Text>
            </View>

            {/* Features */}
            {Array.isArray(product.features) && product.features.length > 0 && (
              <View style={styles.featuresBox}>
                {product.features.map((f, i) => (
                  <View key={i} style={styles.featureRow}><Text style={styles.featureDot}>✦</Text><Text style={styles.featureText}>{f}</Text></View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>

        {/* Add to Cart CTA */}
        <View style={styles.cta}>
          <View style={styles.ctaInfo}>
            <Text style={styles.ctaPrice}>KSh {Number(product.price_kes || 0).toLocaleString()}</Text>
            <Text style={styles.ctaStockLabel}>{product.in_stock ? '✅ In Stock' : '❌ Out of Stock'}</Text>
          </View>
          <TouchableOpacity
            style={[styles.addBtn, !product.in_stock && styles.addBtnDisabled]}
            onPress={() => onAddToCart(selectedSize, selectedColor)}
            disabled={!product.in_stock}
          >
            <Text style={styles.addBtnText}>Add to Cart</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: Colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: height * 0.9, position: 'absolute', bottom: 0, left: 0, right: 0 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.slate200, alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  imgBox: { height: 280, backgroundColor: Colors.slate50, alignItems: 'center', justifyContent: 'center' },
  heroEmoji: { fontSize: 120 },
  favBtn: { position: 'absolute', top: 16, right: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', ...Shadow.sm },
  badge360: { position: 'absolute', bottom: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: Radius.md, paddingHorizontal: 10, paddingVertical: 6 },
  badge360Text: { color: Colors.white, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  content: { padding: Spacing.xl },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  catLabel: { fontSize: 11, fontWeight: FontWeight.bold, color: Colors.brand600, letterSpacing: 0.8, marginBottom: 4 },
  name: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.slate900, lineHeight: 30, flex: 1 },
  price: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.brand600 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  ratingNum: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.slate900 },
  ratingCount: { fontSize: FontSize.base, color: Colors.slate500 },
  divider: { height: 1, backgroundColor: Colors.slate100, marginBottom: 16 },
  sectionLabel: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: 12 },
  sizesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  sizeChip: { width: 52, height: 40, borderRadius: Radius.sm, backgroundColor: Colors.slate50, borderWidth: 1, borderColor: Colors.slate200, alignItems: 'center', justifyContent: 'center' },
  sizeChipActive: { backgroundColor: Colors.brand600, borderColor: Colors.brand600 },
  sizeText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.slate700 },
  sizeTextActive: { color: Colors.white },
  colorsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  colorCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: Colors.slate200, alignItems: 'center', justifyContent: 'center' },
  colorCircleActive: { borderColor: Colors.brand600, borderWidth: 3 },
  colorCheck: { color: Colors.white, fontSize: 14, fontWeight: FontWeight.bold },
  descBox: { marginBottom: 16 },
  descText: { fontSize: FontSize.base, color: Colors.slate500, lineHeight: 22 },
  featuresBox: { gap: 6, marginBottom: 8 },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  featureDot: { color: Colors.brand600, fontSize: 10, marginTop: 4 },
  featureText: { flex: 1, fontSize: FontSize.sm, color: Colors.slate600 },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.xl, borderTopWidth: 1, borderTopColor: Colors.slate100, backgroundColor: Colors.white },
  ctaInfo: {},
  ctaPrice: { fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: Colors.brand600 },
  ctaStockLabel: { fontSize: FontSize.xs, color: Colors.slate500 },
  addBtn: { backgroundColor: Colors.brand600, borderRadius: Radius.full, paddingHorizontal: 28, paddingVertical: 14 },
  addBtnDisabled: { opacity: 0.4 },
  addBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold },
});
