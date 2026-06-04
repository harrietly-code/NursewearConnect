import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';
import useStore from '../store';

export default function MessagesScreen({ navigation }) {
  const { messages, sendMessage } = useStore();
  const [selectedChat, setSelectedChat] = useState(null);
  const [input, setInput] = useState('');

  // Build chat previews from messages or use demo data
  const chats = messages.length > 0 ? messages.reduce((acc, m) => {
    const name = m.sender_name || 'Unknown';
    const existing = acc.find(c => c.name === name);
    if (!existing) acc.push({ id: m.id, name, lastMsg: m.content, time: new Date(m.created_at).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }), unread: m.read ? 0 : 1, emoji: '👤', messages: [m] });
    return acc;
  }, []) : [
    { id: '1', name: 'Elite Scrubs Vendor', lastMsg: 'Sure, I can customize the embroidery for you.', time: '10:30 AM', unread: 2, emoji: '🏪', messages: [
      { id: 'a', content: 'Hello, can I customize the embroidery?', fromMe: false, time: '10:25 AM' },
      { id: 'b', content: 'Sure, I can customize the embroidery for you.', fromMe: true, time: '10:30 AM' },
    ]},
    { id: '2', name: 'Support Team', lastMsg: 'Your inquiry has been resolved.', time: 'Yesterday', unread: 0, emoji: '💬', messages: [] },
    { id: '3', name: 'Modern Med Wear', lastMsg: 'We have the blue sets back in stock.', time: 'Mon', unread: 0, emoji: '👕', messages: [] },
    { id: '4', name: 'Dr. Michael Chen', lastMsg: 'How do these fit compared to trends?', time: 'Sun', unread: 1, emoji: '👨‍⚕️', messages: [] },
  ];

  if (selectedChat) {
    return (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.chatHeader}>
          <TouchableOpacity onPress={() => setSelectedChat(null)} style={styles.backBtn}><Text style={styles.backArrow}>←</Text></TouchableOpacity>
          <Text style={styles.chatName}>{selectedChat.emoji} {selectedChat.name}</Text>
        </View>
        <FlatList
          style={styles.chatMessages}
          data={selectedChat.messages}
          keyExtractor={m => m.id?.toString()}
          contentContainerStyle={{ padding: Spacing.lg, gap: 8 }}
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.fromMe && styles.bubbleMe]}>
              <Text style={[styles.bubbleText, item.fromMe && styles.bubbleTextMe]}>{item.content}</Text>
              <Text style={styles.bubbleTime}>{item.time}</Text>
            </View>
          )}
        />
        <View style={styles.inputBar}>
          <TextInput style={styles.chatInput} value={input} onChangeText={setInput} placeholder="Type a message..." placeholderTextColor={Colors.slate400} multiline />
          <TouchableOpacity style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]} onPress={async () => { if (!input.trim()) return; await sendMessage(null, input.trim()); setInput(''); }} disabled={!input.trim()}>
            <Text style={styles.sendBtnText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}><Text style={styles.backArrow}>←</Text></TouchableOpacity>
        <Text style={styles.headerTitle}>Messages</Text>
        <TouchableOpacity style={styles.iconBtn}><Text>🔍</Text></TouchableOpacity>
      </View>
      <FlatList
        data={chats}
        keyExtractor={c => c.id?.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.chatRow} onPress={() => setSelectedChat(item)}>
            <View style={styles.chatAvatar}><Text style={{ fontSize: 28 }}>{item.emoji}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.chatName}>{item.name}</Text>
              <Text style={styles.chatLast} numberOfLines={1}>{item.lastMsg}</Text>
            </View>
            <View style={styles.chatMeta}>
              <Text style={styles.chatTime}>{item.time}</Text>
              {item.unread > 0 && <View style={styles.unreadBadge}><Text style={styles.unreadText}>{item.unread}</Text></View>}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: 52, paddingBottom: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.slate100 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.slate100, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backArrow: { fontSize: 18, color: Colors.slate900 },
  headerTitle: { flex: 1, fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900 },
  iconBtn: { padding: 8 },
  list: { padding: Spacing.md },
  chatRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, gap: 12, borderBottomWidth: 1, borderBottomColor: Colors.slate50 },
  chatAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.slate100, alignItems: 'center', justifyContent: 'center' },
  chatName: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.slate900 },
  chatLast: { fontSize: FontSize.sm, color: Colors.slate500, marginTop: 2 },
  chatMeta: { alignItems: 'flex-end', gap: 6 },
  chatTime: { fontSize: FontSize.xs, color: Colors.slate400 },
  unreadBadge: { width: 20, height: 20, borderRadius: 10, backgroundColor: Colors.brand600, alignItems: 'center', justifyContent: 'center' },
  unreadText: { color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold },
  chatHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: 52, paddingBottom: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.slate100, backgroundColor: Colors.white },
  chatMessages: { flex: 1, backgroundColor: Colors.slate50 },
  bubble: { maxWidth: '78%', backgroundColor: Colors.white, borderRadius: 18, borderBottomLeftRadius: 4, padding: Spacing.md, ...Shadow.sm },
  bubbleMe: { alignSelf: 'flex-end', backgroundColor: Colors.brand600, borderBottomLeftRadius: 18, borderBottomRightRadius: 4 },
  bubbleText: { fontSize: FontSize.base, color: Colors.slate900 },
  bubbleTextMe: { color: Colors.white },
  bubbleTime: { fontSize: 10, color: Colors.slate400, marginTop: 4, alignSelf: 'flex-end' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', padding: Spacing.md, gap: 8, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.slate100 },
  chatInput: { flex: 1, borderWidth: 1, borderColor: Colors.slate200, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: FontSize.base, color: Colors.slate900, maxHeight: 100 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.brand600, alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: Colors.white, fontSize: 18 },
});
