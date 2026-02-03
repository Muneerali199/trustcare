import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { BookingWithCaregiver, Booking, Caregiver } from '../types';

const statusConfig: Record<string, { color: string; steps: string[] }> = {
  confirmed: {
    color: colors.secondary,
    steps: ['Booking Confirmed', 'Caregiver Assigned', 'Waiting for Service'],
  },
  'in-progress': {
    color: colors.warning,
    steps: ['Caregiver Arrived', 'Service in Progress', 'Almost Complete'],
  },
  completed: {
    color: colors.success,
    steps: ['Service Completed', 'Payment Received', 'Thank You!'],
  },
};

export default function BookingDetailScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<BookingWithCaregiver | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBooking();
  }, []);

  const loadBooking = async () => {
    try {
      const response = await api.get(`/bookings/${bookingId}`);
      const bookingData: Booking = response.data;

      // Load caregiver details
      try {
        const caregiverResponse = await api.get(`/caregivers/${bookingData.caregiverId}`);
        setBooking({ ...bookingData, caregiver: caregiverResponse.data });
      } catch {
        setBooking(bookingData);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load booking details');
      console.error('Failed to load booking', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRateService = () => {
    if (!booking) return;
    router.push({
      pathname: '/rating',
      params: { bookingId: booking.id },
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title="Booking Details" showBack onBackPress={() => router.back()} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.container}>
        <Header title="Booking Details" showBack onBackPress={() => router.back()} />
        <View style={styles.loadingContainer}>
          <Text>Booking not found</Text>
        </View>
      </View>
    );
  }

  const status = statusConfig[booking.status] || statusConfig.confirmed;

  return (
    <View style={styles.container}>
      <Header title="Booking Details" showBack onBackPress={() => router.back()} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status Timeline */}
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>Service Status</Text>
          <View style={styles.timeline}>
            {status.steps.map((step, index) => (
              <View key={index} style={styles.timelineItem}>
                <View style={[styles.timelineDot, { backgroundColor: status.color }]}>
                  {index === 0 && <Ionicons name="checkmark" size={16} color={colors.white} />}
                </View>
                {index < status.steps.length - 1 && <View style={styles.timelineLine} />}
                <Text style={styles.timelineText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Caregiver Info */}
        {booking.caregiver && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Caregiver</Text>
            <View style={styles.caregiverCard}>
              <Image source={{ uri: booking.caregiver.photo }} style={styles.photo} />
              <View style={styles.caregiverInfo}>
                <Text style={styles.caregiverName}>{booking.caregiver.name}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={16} color={colors.rating} />
                  <Text style={styles.rating}>{booking.caregiver.rating}</Text>
                </View>
                <View style={styles.verifiedRow}>
                  <Ionicons name="shield-checkmark" size={14} color={colors.verified} />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.callButton}>
                <Ionicons name="call" size={20} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Booking Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Details</Text>
          
          <View style={styles.detailRow}>
            <Ionicons name="medical" size={20} color={colors.textSecondary} />
            <Text style={styles.detailLabel}>Service</Text>
            <Text style={styles.detailValue}>
              {booking.service === 'childcare' ? 'Childcare' : 'Eldercare'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="location" size={20} color={colors.textSecondary} />
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>
              {booking.area}, {booking.city}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="calendar" size={20} color={colors.textSecondary} />
            <Text style={styles.detailLabel}>Date</Text>
            <Text style={styles.detailValue}>{booking.date}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="time" size={20} color={colors.textSecondary} />
            <Text style={styles.detailLabel}>Time</Text>
            <Text style={styles.detailValue}>
              {booking.startTime} - {booking.endTime}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="cash" size={20} color={colors.textSecondary} />
            <Text style={styles.detailLabel}>Total Amount</Text>
            <Text style={styles.priceValue}>₹{booking.totalPrice}</Text>
          </View>
        </View>

        {/* Emergency Contact */}
        <TouchableOpacity style={styles.emergencyCard}>
          <Ionicons name="warning" size={24} color={colors.error} />
          <Text style={styles.emergencyText}>Emergency Support</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.error} />
        </TouchableOpacity>
      </ScrollView>

      {booking.status === 'completed' && !booking.rating && (
        <View style={styles.footer}>
          <Button title="Rate Service" onPress={handleRateService} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundGray,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  statusCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  timeline: {
    gap: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  timelineLine: {
    position: 'absolute',
    left: 12,
    top: 24,
    width: 2,
    height: 16,
    backgroundColor: colors.border,
  },
  timelineText: {
    fontSize: 15,
    color: colors.text,
    paddingTop: 2,
  },
  section: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  caregiverCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  photo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 12,
  },
  caregiverInfo: {
    flex: 1,
  },
  caregiverName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  rating: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    fontSize: 12,
    color: colors.verified,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  detailLabel: {
    flex: 1,
    fontSize: 15,
    color: colors.textSecondary,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  emergencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.error + '10',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    gap: 12,
  },
  emergencyText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.error,
  },
  footer: {
    padding: 20,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});