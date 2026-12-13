import { create } from 'zustand';
import api from '@/lib/api';

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: string;
  cancelledAt: string | null;
  event: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    price: number;
    seatsAvailable: number;
    isSoldOut: boolean;
    isPast: boolean;
    canBook: boolean;
  };
}

interface BookingsState {
  bookings: Booking[];
  isLoading: boolean;
  error: string | null;
  fetchMyBookings: () => Promise<void>;
  bookEvent: (eventId: string, tickets: number) => Promise<Booking>;
  cancelBooking: (bookingId: string) => Promise<Booking>;
}

export const useBookingsStore = create<BookingsState>((set) => ({
  bookings: [],
  isLoading: false,
  error: null,

  fetchMyBookings: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/bookings/me');
      set({ bookings: response.data.data, isLoading: false });
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      set({ error: err.response?.data?.error || 'Failed to fetch bookings', isLoading: false });
    }
  },

  bookEvent: async (eventId: string, tickets: number) => {
    const response = await api.post(`/events/${eventId}/book`, { tickets });
    const newBooking = response.data.data;
    set((state) => ({ bookings: [newBooking, ...state.bookings] }));
    return newBooking;
  },

  cancelBooking: async (bookingId: string) => {
    const response = await api.post(`/bookings/${bookingId}/cancel`);
    const updatedBooking = response.data.data;
    set((state) => ({
      bookings: state.bookings.map((b) => (b.id === bookingId ? updatedBooking : b)),
    }));
    return updatedBooking;
  },
}));