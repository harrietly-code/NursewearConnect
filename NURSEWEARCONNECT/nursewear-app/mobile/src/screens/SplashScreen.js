import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { Colors, FontSize, FontWeight, Radius } from '../theme';

export default function SplashScreen({ onFinish }) {
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();

    // Pulse ring
    Animated.loop(
      Animated.timing(pulseAnim, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: true })
    ).start();

    // Progress bar
    Animated.timing(progressAnim, { toValue: 1, duration: 2800, useNativeDriver: false }).start();

    const timer = setTimeout(onFinish, 3000);
    return () => clearTimeout(timer);
  }, []);

  const pulseScale = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] });
  const pulseOpacity = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });
  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Decorative gradient blobs */}
      <View style={styles.blobTopLeft} />
      <View style={styles.blobBottomRight} />

      <View style={styles.center}>
        {/* Logo with pulse ring */}
        <View style={styles.logoWrap}>
          <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulseScale }], opacity: pulseOpacity }]} />
          <View style={styles.logoBox}>
            <Text style={styles.logoIcon}>🏥</Text>
          </View>
        </View>

        <Text style={styles.brandText}>
          <Text style={styles.brandBlack}>NurseWear</Text>
          <Text style={styles.brandTeal}>Connect</Text>
        </Text>
        <Text style={styles.tagline}>Premium healthcare apparel ecosystem</Text>

        {/* Progress bar */}
        <View style={styles.progressWrap}>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
          </View>
          <Text style={styles.progressLabel}>Initializing workspace...</Text>
        </View>
      </View>

      {/* Footer status */}
      <View style={styles.footer}>
        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>SYSTEM ONLINE</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.slate50 },
  blobTopLeft: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: Colors.brand100, opacity: 0.4, top: -80, left: -80 },
  blobBottomRight: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: Colors.blue100, opacity: 0.3, bottom: -80, right: -80 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { width: 112, height: 112, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  pulseRing: { position: 'absolute', width: 112, height: 112, borderRadius: 56, borderWidth: 2, borderColor: Colors.brand500 },
  logoBox: { width: 112, height: 112, borderRadius: Radius.xxl, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 6 },
  logoIcon: { fontSize: 48 },
  brandText: { fontSize: FontSize.huge, fontWeight: FontWeight.bold, letterSpacing: -0.5, marginBottom: 8 },
  brandBlack: { color: Colors.slate900 },
  brandTeal: { color: Colors.brand500 },
  tagline: { fontSize: FontSize.md, color: Colors.slate500, fontWeight: FontWeight.medium, textAlign: 'center', paddingHorizontal: 48, marginBottom: 64 },
  progressWrap: { width: 240, alignItems: 'center', gap: 16 },
  progressTrack: { width: '100%', height: 8, backgroundColor: Colors.slate100, borderRadius: 99, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: Colors.brand500, borderRadius: 99 },
  progressLabel: { fontSize: FontSize.sm, color: Colors.slate500, fontWeight: FontWeight.medium },
  footer: { paddingBottom: 48, alignItems: 'center' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.6)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99, borderWidth: 1, borderColor: Colors.slate200 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.emerald },
  statusText: { fontSize: 10, fontWeight: FontWeight.bold, color: Colors.slate600, letterSpacing: 1 },
});
