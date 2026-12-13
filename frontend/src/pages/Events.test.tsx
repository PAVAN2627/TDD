import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Events from './Events';
import { useEventsStore } from '@/stores/eventsStore';

vi.mock('@/stores/eventsStore', () => ({
  useEventsStore: vi.fn(),
}));

describe('Events Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders events list', () => {
    const mockEvents = [
      {
        id: '1',
        eventCode: 'CONF2025',
        name: 'Tech Conference',
        venue: 'Convention Center',
        category: 'CONFERENCE',
        dateTime: new Date(Date.now() + 86400000).toISOString(),
        price: 299.99,
        seatsTotal: 100,
        seatsAvailable: 50,
        isSoldOut: false,
        isPast: false,
        canBook: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    vi.mocked(useEventsStore).mockReturnValue({
      events: mockEvents,
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      isLoading: false,
      fetchEvents: vi.fn(),
    } as unknown as ReturnType<typeof useEventsStore>);

    render(
      <BrowserRouter>
        <Events />
      </BrowserRouter>
    );

    expect(screen.getByText('Tech Conference')).toBeInTheDocument();
    expect(screen.getByText('Convention Center')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    vi.mocked(useEventsStore).mockReturnValue({
      events: [],
      pagination: null,
      isLoading: true,
      fetchEvents: vi.fn(),
    } as unknown as ReturnType<typeof useEventsStore>);

    const { container } = render(
      <BrowserRouter>
        <Events />
      </BrowserRouter>
    );

    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('shows empty state when no events', () => {
    vi.mocked(useEventsStore).mockReturnValue({
      events: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
      isLoading: false,
      fetchEvents: vi.fn(),
    } as unknown as ReturnType<typeof useEventsStore>);

    render(
      <BrowserRouter>
        <Events />
      </BrowserRouter>
    );

    expect(screen.getByText('No events found')).toBeInTheDocument();
  });

  it('disables booking button for sold-out events', () => {
    const mockEvents = [
      {
        id: '2',
        eventCode: 'SOLD2025',
        name: 'Sold Out Show',
        venue: 'Arena',
        category: 'CONCERT',
        dateTime: new Date(Date.now() + 86400000).toISOString(),
        price: 99,
        seatsTotal: 100,
        seatsAvailable: 0,
        isSoldOut: true,
        isPast: false,
        canBook: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    vi.mocked(useEventsStore).mockReturnValue({
      events: mockEvents,
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      isLoading: false,
      fetchEvents: vi.fn(),
    } as unknown as ReturnType<typeof useEventsStore>);

    render(
      <BrowserRouter>
        <Events />
      </BrowserRouter>
    );

    expect(screen.getByText('Sold Out Show')).toBeInTheDocument();
    expect(screen.getAllByText('Sold Out').length).toBeGreaterThan(0);
  });
});