import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';
import useStore from '../store';

const FILTERS = ['Active', 'Processing', 'Delivered', 'Cancelled'];
const STATUS_MAP = { pending: 'Active', processing: 'Processing', ready: 'Processing', delivered: 'Delivered', cancelled: 'Cancelled' };
const STATUS_COLOR = { Active: Colors.brand600, Processing: Colors.amber, Delivered: Colors.emerald, Cancelled: Colors.rose };
const STATUS_EMOJI = { Active: '📦', Processing: '🔄', Delivered: '✅', Cancelled: '❌' };

const TIMELINE_STEPS = ['Order Placed', 'Processing', 'Ready for Pickup', 'Delivered'];

export default function OrdersScreen({ navigation }) {
  const { orders, ordersLoading, loadOrders } = useStore();
  const [filter, setFilter] = useState('Active');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => { loadOrders(); }, []);

  const filtered = orders.filter(o => STATUS_MAP[o.status] === filter);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Orders & Tracking</Text>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Notifications')}>
          <Text>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Filter tabs */}
      <FlatList
        horizontal showsHorizontalScrollIndicator={false}
        data={FILTERS}
        keyExtractor={f => f}
        contentContainerStyle={styles.filterList}
        renderItem={({ item }) => {
          const count = orders.filter(o => STATUS_MAP[o.status] === item).length;
          return (
            <TouchableOpacity style={[styles.filterChip, filter === item && styles.filterChipActive]} onPress={() => setFilter(item)}>
              <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}{count > 0 ? ` (${count})` : ''}</Text>
            </TouchableOpacity>
          );
        }}
      />

      {ordersLoading ? (
        <ActivityIndicator size="large" color={Colors.brand600} style={{ marginTop: 40 }} />
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📦</Text>
          <Text style={styles.emptyTitle}>No {filter.toLowerCase()} orders</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => navigation.navigate('Catalog')}>
            <Text style={styles.shopBtnText}>Shop Now</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={o => o.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const statusLabel = STATUS_MAP[item.status] || item.status;
            const isExpanded = expandedId === item.id;
            const stepIndex = ['pending', 'processing', 'ready', 'delivered'].indexOf(item.status);
            return (
              <TouchableOpacity style={styles.orderCard} onPress={() => setExpandedId(isExpanded ? null : item.id)} activeOpacity={0.85}>
                <View style={styles.orderCardTop}>
                  <View style={styles.orderEmoji}>
                    <Text style={{ fontSize: 28 }}>{STATUS_EMOJI[statusLabel]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.orderId}>Order #{item.id?.slice(-8).toUpperCase()}</Text>
                    <Text style={styles.orderDate}>{new Date(item.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                    <Text style={styles.orderAddr} numberOfLines={1}>{item.shipping_address}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 6 }}>
                    <View style={[styles.statusBadge, { backgroundColor: STATUS_COLOR[statusLabel] + '20' }]}>
                      <Text style={[styles.statusText, { color: STATUS_COLOR[statusLabel] }]}>{statusLabel}</Text>
                    </View>
                    <Text style={styles.orderTotal}>KSh {Number(item.total_amount).toLocaleString()}</Text>
                  </View>
                </View>

                {/* Timeline - shown when expanded */}
                {isExpanded && (
                  <View style={styles.timeline}>
                    {TIMELINE_STEPS.map((s, i) => {
                      const done = i <= stepIndex;
                      const active = i === stepIndex;
                      return (
                        <View key={i} style={styles.timelineStep}>
                          <View style={styles.timelineLeft}>
                            <View style={[styles.timelineDot, done && styles.timelineDotDone, active && styles.timelineDotActive]}>
                              {done && <Text style={styles.timelineCheck}>✓</Text>}
                            </View>
                            {i < TIMELINE_STEPS.length - 1 && <View style={[styles.timelineLine, done && styles.timelineLineDone]} />}
                          </View>
                          <View style={styles.timelineRight}>
                            <Text style={[styles.timelineLabel, active && styles.timelineLabelActive]}>{s}</Text>
                            {active && <Text style={styles.timelineSub}>In progress</Text>}
                            {done && !active && <Text style={styles.timelineSub}>Completed</Text>}
                          </View>
                        </View>
                      );
                    })}
                    {/* Items summary */}
                    {Array.isArray(item.items) && item.items[0]?.product_name && (
                      <View style={styles.itemsList}>
                        {item.items.filter(Boolean).map((it, i) => (
                          <Text key={i} style={styles.itemLine}>• {it.product_name} ×{it.quantity}</Text>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.slate50 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: 52, paddingBottom: Spacing.md, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.slate100 },
  headerTitle: { flex: 1, fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: Colors.slate900 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.slate100, alignItems: 'center', justifyContent: 'center' },
  filterList: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, gap: 8, backgroundColor: Colors.white },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.full, backgroundColor: Colors.slate100 },
  filterChipActive: { backgroundColor: Colors.brand600 },
  filterText: { fontSize: FontSize.sm, color: Colors.slate600, fontWeight: FontWeight.medium },
  filterTextActive: { color: Colors.white, fontWeight: FontWeight.bold },
  list: { padding: Spacing.xl, gap: Spacing.md },
  orderCard: { backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.lg, ...Shadow.sm },
  orderCardTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  orderEmoji: { width: 52, height: 52, borderRadius: Radius.lg, backgroundColor: Colors.slate50, alignItems: 'center', justifyContent: 'center' },
  orderId: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.slate900 },
  orderDate: { fontSize: FontSize.xs, color: Colors.slate400, marginTop: 2 },
  orderAddr: { fontSize: FontSize.xs, color: Colors.slate500, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: Radius.full },
  statusText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  orderTotal: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.brand600 },
  timeline: { marginTop: Spacing.lg, paddingTop: Spacing.lg, borderTopWidth: 1, borderTopColor: Colors.slate100 },
  timelineStep: { flexDirection: 'row', gap: 12, marginBottom: 4 },
  timelineLeft: { alignItems: 'center', width: 24 },
  timelineDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.slate200, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: Colors.slate300 },
  timelineDotDone: { backgroundColor: Colors.brand600, borderColor: Colors.brand600 },
  timelineDotActive: { backgroundColor: Colors.brand600, borderColor: Colors.brand300 },
  timelineCheck: { color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold },
  timelineLine: { width: 2, flex: 1, backgroundColor: Colors.slate200, marginVertical: 2, minHeight: 20 },
  timelineLineDone: { backgroundColor: Colors.brand600 },
  timelineRight: { flex: 1, paddingBottom: 16 },
  timelineLabel: { fontSize: FontSize.sm, color: Colors.slate700 },
  timelineLabelActive: { fontWeight: FontWeight.bold, color: Colors.brand600 },
  timelineSub: { fontSize: FontSize.xs, color: Colors.slate400, marginTop: 2 },
  itemsList: { backgroundColor: Colors.slate50, borderRadius: Radius.md, padding: Spacing.md, marginTop: 8 },
  itemLine: { fontSize: FontSize.xs, color: Colors.slate600, marginBottom: 2 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyEmoji: { fontSize: 64, marginBottom: Spacing.lg },
  emptyTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: Spacing.xl },
  shopBtn: { backgroundColor: Colors.brand600, borderRadius: Radius.full, paddingHorizontal: 28, paddingVertical: 12 },
  shopBtnText: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.base },
});
