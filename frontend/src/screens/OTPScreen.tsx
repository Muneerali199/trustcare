import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';
import { useAuthStore } from '../store/authStore';
import { Ionicons } from '@expo/vector-icons';

export default function OTPScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sentOtp, setSentOtp] = useState('');
  const { sendOTP, verifyOTP } = useAuthStore();

  useEffect(() => {
    handleSendOTP();
  }, []);

  const handleSendOTP = async () => {
    try {
      const result = await sendOTP(phone || '');
      if (result.otp) {
        setSentOtp(result.otp);
        Alert.alert('OTP Sent', `Your OTP is: ${result.otp}`);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 4) {
      Alert.alert('Invalid OTP', 'Please enter a 4-digit OTP');
      return;
    }

    setIsLoading(true);
    try {
      await verifyOTP(phone || '', otp);
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.content}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Verify OTP</Text>
          <Text style={styles.subtitle}>
            Enter the 4-digit code sent to{' \n'}
            <Text style={styles.phone}>+91 {phone}</Text>
          </Text>
        </View>

        <View style={styles.form}>
          {sentOtp && (
            <View style={styles.demoOtpContainer}>
              <Ionicons name="information-circle" size={20} color={colors.secondary} />
              <Text style={styles.demoOtp}>Demo OTP: {sentOtp}</Text>
            </View>
          )}

          <TextInput
            style={styles.input}
            placeholder="Enter OTP"
            keyboardType="number-pad"
            maxLength={4}
            value={otp}
            onChangeText={setOtp}
            autoFocus
            textAlign="center"
          />

          <Button
            title="Verify & Continue"
            onPress={handleVerifyOTP}
            loading={isLoading}
            style={styles.button}
          />

          <TouchableOpacity onPress={handleSendOTP}>
            <Text style={styles.resendText}>Didn't receive? Resend OTP</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  backButton: {
    width: 40,
    height: 40,
    marginBottom: 24,
  },
  header: {
    marginBottom: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  phone: {
    fontWeight: '600',
    color: colors.text,
  },
  form: {
    gap: 24,
  },
  demoOtpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundGray,
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  demoOtp: {
    fontSize: 14,
    color: colors.secondary,
    fontWeight: '600',
  },
  input: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 64,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: 8,
    color: colors.text,
  },
  button: {
    marginTop: 8,
  },
  resendText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
});