import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';

export default function RatingScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (stars === 0) {
      Alert.alert('Rating Required', 'Please select a star rating');
      return;
    }

    if (!review.trim()) {
      Alert.alert('Review Required', 'Please write a review');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/bookings/${bookingId}/rating`, {
        bookingId,
        stars,
        review,
      });

      Alert.alert('Success', 'Thank you for your feedback!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <Header title="Rate Service" showBack onBackPress={() => router.back()} />

      <View style={styles.content}>
        <View style={styles.ratingSection}>
          <Text style={styles.question}>How was your experience?</Text>
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => setStars(star)}>
                <Ionicons
                  name={star <= stars ? 'star' : 'star-outline'}
                  size={48}
                  color={star <= stars ? colors.rating : colors.border}
                />
              </TouchableOpacity>
            ))}
          </View>
          {stars > 0 && (
            <Text style={styles.ratingText}>
              {stars === 5
                ? 'Excellent!'
                : stars === 4
                ? 'Great!'
                : stars === 3
                ? 'Good'
                : stars === 2
                ? 'Fair'
                : 'Poor'}
            </Text>
          )}
        </View>

        <View style={styles.reviewSection}>
          <Text style={styles.label}>Share your experience</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Tell us what you liked or what could be improved..."
            value={review}
            onChangeText={setReview}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            maxLength={500}
          />
          <Text style={styles.charCount}>{review.length}/500</Text>
        </View>

        <View style={styles.trustNote}>
          <Ionicons name="lock-closed" size={20} color={colors.secondary} />
          <Text style={styles.trustText}>
            Your feedback helps us improve and helps other families make informed decisions.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Button title="Submit Rating" onPress={handleSubmit} loading={loading} />
      </View>
    </KeyboardAvoidingView>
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
    paddingTop: 24,
  },
  ratingSection: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  question: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 24,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
  },
  reviewSection: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  textArea: {
    height: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: colors.text,
  },
  charCount: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: 'right',
    marginTop: 8,
  },
  trustNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondary + '10',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  trustText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  footer: {
    padding: 20,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});