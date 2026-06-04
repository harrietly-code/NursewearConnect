import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';
import useStore from '../store';
import { notificationsAPI } from '../services/api';

const TYPE_ICON = { order: '📦', message: '💬', promo: '🏷️', system: '⚙️' };

export default function NotificationsScreen({ navigation }) {
  const { notifications, loadNotifications } = useStore();

  useEffect(() => { loadNotifications(); }, []);

  const demoNotifs = notifications.length > 0 ? notifications : [
    { id: '1', title: 'Order Shipped', body: 'Your UEAB Sky-Blue Scrub Set has been dispatched and is on the way.', read: false, type: 'order', created_at: new Date().toISOString() },
    { id: '2', title: 'New Message', body: 'Elite Scrubs Vendor: "Sure, I can customize the embroidery for you."', read: false, type: 'message', created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: '3', title: '20% Student Discount Applied', body: 'Your student discount was automatically applied at checkout.', read: true, type: 'promo', created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: '4', title: 'New Lab Coats In Stock', body: 'Clinical Lab Coats are back in stock. Limited quantities available.', read: true, type: 'promo', created_at: new Date(Date.now() - 172800000).toISOString() },
  ];

  const markRead = async (id) => {
    try { await notificationsAPI.markRead(id); loadNotifications(); } catch {}
  };

  const formatTime = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{demoNotifs.filter(n => !n.read).length} new</Text>
        </View>
      </View>

      <FlatList
        data={demoNotifs}
        keyExtractor={n => n.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.card, !item.read && styles.cardUnread]} onPress={() => markRead(item.id)}>
            <View style={[styles.iconBox, !item.read && styles.iconBoxUnread]}>
              <Text style={styles.icon}>{TYPE_ICON[item.type] || '🔔'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, !item.read && styles.titleUnread]}>{item.title}</Text>
                {!item.read && <View style={styles.dot} />}
              </View>
              <Text style={styles.body} numberOfLines={2}>{item.body}</Text>
              <Text style={styles.time}>{formatTime(item.created_at)}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔔</Text>
            <Text style={styles.emptyTitle}>No notifications yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.slate50 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: 52, paddingBottom: Spacing.md, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.slate100, gap: 12 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.slate100, alignItems: 'center', justifyContent: 'center' },
  backArrow: { fontSize: 18, color: Colors.slate900 },
  headerTitle: { flex: 1, fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900 },
  unreadBadge: { backgroundColor: Colors.brand100, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  unreadText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.brand700 },
  list: { padding: Spacing.lg, gap: Spacing.md },
  card: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.md, gap: 12, ...Shadow.sm },
  cardUnread: { borderLeftWidth: 3, borderLeftColor: Colors.brand500 },
  iconBox: { width: 44, height: 44, borderRadius: Radius.lg, backgroundColor: Colors.slate100, alignItems: 'center', justifyContent: 'center' },
  iconBoxUnread: { backgroundColor: Colors.brand100 },
  icon: { fontSize: 22 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  title: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.slate700, flex: 1 },
  titleUnread: { fontWeight: FontWeight.bold, color: Colors.slate900 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.brand500 },
  body: { fontSize: FontSize.xs, color: Colors.slate500, lineHeight: 18 },
  time: { fontSize: FontSize.xs, color: Colors.slate400, marginTop: 4 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 56, marginBottom: Spacing.lg },
  emptyTitle: { fontSize: FontSize.lg, color: Colors.slate400 },
});
