import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';

export default function RootLayout() {
  const { loadUser, isLoading } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, []);

  if (isLoading) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="phone-login" />
      <Stack.Screen name="otp" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="booking-details" />
      <Stack.Screen name="caregivers" />
      <Stack.Screen name="caregiver-detail" />
      <Stack.Screen name="booking-summary" />
      <Stack.Screen name="payment" />
      <Stack.Screen name="booking-success" />
      <Stack.Screen name="booking-detail" />
      <Stack.Screen name="rating" />
    </Stack>
  );
}