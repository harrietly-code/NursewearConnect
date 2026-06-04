import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';
import useStore from '../store';

const ROLE_LABEL = { student: '🎓 Student Nurse', nurse: '🏥 Nurse', vendor: '🏪 Vendor', admin: '⚙️ Admin' };

export default function ProfileScreen() {
  const { user, updateProfile, logout } = useStore();
  const [showEdit, setShowEdit] = useState(false);
  const [showMeasurements, setShowMeasurements] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit state
  const [name, setName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone_number || '');
  const [address, setAddress] = useState(user?.address || '');
  const [businessName, setBusinessName] = useState(user?.business_name || '');
  const [businessLocation, setBusinessLocation] = useState(user?.location || '');
  const [bio, setBio] = useState(user?.business_description || '');
  const [bust, setBust] = useState(user?.measurements?.bust || '');
  const [waist, setWaist] = useState(user?.measurements?.waist || '');
  const [hips, setHips] = useState(user?.measurements?.hips || '');

  const isVendor = user?.role === 'vendor';
  const isStudent = user?.role === 'student' || user?.role === 'nurse';

  const handleSaveProfile = async () => {
    setSaving(true);
    const data = { full_name: name, phone_number: phone };
    if (isVendor) { data.business_name = businessName; data.location = businessLocation; data.business_description = bio; }
    await updateProfile(data);
    setSaving(false); setShowEdit(false);
  };

  const handleSaveMeasurements = async () => {
    setSaving(true);
    await updateProfile({ measurements: { bust, waist, hips } });
    setSaving(false); setShowMeasurements(false);
  };

  const profileSections = [
    { icon: '📦', label: 'Orders', sub: 'Track your orders' },
    { icon: '❤️', label: 'Favourites', sub: 'Your saved items' },
    isStudent && { icon: '📐', label: 'Measurements', sub: `Bust: ${user?.measurements?.bust || '—'} • Waist: ${user?.measurements?.waist || '—'}`, onPress: () => setShowMeasurements(true) },
    isVendor && { icon: '🏪', label: 'Business Details', sub: user?.business_name || 'Set up your store', onPress: () => setShowEdit(true) },
    { icon: '🔔', label: 'Notifications', sub: 'Manage alerts' },
    { icon: '🔒', label: 'Privacy & Security', sub: 'Password & data' },
    { icon: '❓', label: 'Help & Support', sub: 'FAQs & contact' },
    { icon: '🚪', label: 'Log Out', sub: 'Sign out of your account', danger: true, onPress: () => setShowLogout(true) },
  ].filter(Boolean);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarEmoji}>{user?.role === 'vendor' ? '🏪' : '👤'}</Text>
        </View>
        <Text style={styles.userName}>{user?.full_name || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        <View style={styles.roleBadge}><Text style={styles.roleBadgeText}>{ROLE_LABEL[user?.role] || user?.role}</Text></View>
        <TouchableOpacity style={styles.editBtn} onPress={() => setShowEdit(true)}>
          <Text style={styles.editBtnText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}><Text style={styles.statNum}>12</Text><Text style={styles.statLabel}>Orders</Text></View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}><Text style={styles.statNum}>5</Text><Text style={styles.statLabel}>Reviews</Text></View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}><Text style={styles.statNum}>3</Text><Text style={styles.statLabel}>Favourites</Text></View>
      </View>

      {/* Sections */}
      <View style={styles.sectionCard}>
        {profileSections.map((sec, i) => (
          <TouchableOpacity key={i} style={[styles.sectionRow, i === profileSections.length - 1 && { borderBottomWidth: 0 }]} onPress={sec.onPress || (() => {})}>
            <View style={[styles.secIcon, sec.danger && { backgroundColor: '#FEF2F2' }]}>
              <Text style={styles.secEmoji}>{sec.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.secLabel, sec.danger && { color: Colors.rose }]}>{sec.label}</Text>
              <Text style={styles.secSub}>{sec.sub}</Text>
            </View>
            {!sec.danger && <Text style={styles.chevron}>›</Text>}
          </TouchableOpacity>
        ))}
      </View>

      {/* Edit Profile Modal */}
      <Modal visible={showEdit} animationType="slide" transparent onRequestClose={() => setShowEdit(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.handle} />
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <ScrollView>
              <Field label="Full Name" value={name} onChange={setName} />
              <Field label="Phone Number" value={phone} onChange={setPhone} keyboardType="phone-pad" />
              {isVendor && <>
                <Field label="Business Name" value={businessName} onChange={setBusinessName} />
                <Field label="Location" value={businessLocation} onChange={setBusinessLocation} />
                <Field label="Business Description" value={bio} onChange={setBio} multiline />
              </>}
            </ScrollView>
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowEdit(false)}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile} disabled={saving}>
                {saving ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Measurements Modal */}
      <Modal visible={showMeasurements} animationType="slide" transparent onRequestClose={() => setShowMeasurements(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.handle} />
            <Text style={styles.modalTitle}>Body Measurements</Text>
            <Field label='Bust (inches, e.g. "36")"' value={bust} onChange={setBust} keyboardType="numeric" />
            <Field label='Waist (inches, e.g. "28")"' value={waist} onChange={setWaist} keyboardType="numeric" />
            <Field label='Hips (inches, e.g. "38")"' value={hips} onChange={setHips} keyboardType="numeric" />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowMeasurements(false)}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveMeasurements} disabled={saving}>
                {saving ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.saveBtnText}>Save</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Logout Confirm */}
      <Modal visible={showLogout} transparent animationType="fade" onRequestClose={() => setShowLogout(false)}>
        <View style={styles.alertOverlay}>
          <View style={styles.alertBox}>
            <Text style={styles.alertTitle}>Log Out</Text>
            <Text style={styles.alertMsg}>Are you sure you want to log out of your account?</Text>
            <View style={styles.alertBtns}>
              <TouchableOpacity style={styles.alertCancelBtn} onPress={() => setShowLogout(false)}><Text style={styles.alertCancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.alertLogoutBtn} onPress={() => { setShowLogout(false); logout(); }}><Text style={styles.alertLogoutText}>Log Out</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function Field({ label, value, onChange, keyboardType, multiline }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput style={[styles.fieldInput, multiline && { height: 80, textAlignVertical: 'top' }]} value={value} onChangeText={onChange} keyboardType={keyboardType || 'default'} multiline={multiline} autoCapitalize="none" placeholderTextColor={Colors.slate400} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.slate50 },
  hero: { backgroundColor: Colors.white, alignItems: 'center', paddingTop: 60, paddingBottom: 24, paddingHorizontal: Spacing.xl },
  avatarCircle: { width: 88, height: 88, borderRadius: 44, backgroundColor: Colors.brand100, alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 3, borderColor: Colors.brand200 },
  avatarEmoji: { fontSize: 44 },
  userName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900 },
  userEmail: { fontSize: FontSize.sm, color: Colors.slate400, marginTop: 2 },
  roleBadge: { backgroundColor: Colors.brand50, borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 4, marginTop: 8, borderWidth: 1, borderColor: Colors.brand200 },
  roleBadgeText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.brand700 },
  editBtn: { marginTop: 12, backgroundColor: Colors.slate100, borderRadius: Radius.full, paddingHorizontal: 20, paddingVertical: 8 },
  editBtnText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.slate700 },
  statsRow: { flexDirection: 'row', backgroundColor: Colors.white, marginVertical: Spacing.md, paddingVertical: Spacing.lg },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: Colors.slate100 },
  statNum: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900 },
  statLabel: { fontSize: FontSize.xs, color: Colors.slate400, marginTop: 2 },
  sectionCard: { marginHorizontal: Spacing.lg, backgroundColor: Colors.white, borderRadius: Radius.xl, overflow: 'hidden', ...Shadow.sm },
  sectionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.lg, paddingHorizontal: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.slate50, gap: 12 },
  secIcon: { width: 40, height: 40, borderRadius: Radius.md, backgroundColor: Colors.slate50, alignItems: 'center', justifyContent: 'center' },
  secEmoji: { fontSize: 20 },
  secLabel: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.slate900 },
  secSub: { fontSize: FontSize.xs, color: Colors.slate400, marginTop: 1 },
  chevron: { fontSize: FontSize.xl, color: Colors.slate300 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modal: { backgroundColor: Colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.xl, maxHeight: '85%' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.slate200, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: 16 },
  field: { marginBottom: Spacing.lg },
  fieldLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.slate700, marginBottom: 6 },
  fieldInput: { borderWidth: 1, borderColor: Colors.slate200, borderRadius: Radius.md, padding: Spacing.md, fontSize: FontSize.base, color: Colors.slate900, backgroundColor: Colors.slate50 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8, paddingBottom: 16 },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: Colors.slate200, borderRadius: Radius.full, padding: 14, alignItems: 'center' },
  cancelText: { fontSize: FontSize.base, color: Colors.slate600, fontWeight: FontWeight.semibold },
  saveBtn: { flex: 2, backgroundColor: Colors.brand600, borderRadius: Radius.full, padding: 14, alignItems: 'center' },
  saveBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  alertOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  alertBox: { backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.xl, width: '80%' },
  alertTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: 8 },
  alertMsg: { fontSize: FontSize.base, color: Colors.slate500, marginBottom: 20 },
  alertBtns: { flexDirection: 'row', gap: 12 },
  alertCancelBtn: { flex: 1, borderWidth: 1, borderColor: Colors.slate200, borderRadius: Radius.full, padding: 12, alignItems: 'center' },
  alertCancelText: { color: Colors.slate600, fontWeight: FontWeight.semibold },
  alertLogoutBtn: { flex: 1, backgroundColor: Colors.rose, borderRadius: Radius.full, padding: 12, alignItems: 'center' },
  alertLogoutText: { color: Colors.white, fontWeight: FontWeight.bold },
});
