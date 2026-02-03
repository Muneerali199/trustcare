import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { colors } from '../utils/colors';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { format, addDays } from 'date-fns';

const timeSlots = [
  '06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM',
  '06:00 PM', '07:00 PM', '08:00 PM', '09:00 PM',
];

const durationOptions = [
  { label: '2 hours', value: 2 },
  { label: '4 hours', value: 4 },
  { label: '6 hours', value: 6 },
  { label: '8 hours', value: 8 },
  { label: '12 hours', value: 12 },
];

export default function BookingDetailsScreen() {
  const { service } = useLocalSearchParams<{ service: string }>();
  const [cities, setCities] = React.useState<string[]>([]);
  const [areas, setAreas] = React.useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedDuration, setSelectedDuration] = useState(4);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [showAreaPicker, setShowAreaPicker] = useState(false);

  React.useEffect(() => {
    loadCities();
  }, []);

  React.useEffect(() => {
    if (selectedCity) {
      loadAreas(selectedCity);
    }
  }, [selectedCity]);

  const loadCities = async () => {
    try {
      const response = await api.get('/locations/cities');
      setCities(response.data);
    } catch (error) {
      console.error('Failed to load cities', error);
    }
  };

  const loadAreas = async (city: string) => {
    try {
      const response = await api.get(`/locations/areas?city=${city}`);
      setAreas(response.data);
    } catch (error) {
      console.error('Failed to load areas', error);
    }
  };

  const getNext7Days = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = addDays(new Date(), i);
      days.push({
        date: format(date, 'yyyy-MM-dd'),
        day: format(date, 'EEE'),
        dayNum: format(date, 'd'),
      });
    }
    return days;
  };

  const handleContinue = () => {
    if (!selectedCity || !selectedArea || !selectedDate || !selectedTime) {
      alert('Please fill all details');
      return;
    }

    router.push({
      pathname: '/caregivers',
      params: {
        service,
        city: selectedCity,
        area: selectedArea,
        date: selectedDate,
        time: selectedTime,
        duration: selectedDuration.toString(),
      },
    });
  };

  return (
    <View style={styles.container}>
      <Header
        title={service === 'childcare' ? 'Childcare' : 'Eldercare'}
        showBack
        onBackPress={() => router.back()}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Location</Text>
        
        <TouchableOpacity
          style={styles.inputButton}
          onPress={() => setShowCityPicker(true)}
        >
          <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
          <Text style={selectedCity ? styles.inputText : styles.placeholderText}>
            {selectedCity || 'Select City'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={colors.textLight} />
        </TouchableOpacity>

        {selectedCity && (
          <TouchableOpacity
            style={styles.inputButton}
            onPress={() => setShowAreaPicker(true)}
          >
            <Ionicons name="navigate-outline" size={20} color={colors.textSecondary} />
            <Text style={selectedArea ? styles.inputText : styles.placeholderText}>
              {selectedArea || 'Select Area'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={colors.textLight} />
          </TouchableOpacity>
        )}

        <Text style={styles.sectionTitle}>Select Date</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
          {getNext7Days().map((day) => (
            <TouchableOpacity
              key={day.date}
              style={[
                styles.dateCard,
                selectedDate === day.date && styles.dateCardSelected,
              ]}
              onPress={() => setSelectedDate(day.date)}
            >
              <Text
                style={[
                  styles.dayText,
                  selectedDate === day.date && styles.dayTextSelected,
                ]}
              >
                {day.day}
              </Text>
              <Text
                style={[
                  styles.dateText,
                  selectedDate === day.date && styles.dateTextSelected,
                ]}
              >
                {day.dayNum}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Start Time</Text>
        <View style={styles.timeGrid}>
          {timeSlots.map((time) => (
            <TouchableOpacity
              key={time}
              style={[
                styles.timeSlot,
                selectedTime === time && styles.timeSlotSelected,
              ]}
              onPress={() => setSelectedTime(time)}
            >
              <Text
                style={[
                  styles.timeText,
                  selectedTime === time && styles.timeTextSelected,
                ]}
              >
                {time}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Duration</Text>
        <View style={styles.durationGrid}>
          {durationOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.durationCard,
                selectedDuration === option.value && styles.durationCardSelected,
              ]}
              onPress={() => setSelectedDuration(option.value)}
            >
              <Text
                style={[
                  styles.durationText,
                  selectedDuration === option.value && styles.durationTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Continue" onPress={handleContinue} />
      </View>

      {/* City Picker Modal */}
      <Modal
        visible={showCityPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCityPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select City</Text>
            <ScrollView>
              {cities.map((city) => (
                <TouchableOpacity
                  key={city}
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedCity(city);
                    setSelectedArea('');
                    setShowCityPicker(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{city}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Button title="Cancel" variant="outline" onPress={() => setShowCityPicker(false)} />
          </View>
        </View>
      </Modal>

      {/* Area Picker Modal */}
      <Modal
        visible={showAreaPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAreaPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Area</Text>
            <ScrollView>
              {areas.map((area) => (
                <TouchableOpacity
                  key={area}
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedArea(area);
                    setShowAreaPicker(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{area}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Button title="Cancel" variant="outline" onPress={() => setShowAreaPicker(false)} />
          </View>
        </View>
      </Modal>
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
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginTop: 24,
    marginBottom: 12,
  },
  inputButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  inputText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },
  placeholderText: {
    flex: 1,
    fontSize: 16,
    color: colors.textLight,
  },
  dateScroll: {
    marginBottom: 8,
  },
  dateCard: {
    width: 70,
    padding: 16,
    marginRight: 12,
    backgroundColor: colors.white,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dateCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  dayText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  dayTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
  },
  dateTextSelected: {
    color: colors.primary,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  timeSlot: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timeSlotSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  timeText: {
    fontSize: 14,
    color: colors.text,
  },
  timeTextSelected: {
    color: colors.white,
    fontWeight: '600',
  },
  durationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  durationCard: {
    flex: 1,
    minWidth: 100,
    padding: 16,
    backgroundColor: colors.white,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  durationCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  durationText: {
    fontSize: 16,
    color: colors.text,
  },
  durationTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  footer: {
    padding: 20,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  modalItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalItemText: {
    fontSize: 16,
    color: colors.text,
  },
});