import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';

const { width } = Dimensions.get('window');
const CARD_W = (width - Spacing.lg * 2 - Spacing.md) / 2;
const COMPACT_W = 160;

export default function ProductCard({ product, isFav, onFav, onPress, onAddToCart, compact }) {
  const w = compact ? COMPACT_W : CARD_W;
  const categoryIcon = {
    'Scrubs': '👕', 'Lab Coats': '🥼', 'Jackets': '🧥',
    'Shoes': '👟', 'Accessories': '🩺', 'Equipment': '🔬',
  }[product.category] || '👕';

  return (
    <TouchableOpacity style={[styles.card, { width: w }]} onPress={onPress} activeOpacity={0.85}>
      {/* Image / Icon area */}
      <View style={styles.imgBox}>
        <Text style={styles.categoryIcon}>{categoryIcon}</Text>
        {product.tag && <View style={styles.tag}><Text style={styles.tagText}>{product.tag}</Text></View>}
        <TouchableOpacity style={styles.favBtn} onPress={onFav}>
          <Text style={{ fontSize: 16 }}>{isFav ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
      </View>
      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.category}>{product.gender} • {product.category}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <View style={styles.ratingRow}>
          <Text style={styles.star}>⭐</Text>
          <Text style={styles.rating}>{Number(product.rating || 0).toFixed(1)}</Text>
          <Text style={styles.reviews}>({product.reviews_count || 0})</Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.price}>KSh {Number(product.price_kes || 0).toLocaleString()}</Text>
          <TouchableOpacity style={styles.addBtn} onPress={onAddToCart}>
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.white, borderRadius: Radius.xl, overflow: 'hidden', ...Shadow.sm },
  imgBox: { height: 130, backgroundColor: Colors.slate50, alignItems: 'center', justifyContent: 'center' },
  categoryIcon: { fontSize: 56 },
  tag: { position: 'absolute', top: 8, left: 8, backgroundColor: Colors.brand600, borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold },
  favBtn: { position: 'absolute', top: 6, right: 6, padding: 4 },
  info: { padding: Spacing.md },
  category: { fontSize: 9, fontWeight: FontWeight.bold, color: Colors.brand600, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 2 },
  name: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.slate900, lineHeight: 17, marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 6 },
  star: { fontSize: 11 },
  rating: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.slate900 },
  reviews: { fontSize: FontSize.xs, color: Colors.slate400 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontSize: FontSize.sm, fontWeight: FontWeight.extrabold, color: Colors.brand600 },
  addBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.brand600, alignItems: 'center', justifyContent: 'center' },
  addBtnText: { color: Colors.white, fontSize: 18, lineHeight: 22, fontWeight: FontWeight.bold },
});
