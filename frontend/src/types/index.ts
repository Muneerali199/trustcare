export interface User {
  id: string;
  phone: string;
  name?: string;
  createdAt: string;
}

export interface Caregiver {
  id: string;
  name: string;
  photo: string;
  experience: number;
  rating: number;
  ratingCount: number;
  services: string[];
  pricePerHour: number;
  verified: boolean;
  badges: string[];
  bio: string;
  skills: string[];
}

export interface Booking {
  id: string;
  userId: string;
  caregiverId: string;
  service: string;
  city: string;
  area: string;
  date: string;
  startTime: string;
  endTime: string;
  hours: number;
  totalPrice: number;
  status: 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  paymentStatus: string;
  rating?: {
    stars: number;
    review: string;
    createdAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface BookingWithCaregiver extends Booking {
  caregiver?: Caregiver;
}