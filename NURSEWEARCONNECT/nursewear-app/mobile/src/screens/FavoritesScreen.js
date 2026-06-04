import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing } from '../theme';
import useStore from '../store';
import ProductCard from '../components/ProductCard';
import ProductDetailSheet from '../components/ProductDetailSheet';

export default function FavoritesScreen({ navigation }) {
  const { products, favorites, toggleFavorite, addToCart, selectedProduct, setSelectedProduct } = useStore();
  const favProducts = products.filter(p => favorites.includes(p.id));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Favourites</Text>
        <Text style={styles.count}>{favProducts.length} items</Text>
      </View>

      {favProducts.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>❤️</Text>
          <Text style={styles.emptyTitle}>No favourites yet</Text>
          <Text style={styles.emptySub}>Tap the heart on any product to save it here</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => navigation.navigate('Catalog')}>
            <Text style={styles.shopBtnText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favProducts}
          keyExtractor={p => p.id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={{ gap: Spacing.md }}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              isFav={true}
              onFav={() => toggleFavorite(item.id)}
              onPress={() => setSelectedProduct(item)}
              onAddToCart={() => addToCart(item)}
            />
          )}
        />
      )}

      {selectedProduct && (
        <ProductDetailSheet
          product={selectedProduct}
          isFav={favorites.includes(selectedProduct.id)}
          onFav={() => toggleFavorite(selectedProduct.id)}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={(size, color) => { addToCart(selectedProduct, 1, size, color); setSelectedProduct(null); }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.slate50 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: 52, paddingBottom: Spacing.md, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.slate100 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.slate100, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backArrow: { fontSize: 18, color: Colors.slate900 },
  headerTitle: { flex: 1, fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900 },
  count: { fontSize: FontSize.sm, color: Colors.slate400 },
  grid: { padding: Spacing.lg, gap: Spacing.md },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyEmoji: { fontSize: 64, marginBottom: Spacing.lg },
  emptyTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: Spacing.sm },
  emptySub: { fontSize: FontSize.base, color: Colors.slate400, textAlign: 'center', marginBottom: Spacing.xxl },
  shopBtn: { backgroundColor: Colors.brand600, borderRadius: Radius.full, paddingHorizontal: 28, paddingVertical: 12 },
  shopBtnText: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.base },
});
