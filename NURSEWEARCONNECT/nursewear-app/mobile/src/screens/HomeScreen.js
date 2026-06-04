import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';
import useStore from '../store';
import ProductCard from '../components/ProductCard';
import ProductDetailSheet from '../components/ProductDetailSheet';

const GREETING = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export default function HomeScreen({ navigation }) {
  const { user, products, categories, activeCategory, setActiveCategory, searchQuery, setSearchQuery, featuredProducts, favorites, toggleFavorite, addToCart, selectedProduct, setSelectedProduct, productsLoading, loadAll } = useStore();
  const [refreshing, setRefreshing] = useState(false);
  const role = user?.role || 'student';
  const isStudent = role === 'student' || role === 'nurse';

  const onRefresh = async () => { setRefreshing(true); await loadAll(); setRefreshing(false); };
  const newArrivals = products.slice(0, 6);
  const recommended = products.slice(0, 8);

  return (
    <View style={styles.container}>
      {/* Background gradient blob */}
      <View style={styles.heroBg} />

      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.brand600]} />}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{GREETING()}, 👋</Text>
            <Text style={styles.userName}>{user?.full_name?.split(' ')[0] || 'Welcome'}</Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Messages')}>
              <Text style={styles.iconEmoji}>💬</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Notifications')}>
              <Text style={styles.iconEmoji}>🔔</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput style={styles.searchInput} placeholder="Search scrubs, lab coats, equipment..." value={searchQuery} onChangeText={setSearchQuery} placeholderTextColor={Colors.slate400} />
        </View>

        {/* Category Selector */}
        {role !== 'admin' && (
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
        )}

        {/* Role-based content */}
        {role === 'vendor' ? (
          <VendorQuickStats />
        ) : role === 'admin' ? (
          <AdminQuickStats />
        ) : (
          <>
            {/* Hero Banner */}
            {featuredProducts.length > 0 && (
              <TouchableOpacity style={styles.heroBanner} onPress={() => setSelectedProduct(featuredProducts[0])}>
                <View style={styles.heroBannerInner}>
                  <View style={styles.heroBadge}><Text style={styles.heroBadgeText}>⭐ FEATURED</Text></View>
                  <Text style={styles.heroTitle}>{featuredProducts[0].name}</Text>
                  <Text style={styles.heroPrice}>KSh {featuredProducts[0].price_kes?.toLocaleString()}</Text>
                  <View style={styles.heroShopBtn}><Text style={styles.heroShopText}>Shop Now →</Text></View>
                </View>
                <Text style={styles.heroBannerEmoji}>👕</Text>
              </TouchableOpacity>
            )}

            {/* Size Finder Card */}
            <View style={styles.sizeFinderCard}>
              <Text style={styles.sizeFinderEmoji}>📐</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.sizeFinderTitle}>Not sure of your size?</Text>
                <Text style={styles.sizeFinderSub}>Take the quick size quiz</Text>
              </View>
              <TouchableOpacity style={styles.sizeFinderBtn}><Text style={styles.sizeFinderBtnText}>Start</Text></TouchableOpacity>
            </View>

            {/* New Arrivals */}
            {newArrivals.length > 0 && (
              <>
                <SectionHeader title="New Arrivals" sub="Fresh styles for your shift" onSeeAll={() => navigation.navigate('Catalog')} />
                <FlatList
                  horizontal showsHorizontalScrollIndicator={false}
                  data={newArrivals}
                  keyExtractor={p => p.id}
                  contentContainerStyle={styles.rowList}
                  renderItem={({ item }) => (
                    <ProductCard product={item} compact isFav={favorites.includes(item.id)} onFav={() => toggleFavorite(item.id)} onPress={() => setSelectedProduct(item)} onAddToCart={() => addToCart(item)} />
                  )}
                />
              </>
            )}
          </>
        )}

        {/* Quick Actions */}
        <QuickActions role={role} navigation={navigation} />

        {/* Recommendations / Recent Orders */}
        <SectionHeader
          title={role === 'vendor' ? 'Your Products' : role === 'admin' ? 'Recent Activity' : 'Recommended for You'}
          sub={role === 'vendor' ? 'Track your inventory' : role === 'admin' ? 'Latest registrations & orders' : 'Based on your sizing profile'}
          onSeeAll={() => navigation.navigate('Catalog')}
        />

        {productsLoading ? (
          <ActivityIndicator size="large" color={Colors.brand600} style={{ marginVertical: 40 }} />
        ) : (
          <View style={styles.productGrid}>
            {recommended.map(p => (
              <ProductCard key={p.id} product={p} isFav={favorites.includes(p.id)} onFav={() => toggleFavorite(p.id)} onPress={() => setSelectedProduct(p)} onAddToCart={() => addToCart(p)} />
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Product Detail Sheet */}
      {selectedProduct && (
        <ProductDetailSheet product={selectedProduct} isFav={favorites.includes(selectedProduct.id)} onFav={() => toggleFavorite(selectedProduct.id)} onClose={() => setSelectedProduct(null)} onAddToCart={(size, color) => { addToCart(selectedProduct, 1, size, color); setSelectedProduct(null); }} />
      )}
    </View>
  );
}

function SectionHeader({ title, sub, onSeeAll }) {
  return (
    <View style={styles.sectionHeader}>
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSub}>{sub}</Text>
      </View>
      <TouchableOpacity onPress={onSeeAll}><Text style={styles.seeAll}>See all →</Text></TouchableOpacity>
    </View>
  );
}

function QuickActions({ role, navigation }) {
  const isStudent = role === 'student' || role === 'nurse';
  const actions = isStudent ? [
    { label: 'My Orders', emoji: '📦', nav: 'Orders' },
    { label: 'Favourites', emoji: '❤️', nav: 'Favorites' },
    { label: 'Messages', emoji: '💬', nav: 'Messages' },
    { label: 'Profile', emoji: '👤', nav: 'Profile' },
  ] : role === 'vendor' ? [
    { label: 'Inventory', emoji: '📋', nav: 'Catalog' },
    { label: 'Orders', emoji: '📦', nav: 'Orders' },
    { label: 'Messages', emoji: '💬', nav: 'Messages' },
    { label: 'Analytics', emoji: '📊', nav: 'Profile' },
  ] : [
    { label: 'Users', emoji: '👥', nav: 'Profile' },
    { label: 'Vendors', emoji: '🏪', nav: 'Profile' },
    { label: 'Inventory', emoji: '📋', nav: 'Catalog' },
    { label: 'Orders', emoji: '📦', nav: 'Orders' },
  ];

  return (
    <View style={styles.quickActions}>
      {actions.map(a => (
        <TouchableOpacity key={a.label} style={styles.quickAction} onPress={() => navigation.navigate(a.nav)}>
          <View style={styles.quickActionIcon}><Text style={styles.quickActionEmoji}>{a.emoji}</Text></View>
          <Text style={styles.quickActionLabel}>{a.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function VendorQuickStats() {
  return (
    <View style={styles.statsRow}>
      <View style={styles.statCard}><Text style={styles.statNum}>12</Text><Text style={styles.statLabel}>Orders Today</Text></View>
      <View style={styles.statCard}><Text style={styles.statNum}>3</Text><Text style={[styles.statLabel, { color: Colors.rose }]}>Low Stock</Text></View>
      <View style={styles.statCard}><Text style={styles.statNum}>KSh 24k</Text><Text style={styles.statLabel}>This Week</Text></View>
    </View>
  );
}

function AdminQuickStats() {
  return (
    <View style={styles.statsRow}>
      <View style={styles.statCard}><Text style={styles.statNum}>48</Text><Text style={styles.statLabel}>Total Users</Text></View>
      <View style={styles.statCard}><Text style={styles.statNum}>5</Text><Text style={[styles.statLabel, { color: Colors.amber }]}>Pending</Text></View>
      <View style={styles.statCard}><Text style={styles.statNum}>127</Text><Text style={styles.statLabel}>Orders</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.slate50 },
  heroBg: { position: 'absolute', top: 0, left: 0, right: 0, height: 260, backgroundColor: Colors.brand100, opacity: 0.4 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: 56, paddingBottom: Spacing.lg },
  greeting: { fontSize: FontSize.sm, color: Colors.slate500 },
  userName: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.slate900 },
  headerIcons: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', ...Shadow.sm },
  iconEmoji: { fontSize: 18 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: Radius.xxl, marginHorizontal: Spacing.xl, marginBottom: Spacing.lg, paddingHorizontal: Spacing.md, ...Shadow.sm },
  searchIcon: { fontSize: 16, marginRight: 6 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: FontSize.sm, color: Colors.slate900 },
  catList: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md, gap: 8 },
  catChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.full, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.slate200 },
  catChipActive: { backgroundColor: Colors.brand600, borderColor: Colors.brand600 },
  catText: { fontSize: FontSize.sm, color: Colors.slate600, fontWeight: FontWeight.medium },
  catTextActive: { color: Colors.white, fontWeight: FontWeight.bold },
  heroBanner: { marginHorizontal: Spacing.xl, marginBottom: Spacing.lg, borderRadius: Radius.xxl, backgroundColor: Colors.brand700, padding: Spacing.xl, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  heroBannerInner: { flex: 1 },
  heroBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start', marginBottom: 8 },
  heroBadgeText: { color: Colors.white, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  heroTitle: { color: Colors.white, fontSize: FontSize.lg, fontWeight: FontWeight.bold, marginBottom: 4 },
  heroPrice: { color: Colors.brand200, fontSize: FontSize.base, marginBottom: 12 },
  heroShopBtn: { backgroundColor: Colors.white, borderRadius: Radius.full, paddingHorizontal: 16, paddingVertical: 8, alignSelf: 'flex-start' },
  heroShopText: { color: Colors.brand700, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  heroBannerEmoji: { fontSize: 64 },
  sizeFinderCard: { marginHorizontal: Spacing.xl, marginBottom: Spacing.lg, backgroundColor: Colors.brand50, borderRadius: Radius.xl, padding: Spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: Colors.brand200 },
  sizeFinderEmoji: { fontSize: 28 },
  sizeFinderTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.brand800 },
  sizeFinderSub: { fontSize: FontSize.sm, color: Colors.brand600 },
  sizeFinderBtn: { backgroundColor: Colors.brand600, borderRadius: Radius.full, paddingHorizontal: 16, paddingVertical: 8 },
  sizeFinderBtnText: { color: Colors.white, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  rowList: { paddingHorizontal: Spacing.xl, gap: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: Spacing.xl, marginBottom: Spacing.md, marginTop: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.slate900 },
  sectionSub: { fontSize: FontSize.xs, color: Colors.slate400 },
  seeAll: { fontSize: FontSize.sm, color: Colors.brand600, fontWeight: FontWeight.semibold },
  quickActions: { flexDirection: 'row', justifyContent: 'space-around', marginHorizontal: Spacing.xl, marginVertical: Spacing.lg },
  quickAction: { alignItems: 'center', gap: 6 },
  quickActionIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', ...Shadow.sm },
  quickActionEmoji: { fontSize: 24 },
  quickActionLabel: { fontSize: FontSize.xs, color: Colors.slate600, fontWeight: FontWeight.medium },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.lg, gap: Spacing.md },
  statsRow: { flexDirection: 'row', marginHorizontal: Spacing.xl, marginBottom: Spacing.lg, gap: Spacing.md },
  statCard: { flex: 1, backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.lg, alignItems: 'center', ...Shadow.sm },
  statNum: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900 },
  statLabel: { fontSize: FontSize.xs, color: Colors.slate500, marginTop: 2 },
});
