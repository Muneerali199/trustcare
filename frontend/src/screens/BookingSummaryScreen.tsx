import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';

export default function BookingSummaryScreen() {
  const params = useLocalSearchParams();
  const {
    caregiverId,
    caregiverName,
    caregiverPhoto,
    pricePerHour,
    service,
    city,
    area,
    date,
    time,
    duration,
    totalPrice,
  } = params as Record<string, string>;

  const [loading, setLoading] = useState(false);

  const handleProceedToPay = async () => {
    setLoading(true);
    
    try {
      // Create booking
      const endTime = calculateEndTime(time, parseInt(duration));
      
      const bookingData = {
        caregiverId,
        service,
        city,
        area,
        date,
        startTime: time,
        endTime,
        hours: parseInt(duration),
        totalPrice: parseInt(totalPrice),
      };

      const response = await api.post('/bookings', bookingData);
      
      // Navigate to payment screen
      router.push({
        pathname: '/payment',
        params: {
          bookingId: response.data.id,
          totalPrice,
        },
      });
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const calculateEndTime = (startTime: string, hours: number) => {
    const [time, period] = startTime.split(' ');
    const [hourStr, minute] = time.split(':');
    let hour = parseInt(hourStr);
    
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
    
    hour = (hour + hours) % 24;
    const newPeriod = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    
    return `${displayHour.toString().padStart(2, '0')}:${minute} ${newPeriod}`;
  };

  return (
    <View style={styles.container}>
      <Header title="Booking Summary" showBack onBackPress={() => router.back()} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.caregiverCard}>
          <Image source={{ uri: caregiverPhoto }} style={styles.photo} />
          <View style={styles.caregiverInfo}>
            <Text style={styles.caregiverName}>{caregiverName}</Text>
            <View style={styles.verifiedRow}>
              <Ionicons name="shield-checkmark" size={16} color={colors.verified} />
              <Text style={styles.verifiedText}>Verified Caregiver</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Details</Text>
          
          <View style={styles.detailRow}>
            <Ionicons name="medical" size={20} color={colors.primary} />
            <Text style={styles.detailLabel}>Service</Text>
            <Text style={styles.detailValue}>
              {service === 'childcare' ? 'Childcare' : 'Eldercare'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="location" size={20} color={colors.primary} />
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>{area}, {city}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="calendar" size={20} color={colors.primary} />
            <Text style={styles.detailLabel}>Date</Text>
            <Text style={styles.detailValue}>{date}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="time" size={20} color={colors.primary} />
            <Text style={styles.detailLabel}>Time</Text>
            <Text style={styles.detailValue}>{time}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="hourglass" size={20} color={colors.primary} />
            <Text style={styles.detailLabel}>Duration</Text>
            <Text style={styles.detailValue}>{duration} hours</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Breakdown</Text>
          
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Hourly Rate</Text>
            <Text style={styles.priceValue}>₹{pricePerHour}/hr</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Duration</Text>
            <Text style={styles.priceValue}>{duration} hours</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{totalPrice}</Text>
          </View>
        </View>

        <View style={styles.trustSection}>
          <Ionicons name="shield-checkmark" size={32} color={colors.verified} />
          <Text style={styles.trustText}>
            Your payment is secure. All caregivers are background verified.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerInfo}>
          <Text style={styles.footerLabel}>Total to Pay</Text>
          <Text style={styles.footerPrice}>₹{totalPrice}</Text>
        </View>
        <Button
          title="Proceed to Payment"
          onPress={handleProceedToPay}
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
  caregiverCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  photo: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 16,
  },
  caregiverInfo: {
    flex: 1,
  },
  caregiverName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifiedText: {
    fontSize: 14,
    color: colors.verified,
    fontWeight: '500',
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
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  priceValue: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  trustSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.verified + '10',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    gap: 16,
  },
  trustText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  footer: {
    backgroundColor: colors.white,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  footerLabel: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  footerPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
});