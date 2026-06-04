import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, ScrollView } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';
import useStore from '../store';
import ProductCard from '../components/ProductCard';
import ProductDetailSheet from '../components/ProductDetailSheet';

const GENDERS = ['All', 'Male', 'Female', 'Unisex'];
const SORT_OPTIONS = [
  { key: 'newest', label: 'Newest First' },
  { key: 'price_asc', label: 'Price: Low → High' },
  { key: 'price_desc', label: 'Price: High → Low' },
  { key: 'rating', label: 'Top Rated' },
];

export default function CatalogScreen({ navigation }) {
  const { products, categories, favorites, toggleFavorite, addToCart, selectedProduct, setSelectedProduct } = useStore();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeGender, setActiveGender] = useState('All');
  const [sortKey, setSortKey] = useState('newest');
  const [isGridView, setIsGridView] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [showSort, setShowSort] = useState(false);

  const filtered = useMemo(() => {
    let list = [...products];
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));
    if (activeCategory !== 'All') list = list.filter(p => p.category === activeCategory);
    if (activeGender !== 'All') list = list.filter(p => p.gender === activeGender || p.gender === 'Unisex');
    if (sortKey === 'price_asc') list.sort((a, b) => a.price_kes - b.price_kes);
    else if (sortKey === 'price_desc') list.sort((a, b) => b.price_kes - a.price_kes);
    else if (sortKey === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, search, activeCategory, activeGender, sortKey]);

  const activeFilterCount = (activeCategory !== 'All' ? 1 : 0) + (activeGender !== 'All' ? 1 : 0);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.searchBar}>
          <Text>🔍</Text>
          <TextInput style={styles.searchInput} placeholder="Search products..." value={search} onChangeText={setSearch} placeholderTextColor={Colors.slate400} />
        </View>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilter(true)}>
          <Text style={styles.filterIcon}>⚙️</Text>
          {activeFilterCount > 0 && <View style={styles.filterBadge}><Text style={styles.filterBadgeText}>{activeFilterCount}</Text></View>}
        </TouchableOpacity>
      </View>

      {/* Category chips */}
      <FlatList
        horizontal showsHorizontalScrollIndicator={false}
        data={categories}
        keyExtractor={c => c}
        contentContainerStyle={styles.catList}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.catChip, activeCategory === item && styles.catChipActive]} onPress={() => setActiveCategory(item)}>
            <Text style={[styles.catText, activeCategory === item && styles.catTextActive]}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Sort + view toggle bar */}
      <View style={styles.sortBar}>
        <Text style={styles.resultCount}>{filtered.length} items</Text>
        <View style={styles.sortRight}>
          <TouchableOpacity style={styles.sortBtn} onPress={() => setShowSort(true)}>
            <Text style={styles.sortText}>Sort: {SORT_OPTIONS.find(o => o.key === sortKey)?.label} ▾</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.viewToggle} onPress={() => setIsGridView(!isGridView)}>
            <Text>{isGridView ? '☰' : '⊞'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Product list */}
      <FlatList
        key={isGridView ? 'grid' : 'list'}
        data={filtered}
        keyExtractor={p => p.id}
        numColumns={isGridView ? 2 : 1}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={isGridView ? { gap: Spacing.md } : undefined}
        renderItem={({ item }) => (
          isGridView
            ? <ProductCard product={item} isFav={favorites.includes(item.id)} onFav={() => toggleFavorite(item.id)} onPress={() => setSelectedProduct(item)} onAddToCart={() => addToCart(item)} />
            : <ListCard product={item} isFav={favorites.includes(item.id)} onFav={() => toggleFavorite(item.id)} onPress={() => setSelectedProduct(item)} onAddToCart={() => addToCart(item)} />
        )}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyText}>No products found</Text></View>}
      />

      {/* Filter Modal */}
      <Modal visible={showFilter} transparent animationType="slide" onRequestClose={() => setShowFilter(false)}>
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowFilter(false)} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Filter Products</Text>
          <Text style={styles.sheetLabel}>Gender</Text>
          <View style={styles.chipRow}>
            {GENDERS.map(g => (
              <TouchableOpacity key={g} style={[styles.chip, activeGender === g && styles.chipActive]} onPress={() => setActiveGender(g)}>
                <Text style={[styles.chipText, activeGender === g && styles.chipTextActive]}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.applyBtn} onPress={() => setShowFilter(false)}>
            <Text style={styles.applyBtnText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Sort Modal */}
      <Modal visible={showSort} transparent animationType="slide" onRequestClose={() => setShowSort(false)}>
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowSort(false)} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Sort By</Text>
          {SORT_OPTIONS.map(o => (
            <TouchableOpacity key={o.key} style={[styles.sortOption, sortKey === o.key && styles.sortOptionActive]} onPress={() => { setSortKey(o.key); setShowSort(false); }}>
              <Text style={[styles.sortOptionText, sortKey === o.key && styles.sortOptionTextActive]}>{o.label}</Text>
              {sortKey === o.key && <Text style={{ color: Colors.brand600 }}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>
      </Modal>

      {selectedProduct && (
        <ProductDetailSheet product={selectedProduct} isFav={favorites.includes(selectedProduct.id)} onFav={() => toggleFavorite(selectedProduct.id)} onClose={() => setSelectedProduct(null)} onAddToCart={(size, color) => { addToCart(selectedProduct, 1, size, color); setSelectedProduct(null); }} />
      )}
    </View>
  );
}

function ListCard({ product, isFav, onFav, onPress, onAddToCart }) {
  const icon = { 'Scrubs': '👕', 'Lab Coats': '🥼', 'Jackets': '🧥', 'Shoes': '👟', 'Accessories': '🩺' }[product.category] || '👕';
  return (
    <TouchableOpacity style={styles.listCard} onPress={onPress}>
      <View style={styles.listImgBox}><Text style={{ fontSize: 48 }}>{icon}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.listCat}>{product.category}</Text>
        <Text style={styles.listName} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.listRating}>⭐ {Number(product.rating || 0).toFixed(1)}</Text>
        <Text style={styles.listPrice}>KSh {Number(product.price_kes || 0).toLocaleString()}</Text>
      </View>
      <View style={styles.listActions}>
        <TouchableOpacity onPress={onFav}><Text style={{ fontSize: 18 }}>{isFav ? '❤️' : '🤍'}</Text></TouchableOpacity>
        <TouchableOpacity style={styles.addBtnSmall} onPress={onAddToCart}><Text style={styles.addBtnSmallText}>+</Text></TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.slate50 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: Spacing.lg, paddingTop: 52, paddingBottom: Spacing.md, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.slate100 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.slate100, alignItems: 'center', justifyContent: 'center' },
  backArrow: { fontSize: 18, color: Colors.slate900 },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.slate50, borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: 8 },
  searchInput: { flex: 1, fontSize: FontSize.sm, color: Colors.slate900 },
  filterBtn: { width: 40, height: 40, borderRadius: Radius.md, backgroundColor: Colors.brand600, alignItems: 'center', justifyContent: 'center' },
  filterIcon: { fontSize: 18 },
  filterBadge: { position: 'absolute', top: 4, right: 4, width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.rose, alignItems: 'center', justifyContent: 'center' },
  filterBadgeText: { color: Colors.white, fontSize: 8, fontWeight: FontWeight.bold },
  catList: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: 8, backgroundColor: Colors.white },
  catChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.full, backgroundColor: Colors.slate100 },
  catChipActive: { backgroundColor: Colors.brand600 },
  catText: { fontSize: FontSize.sm, color: Colors.slate600, fontWeight: FontWeight.medium },
  catTextActive: { color: Colors.white, fontWeight: FontWeight.bold },
  sortBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  resultCount: { fontSize: FontSize.sm, color: Colors.slate400 },
  sortRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sortBtn: { backgroundColor: Colors.white, borderRadius: Radius.md, paddingHorizontal: 10, paddingVertical: 6, ...Shadow.sm },
  sortText: { fontSize: FontSize.xs, color: Colors.slate600, fontWeight: FontWeight.medium },
  viewToggle: { padding: 6 },
  grid: { paddingHorizontal: Spacing.lg, paddingBottom: 100, gap: Spacing.md },
  empty: { flex: 1, alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: FontSize.base, color: Colors.slate400 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: Colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.xl, position: 'absolute', bottom: 0, left: 0, right: 0 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.slate200, alignSelf: 'center', marginBottom: 16 },
  sheetTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: 16 },
  sheetLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.slate700, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.slate200, backgroundColor: Colors.slate50 },
  chipActive: { backgroundColor: Colors.brand600, borderColor: Colors.brand600 },
  chipText: { fontSize: FontSize.sm, color: Colors.slate600 },
  chipTextActive: { color: Colors.white, fontWeight: FontWeight.bold },
  applyBtn: { backgroundColor: Colors.brand600, borderRadius: Radius.full, padding: 14, alignItems: 'center', marginBottom: 16 },
  applyBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  sortOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.slate100 },
  sortOptionActive: { backgroundColor: Colors.brand50 },
  sortOptionText: { fontSize: FontSize.base, color: Colors.slate700 },
  sortOptionTextActive: { color: Colors.brand600, fontWeight: FontWeight.bold },
  listCard: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: Radius.xl, marginBottom: Spacing.md, overflow: 'hidden', ...Shadow.sm },
  listImgBox: { width: 90, height: 90, backgroundColor: Colors.slate50, alignItems: 'center', justifyContent: 'center' },
  listCat: { fontSize: 9, fontWeight: FontWeight.bold, color: Colors.brand600, textTransform: 'uppercase', letterSpacing: 0.5, padding: 8, paddingBottom: 2 },
  listName: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.slate900, paddingHorizontal: 8 },
  listRating: { fontSize: FontSize.xs, color: Colors.slate500, paddingHorizontal: 8, paddingTop: 2 },
  listPrice: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.brand600, padding: 8, paddingTop: 2 },
  listActions: { padding: 12, justifyContent: 'space-between', alignItems: 'center' },
  addBtnSmall: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.brand600, alignItems: 'center', justifyContent: 'center' },
  addBtnSmallText: { color: Colors.white, fontSize: 18, lineHeight: 22 },
});
