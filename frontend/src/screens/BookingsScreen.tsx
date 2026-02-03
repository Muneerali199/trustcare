import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { colors } from '../utils/colors';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { BookingWithCaregiver, Booking, Caregiver } from '../types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const statusConfig: Record<string, { color: string; icon: string; label: string }> = {
  confirmed: { color: colors.secondary, icon: 'checkmark-circle', label: 'Confirmed' },
  'in-progress': { color: colors.warning, icon: 'time', label: 'In Progress' },
  completed: { color: colors.success, icon: 'checkmark-done-circle', label: 'Completed' },
  cancelled: { color: colors.error, icon: 'close-circle', label: 'Cancelled' },
};

export default function BookingsScreen() {
  const insets = useSafeAreaInsets();
  const [bookings, setBookings] = useState<BookingWithCaregiver[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const response = await api.get('/bookings');
      const bookingsData: Booking[] = response.data;

      // Load caregiver details for each booking
      const bookingsWithCaregivers = await Promise.all(
        bookingsData.map(async (booking) => {
          try {
            const caregiverResponse = await api.get(`/caregivers/${booking.caregiverId}`);
            return { ...booking, caregiver: caregiverResponse.data };
          } catch {
            return booking;
          }
        })
      );

      setBookings(bookingsWithCaregivers);
    } catch (error) {
      console.error('Failed to load bookings', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadBookings();
  };

  const filteredBookings = bookings.filter((booking) => {
    if (filter === 'active') {
      return booking.status === 'confirmed' || booking.status === 'in-progress';
    }
    if (filter === 'completed') {
      return booking.status === 'completed';
    }
    return true;
  });

  const handleBookingPress = (booking: BookingWithCaregiver) => {
    router.push({
      pathname: '/booking-detail',
      params: { bookingId: booking.id },
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <Text style={styles.headerTitle}>My Bookings</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>My Bookings</Text>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'active' && styles.filterButtonActive]}
          onPress={() => setFilter('active')}
        >
          <Text style={[styles.filterText, filter === 'active' && styles.filterTextActive]}>
            Active
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'completed' && styles.filterButtonActive]}
          onPress={() => setFilter('completed')}
        >
          <Text style={[styles.filterText, filter === 'completed' && styles.filterTextActive]}>
            Completed
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >
        {filteredBookings.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={64} color={colors.textLight} />
            <Text style={styles.emptyText}>No bookings found</Text>
            <Text style={styles.emptySubtext}>Start by booking a caregiver</Text>
          </View>
        ) : (
          filteredBookings.map((booking) => {
            const status = statusConfig[booking.status];
            return (
              <TouchableOpacity
                key={booking.id}
                style={styles.bookingCard}
                onPress={() => handleBookingPress(booking)}
                activeOpacity={0.7}
              >
                <View style={styles.bookingHeader}>
                  <Text style={styles.bookingService}>
                    {booking.service === 'childcare' ? 'Childcare' : 'Eldercare'}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
                    <Ionicons name={status.icon as any} size={14} color={status.color} />
                    <Text style={[styles.statusText, { color: status.color }]}>
                      {status.label}
                    </Text>
                  </View>
                </View>

                {booking.caregiver && (
                  <Text style={styles.caregiverName}>{booking.caregiver.name}</Text>
                )}

                <View style={styles.bookingInfo}>
                  <View style={styles.infoRow}>
                    <Ionicons name="location" size={14} color={colors.textSecondary} />
                    <Text style={styles.infoText}>
                      {booking.area}, {booking.city}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons name="calendar" size={14} color={colors.textSecondary} />
                    <Text style={styles.infoText}>{booking.date}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons name="time" size={14} color={colors.textSecondary} />
                    <Text style={styles.infoText}>{booking.startTime}</Text>
                  </View>
                </View>

                <View style={styles.bookingFooter}>
                  <Text style={styles.price}>₹{booking.totalPrice}</Text>
                  <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundGray,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: colors.white,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.white,
    gap: 12,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.backgroundGray,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: 8,
  },
  bookingCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bookingService: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  caregiverName: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  bookingInfo: {
    gap: 6,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  bookingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
});