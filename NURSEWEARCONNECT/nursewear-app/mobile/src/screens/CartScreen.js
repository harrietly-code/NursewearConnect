import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { Colors, FontSize, FontWeight, Radius, Spacing, Shadow } from '../theme';
import useStore from '../store';
import { paymentsAPI } from '../services/api';

const STEPS = ['Review', 'Address', 'Payment', 'Done'];

export default function CartScreen({ navigation }) {
  const { user, cart, removeFromCart, updateCartQuantity, placeOrder, clearCart } = useStore();
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone_number || '');
  const [shippingMethod, setShippingMethod] = useState('Standard');
  const [paying, setPaying] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [paymentId, setPaymentId] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);

  const role = user?.role || 'student';
  const discountRate = role === 'student' ? 0.20 : role === 'nurse' ? 0.10 : 0;
  const subtotal = cart.reduce((s, i) => s + i.product.price_kes * i.quantity, 0);
  const discount = Math.round(subtotal * discountRate);
  const shippingCost = shippingMethod === 'Express' ? 500 : 0;
  const tax = Math.round((subtotal - discount) * 0.16);
  const total = subtotal - discount + tax + shippingCost;

  const handlePlaceOrder = async () => {
    if (!address.trim()) { Alert.alert('Address required'); return; }
    const result = await placeOrder(address);
    if (result.success) { setOrderId(result.order_id); setStep(3); }
    else Alert.alert('Order failed', result.error);
  };

  const handlePayment = async () => {
    if (!orderId) return;
    setPaying(true);
    try {
      const res = await paymentsAPI.initiate({ order_id: orderId, phone_number: phone.replace(/\D/g, ''), amount: total });
      setPaymentId(res.data.payment_id);
      setPaymentStatus('STK Push sent to ' + phone + '. Enter your M-Pesa PIN.');
      setStep(4);
    } catch (e) {
      Alert.alert('Payment failed', e.response?.data?.error || 'Try again');
    } finally { setPaying(false); }
  };

  if (cart.length === 0 && step === 1) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyEmoji}>🛒</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySub}>Add some nursing apparel to get started</Text>
        <TouchableOpacity style={styles.shopBtn} onPress={() => navigation.navigate('Catalog')}>
          <Text style={styles.shopBtnText}>Browse Products</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step > 1 ? setStep(step - 1) : navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <Text style={styles.headerStep}>Step {step}/{STEPS.length}</Text>
      </View>

      {/* Stepper */}
      <View style={styles.stepperRow}>
        {STEPS.map((s, i) => (
          <React.Fragment key={i}>
            <View style={[styles.stepDot, i + 1 <= step && styles.stepDotActive]}>
              <Text style={[styles.stepLabel, i + 1 <= step && styles.stepLabelActive]}>{i + 1 < step ? '✓' : i + 1}</Text>
            </View>
            {i < STEPS.length - 1 && <View style={[styles.stepLine, i + 1 < step && styles.stepLineActive]} />}
          </React.Fragment>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        {/* STEP 1: Review */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.sectionTitle}>Order Review</Text>
            {cart.map((item) => (
              <View key={item.product.id} style={styles.cartItem}>
                <View style={styles.cartItemImg}><Text style={{ fontSize: 36 }}>👕</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cartItemName} numberOfLines={2}>{item.product.name}</Text>
                  <Text style={styles.cartItemMeta}>{item.size ? `Size: ${item.size}` : ''} {item.color ? `• ${item.color}` : ''}</Text>
                  <Text style={styles.cartItemPrice}>KSh {(item.product.price_kes * item.quantity).toLocaleString()}</Text>
                </View>
                <View style={styles.qtyRow}>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => updateCartQuantity(item.product.id, item.quantity - 1)}><Text style={styles.qtyBtnText}>−</Text></TouchableOpacity>
                  <Text style={styles.qtyNum}>{item.quantity}</Text>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => updateCartQuantity(item.product.id, item.quantity + 1)}><Text style={styles.qtyBtnText}>+</Text></TouchableOpacity>
                </View>
              </View>
            ))}
            <OrderSummary subtotal={subtotal} discount={discount} discountRate={discountRate} shippingCost={shippingCost} tax={tax} total={total} shippingMethod={shippingMethod} setShippingMethod={setShippingMethod} />
          </View>
        )}

        {/* STEP 2: Address */}
        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <View style={styles.field}>
              <Text style={styles.label}>Full Address</Text>
              <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="e.g. Baraton Campus, Eldoret" multiline placeholderTextColor={Colors.slate400} />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Phone Number (M-Pesa)</Text>
              <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="+254 7XX XXX XXX" keyboardType="phone-pad" placeholderTextColor={Colors.slate400} />
            </View>
          </View>
        )}

        {/* STEP 3: Payment */}
        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.sectionTitle}>Payment</Text>
            <View style={styles.mpesaCard}>
              <Text style={styles.mpesaLogo}>M-PESA</Text>
              <Text style={styles.mpesaLabel}>Pay via M-Pesa STK Push</Text>
              <Text style={styles.mpesaPhone}>{phone}</Text>
              <Text style={styles.mpesaAmount}>KSh {total.toLocaleString()}</Text>
              <Text style={styles.mpesaNote}>A payment prompt will be sent to your phone. Enter your M-Pesa PIN to confirm.</Text>
            </View>
          </View>
        )}

        {/* STEP 4: Success */}
        {step === 4 && (
          <View style={styles.successContent}>
            <View style={styles.successIcon}><Text style={{ fontSize: 64 }}>✅</Text></View>
            <Text style={styles.successTitle}>Order Placed!</Text>
            {paymentStatus && <Text style={styles.successMessage}>{paymentStatus}</Text>}
            <Text style={styles.successSub}>Thank you for your order. You'll receive updates via notifications.</Text>
            <TouchableOpacity style={styles.shopBtn} onPress={() => { clearCart(); navigation.navigate('Orders'); }}>
              <Text style={styles.shopBtnText}>Track My Order</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.continueLink} onPress={() => { clearCart(); navigation.navigate('Catalog'); }}>
              <Text style={styles.continueLinkText}>Continue Shopping</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* CTA */}
      {step < 4 && (
        <View style={styles.ctaBar}>
          <View>
            <Text style={styles.ctaTotal}>KSh {total.toLocaleString()}</Text>
            <Text style={styles.ctaLabel}>{STEPS[step - 1]}</Text>
          </View>
          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={step === 1 ? () => setStep(2) : step === 2 ? handlePlaceOrder : step === 3 ? handlePayment : null}
            disabled={paying}
          >
            {paying ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.ctaBtnText}>{step === 3 ? 'Pay Now' : 'Continue →'}</Text>}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function OrderSummary({ subtotal, discount, discountRate, shippingCost, tax, total, shippingMethod, setShippingMethod }) {
  return (
    <View style={styles.summaryBox}>
      <Text style={styles.summaryTitle}>Order Summary</Text>
      {discountRate > 0 && <Row label={`Discount (${discountRate * 100}%)`} val={`-KSh ${discount.toLocaleString()}`} green />}
      <Row label="Subtotal" val={`KSh ${subtotal.toLocaleString()}`} />
      <Row label="Tax (16%)" val={`KSh ${tax.toLocaleString()}`} />
      <View style={styles.shippingRow}>
        <Text style={styles.summaryKey}>Shipping</Text>
        {['Standard', 'Express'].map(m => (
          <TouchableOpacity key={m} style={[styles.shippingChip, shippingMethod === m && styles.shippingChipActive]} onPress={() => setShippingMethod(m)}>
            <Text style={[styles.shippingChipText, shippingMethod === m && styles.shippingChipTextActive]}>{m}{m === 'Express' ? ' +500' : ' Free'}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.divider} />
      <Row label="Total" val={`KSh ${total.toLocaleString()}`} bold />
    </View>
  );
}

function Row({ label, val, bold, green }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryKey, bold && styles.summaryKeyBold]}>{label}</Text>
      <Text style={[styles.summaryVal, bold && styles.summaryValBold, green && { color: Colors.emerald }]}>{val}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.slate50 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: 52, paddingBottom: Spacing.md, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.slate100 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.slate100, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backArrow: { fontSize: 18 },
  headerTitle: { flex: 1, fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.slate900 },
  headerStep: { fontSize: FontSize.sm, color: Colors.slate400 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, backgroundColor: Colors.white },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.slate200, alignItems: 'center', justifyContent: 'center' },
  stepDotActive: { backgroundColor: Colors.brand600 },
  stepLabel: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.slate500 },
  stepLabelActive: { color: Colors.white },
  stepLine: { flex: 1, height: 2, backgroundColor: Colors.slate200 },
  stepLineActive: { backgroundColor: Colors.brand600 },
  stepContent: { padding: Spacing.xl },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: Spacing.lg },
  cartItem: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: Radius.xl, marginBottom: Spacing.md, padding: Spacing.md, gap: 12, ...Shadow.sm, alignItems: 'center' },
  cartItemImg: { width: 72, height: 72, borderRadius: Radius.lg, backgroundColor: Colors.slate50, alignItems: 'center', justifyContent: 'center' },
  cartItemName: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.slate900, flex: 1 },
  cartItemMeta: { fontSize: FontSize.xs, color: Colors.slate400, marginTop: 2 },
  cartItemPrice: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.brand600, marginTop: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.slate100, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontSize: FontSize.lg, color: Colors.slate700, lineHeight: 22 },
  qtyNum: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.slate900, minWidth: 20, textAlign: 'center' },
  summaryBox: { backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.lg, ...Shadow.sm, marginTop: Spacing.md },
  summaryTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: Spacing.md },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  summaryKey: { fontSize: FontSize.sm, color: Colors.slate500 },
  summaryKeyBold: { fontWeight: FontWeight.bold, color: Colors.slate900, fontSize: FontSize.base },
  summaryVal: { fontSize: FontSize.sm, color: Colors.slate700 },
  summaryValBold: { fontWeight: FontWeight.bold, color: Colors.brand600, fontSize: FontSize.base },
  shippingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  shippingChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.slate200, backgroundColor: Colors.slate50 },
  shippingChipActive: { backgroundColor: Colors.brand600, borderColor: Colors.brand600 },
  shippingChipText: { fontSize: FontSize.xs, color: Colors.slate600 },
  shippingChipTextActive: { color: Colors.white, fontWeight: FontWeight.bold },
  divider: { height: 1, backgroundColor: Colors.slate100, marginVertical: 8 },
  field: { marginBottom: Spacing.lg },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.slate700, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: Colors.slate200, borderRadius: Radius.md, padding: Spacing.md, fontSize: FontSize.base, color: Colors.slate900, backgroundColor: Colors.white, minHeight: 48 },
  mpesaCard: { backgroundColor: '#00A650', borderRadius: Radius.xl, padding: Spacing.xl, alignItems: 'center', gap: 8 },
  mpesaLogo: { color: Colors.white, fontSize: 28, fontWeight: FontWeight.extrabold, letterSpacing: 2 },
  mpesaLabel: { color: 'rgba(255,255,255,0.8)', fontSize: FontSize.sm },
  mpesaPhone: { color: Colors.white, fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  mpesaAmount: { color: Colors.white, fontSize: FontSize.xxxl, fontWeight: FontWeight.extrabold },
  mpesaNote: { color: 'rgba(255,255,255,0.8)', fontSize: FontSize.xs, textAlign: 'center', marginTop: 8 },
  successContent: { padding: Spacing.xl, alignItems: 'center', paddingTop: 60 },
  successIcon: { marginBottom: Spacing.xl },
  successTitle: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: Spacing.md },
  successMessage: { fontSize: FontSize.base, color: Colors.emerald, textAlign: 'center', marginBottom: Spacing.md },
  successSub: { fontSize: FontSize.base, color: Colors.slate500, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.xxl },
  shopBtn: { backgroundColor: Colors.brand600, borderRadius: Radius.full, paddingHorizontal: 32, paddingVertical: 14, marginBottom: Spacing.md },
  shopBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  continueLink: { padding: Spacing.md },
  continueLinkText: { color: Colors.slate500, fontSize: FontSize.sm },
  ctaBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: Colors.white, padding: Spacing.xl, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: Colors.slate100 },
  ctaTotal: { fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: Colors.brand600 },
  ctaLabel: { fontSize: FontSize.xs, color: Colors.slate400 },
  ctaBtn: { backgroundColor: Colors.brand600, borderRadius: Radius.full, paddingHorizontal: 28, paddingVertical: 14 },
  ctaBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.slate50, padding: Spacing.xl },
  emptyEmoji: { fontSize: 72, marginBottom: Spacing.xl },
  emptyTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.slate900, marginBottom: Spacing.md },
  emptySub: { fontSize: FontSize.base, color: Colors.slate500, textAlign: 'center', marginBottom: Spacing.xxl },
});
