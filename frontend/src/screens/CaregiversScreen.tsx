import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Header } from '../components/Header';
import { colors } from '../utils/colors';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { Caregiver } from '../types';

export default function CaregiversScreen() {
  const params = useLocalSearchParams();
  const { service, city, area, date, time, duration } = params as Record<string, string>;
  
  const [caregivers, setCaregivers] = useState<Caregiver[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCaregivers();
  }, []);

  const loadCaregivers = async () => {
    try {
      const response = await api.get(`/caregivers?service=${service}`);
      setCaregivers(response.data);
    } catch (error) {
      console.error('Failed to load caregivers', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCaregiver = (caregiver: Caregiver) => {
    router.push({
      pathname: '/caregiver-detail',
      params: {
        caregiverId: caregiver.id,
        service,
        city,
        area,
        date,
        time,
        duration,
      },
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title="Available Caregivers" showBack onBackPress={() => router.back()} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="Available Caregivers" showBack onBackPress={() => router.back()} />

      <View style={styles.infoBar}>
        <View style={styles.infoItem}>
          <Ionicons name="location" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{area}, {city}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="calendar" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{date}</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.resultText}>{caregivers.length} caregivers available</Text>

        {caregivers.map((caregiver) => (
          <TouchableOpacity
            key={caregiver.id}
            style={styles.caregiverCard}
            onPress={() => handleSelectCaregiver(caregiver)}
            activeOpacity={0.7}
          >
            <Image source={{ uri: caregiver.photo }} style={styles.photo} />
            
            <View style={styles.caregiverInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{caregiver.name}</Text>
                {caregiver.verified && (
                  <Ionicons name="shield-checkmark" size={20} color={colors.verified} />
                )}
              </View>

              <View style={styles.ratingRow}>
                <Ionicons name="star" size={16} color={colors.rating} />
                <Text style={styles.rating}>{caregiver.rating}</Text>
                <Text style={styles.ratingCount}>({caregiver.ratingCount})</Text>
              </View>

              <Text style={styles.experience}>{caregiver.experience} years experience</Text>

              <View style={styles.badgesRow}>
                {caregiver.badges.slice(0, 2).map((badge, index) => (
                  <View key={index} style={styles.badge}>
                    <Text style={styles.badgeText}>{badge}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.priceRow}>
                <Text style={styles.price}>₹{caregiver.pricePerHour}/hr</Text>
                <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
  infoBar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    padding: 12,
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  resultText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  caregiverCard: {
    flexDirection: 'row',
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
  photo: {
    width: 100,
    height: 120,
    borderRadius: 12,
    marginRight: 16,
  },
  caregiverInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  rating: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  ratingCount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  experience: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  badge: {
    backgroundColor: colors.verified + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    color: colors.verified,
    fontWeight: '600',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
});