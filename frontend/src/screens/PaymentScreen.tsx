import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';
import { Ionicons } from '@expo/vector-icons';

const paymentMethods = [
  { id: 'upi', name: 'UPI', icon: 'logo-google' },
  { id: 'card', name: 'Credit/Debit Card', icon: 'card' },
  { id: 'wallet', name: 'Wallet', icon: 'wallet' },
];

export default function PaymentScreen() {
  const { bookingId, totalPrice } = useLocalSearchParams<{ bookingId: string; totalPrice: string }>();
  const [selectedMethod, setSelectedMethod] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (!selectedMethod) {
      alert('Please select a payment method');
      return;
    }

    setLoading(true);

    // Simulate payment processing
    setTimeout(() => {
      setLoading(false);
      router.replace({
        pathname: '/booking-success',
        params: { bookingId },
      });
    }, 2000);
  };

  return (
    <View style={styles.container}>
      <Header title="Payment" showBack onBackPress={() => router.back()} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Amount to Pay</Text>
          <Text style={styles.amountValue}>₹{totalPrice}</Text>
        </View>

        <Text style={styles.sectionTitle}>Select Payment Method</Text>

        {paymentMethods.map((method) => (
          <TouchableOpacity
            key={method.id}
            style={[
              styles.methodCard,
              selectedMethod === method.id && styles.methodCardSelected,
            ]}
            onPress={() => setSelectedMethod(method.id)}
          >
            <View style={styles.methodInfo}>
              <Ionicons
                name={method.icon as any}
                size={24}
                color={selectedMethod === method.id ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.methodName,
                  selectedMethod === method.id && styles.methodNameSelected,
                ]}
              >
                {method.name}
              </Text>
            </View>
            <View
              style={[
                styles.radio,
                selectedMethod === method.id && styles.radioSelected,
              ]}
            >
              {selectedMethod === method.id && (
                <View style={styles.radioInner} />
              )}
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.demoNote}>
          <Ionicons name="information-circle" size={24} color={colors.secondary} />
          <Text style={styles.demoText}>
            This is a demo payment. No actual transaction will be processed.
          </Text>
        </View>

        <View style={styles.securityNote}>
          <Ionicons name="lock-closed" size={20} color={colors.verified} />
          <Text style={styles.securityText}>
            Your payment information is secure and encrypted
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={loading ? 'Processing...' : `Pay ₹${totalPrice}`}
          onPress={handlePayment}
          loading={loading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundGray,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  amountCard: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  amountLabel: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.9,
    marginBottom: 8,
  },
  amountValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.white,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  methodCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  methodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  methodName: {
    fontSize: 16,
    color: colors.text,
  },
  methodNameSelected: {
    fontWeight: '600',
    color: colors.primary,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  demoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondary + '10',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
    gap: 12,
  },
  demoText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.verified + '10',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    marginBottom: 24,
    gap: 8,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
  },
  footer: {
    padding: 20,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});