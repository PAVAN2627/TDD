import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BookingSuccessModal } from './BookingSuccessModal';

describe('BookingSuccessModal', () => {
  const sampleBooking = {
    bookingId: 'bk_12345',
    eventName: 'Arijit Singh Live in Concert',
    venue: 'DY Patil Stadium, Navi Mumbai',
    dateTime: '2027-04-15T14:00:00.000Z',
    tickets: 2,
    totalPrice: 4998,
  };

  it('renders celebration message, Indian venue, and INR total', () => {
    render(
      <BookingSuccessModal
        booking={sampleBooking}
        onClose={vi.fn()}
        onViewBookings={vi.fn()}
      />
    );

    expect(screen.getByText('Booking Confirmed!')).toBeInTheDocument();
    expect(screen.getByText('Arijit Singh Live in Concert')).toBeInTheDocument();
    expect(screen.getByText('DY Patil Stadium, Navi Mumbai')).toBeInTheDocument();
    expect(screen.getByText('₹4,998')).toBeInTheDocument();
    expect(screen.getByText('2 Tickets')).toBeInTheDocument();
  });

  it('calls navigation and close callbacks', () => {
    const onClose = vi.fn();
    const onViewBookings = vi.fn();

    render(
      <BookingSuccessModal
        booking={sampleBooking}
        onClose={onClose}
        onViewBookings={onViewBookings}
      />
    );

    fireEvent.click(screen.getByText('My Bookings'));
    expect(onViewBookings).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Browse Events'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
