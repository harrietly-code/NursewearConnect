import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';
import useStore from '../store';

const ROLES = [
  { key: 'student', label: 'Student Nurse', emoji: '🎓', accent: Colors.brand600, bg: Colors.brand100 },
  { key: 'nurse',   label: 'Nurse',         emoji: '🏥', accent: Colors.skyBlue500, bg: Colors.skyBlue100 },
  { key: 'vendor',  label: 'Vendor',        emoji: '🏪', accent: Colors.blue500,    bg: Colors.blue100 },
];

const STEPS = ['Identity', 'Details', 'Security'];

export default function RegisterScreen({ navigation }) {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('');
  const [businessDesc, setBusinessDesc] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const { register, isLoading, error } = useStore();

  const canNext = () => {
    if (step === 1) return fullName.trim() && email.includes('@') && phone.trim();
    if (step === 2) return role === 'vendor' ? businessName.trim() && location.trim() : true;
    if (step === 3) return password.length >= 8 && password === confirmPassword && agreed;
    return false;
  };

  const handleNext = () => { if (step < 3) setStep(step + 1); else handleSubmit(); };

  const handleSubmit = async () => {
    const data = { full_name: fullName, email: email.trim().toLowerCase(), phone_number: phone, password, role };
    if (role === 'vendor') { data.business_name = businessName; data.location = location; data.business_description = businessDesc; }
    const result = await register(data);
    if (result.success) {
      if (role === 'vendor') navigation.replace('Login');
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.blobTop} />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => step > 1 ? setStep(step - 1) : navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Create Account</Text>
            <Text style={styles.headerSub}>Step {step} of {STEPS.length} — {STEPS[step - 1]}</Text>
          </View>
        </View>

        {/* Stepper */}
        <View style={styles.stepperRow}>
          {STEPS.map((s, i) => (
            <React.Fragment key={i}>
              <View style={[styles.stepDot, i + 1 <= step && styles.stepDotActive]}>
                <Text style={[styles.stepNum, i + 1 <= step && styles.stepNumActive]}>{i + 1 < step ? '✓' : i + 1}</Text>
              </View>
              {i < STEPS.length - 1 && <View style={[styles.stepLine, i + 1 < step && styles.stepLineActive]} />}
            </React.Fragment>
          ))}
        </View>

        <View style={styles.card}>
          {error ? <View style={styles.errorBanner}><Text style={styles.errorText}>{error}</Text></View> : null}

          {/* STEP 1 */}
          {step === 1 && (
            <>
              <Text style={styles.sectionTitle}>Who are you?</Text>
              <View style={styles.roleRow}>
                {ROLES.map(r => (
                  <TouchableOpacity key={r.key} style={[styles.roleCard, role === r.key && { borderColor: r.accent, borderWidth: 2, backgroundColor: r.bg }]} onPress={() => setRole(r.key)}>
                    <Text style={styles.roleEmoji}>{r.emoji}</Text>
                    <Text style={[styles.roleLabel, role === r.key && { color: r.accent, fontWeight: FontWeight.bold }]}>{r.label}</Text>
                    {role === r.key && <View style={[styles.roleCheck, { backgroundColor: r.accent }]}><Text style={styles.roleCheckMark}>✓</Text></View>}
                  </TouchableOpacity>
                ))}
              </View>
              <Field label="Full Name" value={fullName} onChange={setFullName} placeholder="Jane Doe" />
              <Field label="Email Address" value={email} onChange={setEmail} placeholder="you@example.com" keyboardType="email-address" />
              <Field label="Phone Number" value={phone} onChange={setPhone} placeholder="+254 7XX XXX XXX" keyboardType="phone-pad" />
            </>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <>
              {role === 'vendor' ? (
                <>
                  <Text style={styles.sectionTitle}>Business Details</Text>
                  <Field label="Business Name" value={businessName} onChange={setBusinessName} placeholder="Elite Scrubs Ltd" />
                  <Field label="Location" value={location} onChange={setLocation} placeholder="Nairobi, Kenya" />
                  <Field label="Business Description" value={businessDesc} onChange={setBusinessDesc} placeholder="Tell customers about your products..." multiline />
                </>
              ) : (
                <>
                  <Text style={styles.sectionTitle}>Body Measurements</Text>
                  <Text style={styles.measureNote}>
                    NurseWear Connect allows you to save your body measurements. Whether you're a student nurse or a practicing nurse, you can skip this for now and add them later in your profile.
                  </Text>
                  <View style={styles.measureTip}>
                    <Text style={styles.measureTipText}>💡 Tip: Having your measurements ready helps vendors provide accurate tailoring for your scrubs, lab coats, and other nursing apparel.</Text>
                  </View>
                </>
              )}
            </>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <>
              <Text style={styles.sectionTitle}>Secure your account</Text>
              <Field label="Password" value={password} onChange={setPassword} placeholder="Min. 8 characters" secureTextEntry={!showPass} rightEl={<TouchableOpacity onPress={() => setShowPass(!showPass)}><Text>{showPass ? '🙈' : '👁'}</Text></TouchableOpacity>} />
              {password.length > 0 && (
                <View style={styles.passStrength}>
                  {['8+ chars', 'Uppercase', 'Number'].map((c, i) => {
                    const checks = [password.length >= 8, /[A-Z]/.test(password), /\d/.test(password)];
                    return <View key={i} style={[styles.strengthBadge, checks[i] && styles.strengthBadgeOk]}><Text style={[styles.strengthText, checks[i] && styles.strengthTextOk]}>{checks[i] ? '✓ ' : '○ '}{c}</Text></View>;
                  })}
                </View>
              )}
              <Field label="Confirm Password" value={confirmPassword} onChange={setConfirmPassword} placeholder="Repeat password" secureTextEntry={!showPass} />
              <TouchableOpacity style={styles.agreeRow} onPress={() => setAgreed(!agreed)}>
                <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>{agreed && <Text style={styles.checkMark}>✓</Text>}</View>
                <Text style={styles.agreeText}>I agree to the Terms of Service and Privacy Policy</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity style={[styles.nextBtn, !canNext() && styles.nextBtnDisabled]} onPress={handleNext} disabled={!canNext() || isLoading}>
            {isLoading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.nextBtnText}>{step === 3 ? 'Create Account' : 'Continue'}</Text>}
          </TouchableOpacity>

          {step === 1 && (
            <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLinkText}>Already have an account? <Text style={styles.loginLinkBold}>Sign in</Text></Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, value, onChange, placeholder, keyboardType, secureTextEntry, multiline, rightEl }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={rightEl ? styles.inputRow : null}>
        <TextInput style={[styles.input, rightEl && { flex: 1, borderWidth: 0 }, multiline && { height: 80, textAlignVertical: 'top' }, rightEl && { paddingRight: 0 }]} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={Colors.slate400} keyboardType={keyboardType || 'default'} secureTextEntry={secureTextEntry} multiline={multiline} autoCapitalize="none" />
        {rightEl && <View style={styles.inputRightEl}>{rightEl}</View>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: Colors.slate50, padding: Spacing.xl },
  blobTop: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: Colors.brand100, opacity: 0.3, top: -80, right: -60 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 40, marginBottom: 24 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', ...Shadow.sm },
  backArrow: { fontSize: 20, color: Colors.slate900 },
  headerTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900 },
  headerSub: { fontSize: FontSize.sm, color: Colors.slate500 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  stepDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.slate200, alignItems: 'center', justifyContent: 'center' },
  stepDotActive: { backgroundColor: Colors.brand600 },
  stepNum: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.slate500 },
  stepNumActive: { color: Colors.white },
  stepLine: { flex: 1, height: 2, backgroundColor: Colors.slate200 },
  stepLineActive: { backgroundColor: Colors.brand600 },
  card: { backgroundColor: Colors.white, borderRadius: Radius.xxl, padding: Spacing.xl, ...Shadow.md },
  errorBanner: { backgroundColor: '#FEF2F2', borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.md },
  errorText: { color: Colors.rose, fontSize: FontSize.sm },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: Spacing.lg },
  roleRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.xl },
  roleCard: { flex: 1, borderRadius: Radius.lg, borderWidth: 1.5, borderColor: Colors.slate200, backgroundColor: Colors.slate50, alignItems: 'center', padding: Spacing.md, gap: 4 },
  roleEmoji: { fontSize: 24 },
  roleLabel: { fontSize: FontSize.xs, color: Colors.slate600, textAlign: 'center' },
  roleCheck: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', position: 'absolute', top: 6, right: 6 },
  roleCheckMark: { color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold },
  measureNote: { fontSize: FontSize.base, color: Colors.slate600, lineHeight: 22, marginBottom: Spacing.md },
  measureTip: { backgroundColor: Colors.brand50, borderRadius: Radius.md, padding: Spacing.md },
  measureTipText: { fontSize: FontSize.sm, color: Colors.brand700, lineHeight: 20 },
  field: { marginBottom: Spacing.lg },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.slate700, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: Colors.slate200, borderRadius: Radius.md, padding: Spacing.md, fontSize: FontSize.base, color: Colors.slate900, backgroundColor: Colors.slate50 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: Colors.slate200, borderRadius: Radius.md, backgroundColor: Colors.slate50, paddingLeft: Spacing.md },
  inputRightEl: { padding: Spacing.md },
  passStrength: { flexDirection: 'row', gap: 6, marginTop: -Spacing.md, marginBottom: Spacing.md },
  strengthBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.slate100, borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3 },
  strengthBadgeOk: { backgroundColor: Colors.brand100 },
  strengthText: { fontSize: 10, color: Colors.slate400 },
  strengthTextOk: { color: Colors.brand700 },
  agreeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: Spacing.lg },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 1.5, borderColor: Colors.slate300, marginTop: 2, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: Colors.brand600, borderColor: Colors.brand600 },
  checkMark: { color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold },
  agreeText: { flex: 1, fontSize: FontSize.sm, color: Colors.slate500, lineHeight: 20 },
  nextBtn: { backgroundColor: Colors.brand600, borderRadius: Radius.full, padding: 16, alignItems: 'center' },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  loginLink: { marginTop: Spacing.lg, alignItems: 'center' },
  loginLinkText: { fontSize: FontSize.sm, color: Colors.slate500 },
  loginLinkBold: { color: Colors.brand600, fontWeight: FontWeight.bold },
});
