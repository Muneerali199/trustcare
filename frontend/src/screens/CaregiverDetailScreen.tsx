import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { Caregiver } from '../types';

export default function CaregiverDetailScreen() {
  const params = useLocalSearchParams();
  const { caregiverId, service, city, area, date, time, duration } = params as Record<string, string>;
  
  const [caregiver, setCaregiver] = useState<Caregiver | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCaregiver();
  }, []);

  const loadCaregiver = async () => {
    try {
      const response = await api.get(`/caregivers/${caregiverId}`);
      setCaregiver(response.data);
    } catch (error) {
      console.error('Failed to load caregiver', error);
      Alert.alert('Error', 'Failed to load caregiver details');
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!caregiver) return;

    const totalPrice = caregiver.pricePerHour * parseInt(duration);

    router.push({
      pathname: '/booking-summary',
      params: {
        caregiverId: caregiver.id,
        caregiverName: caregiver.name,
        caregiverPhoto: caregiver.photo,
        pricePerHour: caregiver.pricePerHour.toString(),
        service,
        city,
        area,
        date,
        time,
        duration,
        totalPrice: totalPrice.toString(),
      },
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title="Caregiver Details" showBack onBackPress={() => router.back()} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (!caregiver) {
    return (
      <View style={styles.container}>
        <Header title="Caregiver Details" showBack onBackPress={() => router.back()} />
        <View style={styles.loadingContainer}>
          <Text>Caregiver not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title="Caregiver Details" showBack onBackPress={() => router.back()} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <Image source={{ uri: caregiver.photo }} style={styles.photo} />
          
          <View style={styles.nameSection}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{caregiver.name}</Text>
              {caregiver.verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="shield-checkmark" size={16} color={colors.white} />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
            </View>

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={18} color={colors.rating} />
              <Text style={styles.rating}>{caregiver.rating}</Text>
              <Text style={styles.ratingCount}>({caregiver.ratingCount} reviews)</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.bio}>{caregiver.bio}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Experience</Text>
          <View style={styles.experienceCard}>
            <Ionicons name="briefcase" size={24} color={colors.primary} />
            <Text style={styles.experienceText}>{caregiver.experience} years of experience</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verification Badges</Text>
          <View style={styles.badgesContainer}>
            {caregiver.badges.map((badge, index) => (
              <View key={index} style={styles.badgeCard}>
                <Ionicons name="checkmark-circle" size={20} color={colors.verified} />
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills</Text>
          <View style={styles.skillsContainer}>
            {caregiver.skills.map((skill, index) => (
              <View key={index} style={styles.skillChip}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pricing</Text>
          <View style={styles.priceCard}>
            <Text style={styles.priceLabel}>Hourly Rate</Text>
            <Text style={styles.priceValue}>₹{caregiver.pricePerHour}/hr</Text>
          </View>
          <View style={styles.bookingDetails}>
            <Text style={styles.detailText}>Duration: {duration} hours</Text>
            <Text style={styles.totalPrice}>Total: ₹{caregiver.pricePerHour * parseInt(duration)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.priceInfo}>
          <Text style={styles.footerLabel}>Total Amount</Text>
          <Text style={styles.footerPrice}>₹{caregiver.pricePerHour * parseInt(duration)}</Text>
        </View>
        <Button title="Book Now" onPress={handleBookNow} style={styles.bookButton} />
      </View>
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
  },
  profileCard: {
    backgroundColor: colors.white,
    padding: 20,
    alignItems: 'center',
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
  },
  nameSection: {
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.verified,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  verifiedText: {
    fontSize: 12,
    color: colors.white,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rating: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  ratingCount: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  section: {
    backgroundColor: colors.white,
    padding: 20,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  bio: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  experienceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundGray,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  experienceText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  badgesContainer: {
    gap: 12,
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.backgroundGray,
    borderRadius: 8,
    gap: 12,
  },
  badgeText: {
    fontSize: 15,
    color: colors.text,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  skillText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  priceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.backgroundGray,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  priceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  bookingDetails: {
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  footer: {
    backgroundColor: colors.white,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  priceInfo: {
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
  bookButton: {
    width: '100%',
  },
});