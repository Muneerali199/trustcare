import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { colors } from '../utils/colors';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const services = [
  {
    id: 'childcare',
    title: 'Childcare',
    description: 'Trusted caregivers for your little ones',
    icon: 'happy-outline',
    color: '#FF6B9D',
  },
  {
    id: 'eldercare',
    title: 'Eldercare',
    description: 'Compassionate care for your loved ones',
    icon: 'heart-outline',
    color: '#4A90E2',
  },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  const handleServiceSelect = (serviceId: string) => {
    router.push({
      pathname: '/booking-details',
      params: { service: serviceId },
    });
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View>
          <Text style={styles.greeting}>Welcome to</Text>
          <Text style={styles.appName}>TrustCare</Text>
        </View>
        <TouchableOpacity style={styles.sosButton}>
          <Ionicons name="warning" size={24} color={colors.white} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Select a Service</Text>

        {services.map((service) => (
          <TouchableOpacity
            key={service.id}
            style={[styles.serviceCard, { borderLeftColor: service.color }]}
            onPress={() => handleServiceSelect(service.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: service.color + '20' }]}>
              <Ionicons name={service.icon as any} size={32} color={service.color} />
            </View>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceTitle}>{service.title}</Text>
              <Text style={styles.serviceDescription}>{service.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.textLight} />
          </TouchableOpacity>
        ))}

        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Why TrustCare?</Text>
          
          <View style={styles.featureCard}>
            <Ionicons name="shield-checkmark" size={24} color={colors.verified} />
            <Text style={styles.featureText}>All caregivers are background verified</Text>
          </View>

          <View style={styles.featureCard}>
            <Ionicons name="star" size={24} color={colors.rating} />
            <Text style={styles.featureText}>Highly rated professionals with verified reviews</Text>
          </View>

          <View style={styles.featureCard}>
            <Ionicons name="lock-closed" size={24} color={colors.secondary} />
            <Text style={styles.featureText}>Secure payments and transparent pricing</Text>
          </View>

          <View style={styles.featureCard}>
            <Ionicons name="headset" size={24} color={colors.primary} />
            <Text style={styles.featureText}>24/7 customer support and emergency assistance</Text>
          </View>
        </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: colors.white,
  },
  greeting: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  sosButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  featuresSection: {
    marginTop: 24,
    marginBottom: 32,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 16,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
});