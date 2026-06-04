import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing } from '../theme';

const { width } = Dimensions.get('window');

const PAGES = [
  { tag: 'DISCOVERY', emoji: '🔍', title: 'Find Your Perfect\nNursing Apparel', desc: 'Discover premium scrubs, lab coats, and healthcare wear designed for comfort. Customize your fit and track orders in real time.', accent: Colors.brand500, bg: Colors.brand50 },
  { tag: 'MARKETPLACE', emoji: '🏪', title: 'Browse Trusted\nVendors', desc: 'Explore verified uniform vendors offering quality scrubs, lab coats, and nursing apparel — whether you\'re a student nurse or a practicing nurse.', accent: Colors.purple, bg: '#F5F3FF' },
  { tag: 'TAILORED', emoji: '📐', title: 'Customize Your\nFit', desc: 'Choose sizes, colours, and styles. Submit custom measurements and embroidery details — including UEAB sky-blue scrubs with your name and logo.', accent: Colors.amber, bg: '#FFFBEB' },
  { tag: 'LOGISTICS', emoji: '🚚', title: 'Fast & Reliable\nDelivery', desc: 'Get your uniforms delivered quickly and track your order every step of the way.', accent: Colors.emerald, bg: '#F0FDF4' },
];

export default function OnboardingScreen({ onDone }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const goNext = () => {
    if (currentIndex < PAGES.length - 1) {
      flatRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      onDone();
    }
  };

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={flatRef}
        data={PAGES}
        horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => i.toString()}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        onMomentumScrollEnd={(e) => setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={[styles.page, { backgroundColor: item.bg }]}>
            <View style={styles.tagRow}>
              <View style={[styles.tag, { backgroundColor: item.accent + '20' }]}>
                <Text style={[styles.tagText, { color: item.accent }]}>{item.tag}</Text>
              </View>
            </View>
            <View style={[styles.iconCircle, { backgroundColor: item.accent + '15' }]}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.desc}>{item.desc}</Text>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dotsRow}>
        {PAGES.map((p, i) => {
          const dotWidth = scrollX.interpolate({
            inputRange: [(i - 1) * width, i * width, (i + 1) * width],
            outputRange: [8, 24, 8], extrapolate: 'clamp',
          });
          return <Animated.View key={i} style={[styles.dot, { width: dotWidth, backgroundColor: i === currentIndex ? Colors.brand600 : Colors.slate200 }]} />;
        })}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.skipBtn} onPress={onDone}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={goNext}>
          <Text style={styles.nextText}>{currentIndex === PAGES.length - 1 ? 'Get Started' : 'Next'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  page: { width, flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  tagRow: { marginBottom: 24 },
  tag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: Radius.full },
  tagText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1 },
  iconCircle: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 32 },
  emoji: { fontSize: 56 },
  title: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.slate900, textAlign: 'center', lineHeight: 32, marginBottom: 16 },
  desc: { fontSize: FontSize.md, color: Colors.slate500, textAlign: 'center', lineHeight: 24 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, paddingVertical: 24 },
  dot: { height: 8, borderRadius: 4 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 48 },
  skipBtn: { padding: 12 },
  skipText: { fontSize: FontSize.base, color: Colors.slate500, fontWeight: FontWeight.medium },
  nextBtn: { backgroundColor: Colors.brand600, paddingHorizontal: 32, paddingVertical: 14, borderRadius: Radius.full },
  nextText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold },
});
