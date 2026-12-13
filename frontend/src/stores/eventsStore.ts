import { create } from 'zustand';
import api from '@/lib/api';

export interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: 'CONCERT' | 'CONFERENCE' | 'SPORTS' | 'THEATRE';
  dateTime: string;
  price: number;
  seatsTotal: number;
  seatsAvailable: number;
  isSoldOut: boolean;
  isPast: boolean;
  canBook: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedEvents {
  data: Event[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SearchParams {
  name?: string;
  venue?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

interface EventsState {
  events: Event[];
  pagination: PaginatedEvents['pagination'] | null;
  isLoading: boolean;
  error: string | null;
  fetchEvents: (params?: SearchParams) => Promise<void>;
  fetchEvent: (id: string) => Promise<Event>;
  createEvent: (data: Partial<Event>) => Promise<Event>;
  updateEvent: (id: string, data: Partial<Event>) => Promise<Event>;
  deleteEvent: (id: string) => Promise<void>;
  addSeats: (id: string, seats: number) => Promise<Event>;
}

export const useEventsStore = create<EventsState>((set) => ({
  events: [],
  pagination: null,
  isLoading: false,
  error: null,

  fetchEvents: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          searchParams.append(key, String(value));
        }
      });
      
      const response = await api.get(`/events?${searchParams.toString()}`);
      set({ 
        events: response.data.data, 
        pagination: response.data.pagination,
        isLoading: false 
      });
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      set({ error: err.response?.data?.error || 'Failed to fetch events', isLoading: false });
    }
  },

  fetchEvent: async (id: string) => {
    const response = await api.get(`/events/${id}`);
    return response.data.data;
  },

  createEvent: async (data: Partial<Event>) => {
    const response = await api.post('/events', data);
    const newEvent = response.data.data;
    set((state) => ({ events: [newEvent, ...state.events] }));
    return newEvent;
  },

  updateEvent: async (id: string, data: Partial<Event>) => {
    const response = await api.put(`/events/${id}`, data);
    const updatedEvent = response.data.data;
    set((state) => ({
      events: state.events.map((e) => (e.id === id ? updatedEvent : e)),
    }));
    return updatedEvent;
  },

  deleteEvent: async (id: string) => {
    await api.delete(`/events/${id}`);
    set((state) => ({ events: state.events.filter((e) => e.id !== id) }));
  },

  addSeats: async (id: string, seats: number) => {
    const response = await api.post(`/events/${id}/add-seats`, { seats });
    const updatedEvent = response.data.data;
    set((state) => ({
      events: state.events.map((e) => (e.id === id ? updatedEvent : e)),
    }));
    return updatedEvent;
  },
}));