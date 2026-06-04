import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';
import useStore from '../store';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const { login, isLoading, error } = useStore();

  const handleLogin = async () => {
    if (!email || !password) return;
    const result = await login(email.trim().toLowerCase(), password);
    if (!result.success) return; // error shown from store
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Decorative blobs */}
        <View style={styles.blobTop} />
        <View style={styles.blobBottom} />

        {/* Logo */}
        <View style={styles.logoWrap}>
          <View style={styles.logoBox}><Text style={styles.logoIcon}>🏥</Text></View>
          <Text style={styles.brand}><Text style={styles.brandBlack}>NurseWear</Text><Text style={styles.brandTeal}>Connect</Text></Text>
          <Text style={styles.subtitle}>Sign in to access your nursing apparel and orders.</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>

          {error ? <View style={styles.errorBanner}><Text style={styles.errorText}>{error}</Text></View> : null}

          <View style={styles.field}>
            <Text style={styles.label}>Email address</Text>
            <TextInput style={styles.input} placeholder="you@example.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholderTextColor={Colors.slate400} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passRow}>
              <TextInput style={[styles.input, { flex: 1, borderWidth: 0, paddingRight: 0 }]} placeholder="••••••••" value={password} onChangeText={setPassword} secureTextEntry={!showPass} placeholderTextColor={Colors.slate400} />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                <Text style={styles.eyeText}>{showPass ? '🙈' : '👁'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={[styles.loginBtn, (!email || !password) && styles.loginBtnDisabled]} onPress={handleLogin} disabled={isLoading || !email || !password}>
            {isLoading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.loginBtnText}>Sign In</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={styles.registerLink} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLinkText}>Don't have an account? <Text style={styles.registerLinkBold}>Create one</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: Colors.slate50, padding: Spacing.xl },
  blobTop: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: Colors.brand100, opacity: 0.4, top: -60, left: -60 },
  blobBottom: { position: 'absolute', width: 240, height: 240, borderRadius: 120, backgroundColor: Colors.blue100, opacity: 0.3, bottom: -60, right: -60 },
  logoWrap: { alignItems: 'center', paddingTop: 60, paddingBottom: 32 },
  logoBox: { width: 72, height: 72, borderRadius: Radius.xl, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', ...Shadow.md, marginBottom: 12 },
  logoIcon: { fontSize: 36 },
  brand: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, marginBottom: 8 },
  brandBlack: { color: Colors.slate900 },
  brandTeal: { color: Colors.brand500 },
  subtitle: { fontSize: FontSize.md, color: Colors.slate500, textAlign: 'center' },
  card: { backgroundColor: Colors.white, borderRadius: Radius.xxl, padding: Spacing.xl, ...Shadow.md },
  cardTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: Spacing.lg },
  errorBanner: { backgroundColor: '#FEF2F2', borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.md },
  errorText: { color: Colors.rose, fontSize: FontSize.sm },
  field: { marginBottom: Spacing.lg },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.slate700, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: Colors.slate200, borderRadius: Radius.md, padding: Spacing.md, fontSize: FontSize.base, color: Colors.slate900, backgroundColor: Colors.slate50 },
  passRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: Colors.slate200, borderRadius: Radius.md, backgroundColor: Colors.slate50, paddingLeft: Spacing.md },
  eyeBtn: { padding: Spacing.md },
  eyeText: { fontSize: 18 },
  loginBtn: { backgroundColor: Colors.brand600, borderRadius: Radius.full, padding: 16, alignItems: 'center', marginTop: Spacing.sm },
  loginBtnDisabled: { opacity: 0.5 },
  loginBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  registerLink: { marginTop: Spacing.lg, alignItems: 'center' },
  registerLinkText: { fontSize: FontSize.sm, color: Colors.slate500 },
  registerLinkBold: { color: Colors.brand600, fontWeight: FontWeight.bold },
});
