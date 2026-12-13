import { useEffect, useState } from 'react';
import { useBookingsStore, Booking } from '@/stores/bookingsStore';
import { formatINR } from '@/lib/format';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, MapPin, X, Loader2, CheckCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function MyBookings() {
  const { bookings, isLoading, fetchMyBookings, cancelBooking } = useBookingsStore();
  const [cancellingIds, setCancellingIds] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    setCancellingIds((prev) => new Set(prev).add(bookingId));
    try {
      await cancelBooking(bookingId);
      toast.success('Booking cancelled and seats returned');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to cancel booking');
    } finally {
      setCancellingIds((prev) => {
        const next = new Set(prev);
        next.delete(bookingId);
        return next;
      });
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filter === 'all') return true;
    if (filter === 'confirmed') return b.status === 'CONFIRMED';
    if (filter === 'cancelled') return b.status === 'CANCELLED';
    return true;
  });

  const canCancel = (booking: Booking) => {
    if (booking.status === 'CANCELLED') return false;
    if (new Date(booking.event.dateTime) < new Date()) return false;
    return true;
  };

  const statusBadge = (status: string) => {
    if (status === 'CONFIRMED') {
      return (
        <span className="badge-success gap-1">
          <CheckCircle className="w-3 h-3" />
          <span>Confirmed</span>
        </span>
      );
    }
    return (
      <span className="badge-gray gap-1">
        <X className="w-3 h-3" />
        <span>Cancelled</span>
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">My Bookings</h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          View your event passes and manage upcoming bookings
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {(['all', 'confirmed', 'cancelled'] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
              filter === status
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
            {status === 'all' && ` (${bookings.length})`}
            {status === 'confirmed' && ` (${bookings.filter((b) => b.status === 'CONFIRMED').length})`}
            {status === 'cancelled' && ` (${bookings.filter((b) => b.status === 'CANCELLED').length})`}
          </button>
        ))}
      </div>

      {filteredBookings.length === 0 ? (
        <div className="card text-center py-16 px-6">
          <Ticket className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900 mb-2">No bookings found</h3>
          <p className="text-slate-600 mb-6">
            {filter === 'all'
              ? "You haven't booked any events yet."
              : `You have no ${filter} bookings.`}
          </p>
          <Link to="/" className="btn-primary">
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <div key={booking.id} className="card p-5 sm:p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {statusBadge(booking.status)}
                    <span className="text-xs font-mono text-slate-400">
                      {booking.event.eventCode}
                    </span>
                  </div>

                  <Link
                    to={`/events/${booking.event.id}`}
                    className="block text-lg sm:text-xl font-bold text-slate-900 hover:text-primary-600 transition-colors"
                  >
                    {booking.event.name}
                  </Link>

                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{booking.event.venue}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{format(new Date(booking.event.dateTime), 'dd MMM yyyy')}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{format(new Date(booking.event.dateTime), 'hh:mm a')}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 pt-1 text-sm">
                    <div>
                      <span className="text-slate-500">Tickets: </span>
                      <span className="font-bold text-slate-900">{booking.tickets}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Total Paid: </span>
                      <span className="font-bold text-primary-700">
                        {formatINR(booking.totalPrice)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400">
                    Booked on {format(new Date(booking.bookedAt), 'dd MMM yyyy • hh:mm a')}
                    {booking.cancelledAt &&
                      ` • Cancelled on ${format(new Date(booking.cancelledAt), 'dd MMM yyyy • hh:mm a')}`}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
                  <Link
                    to={`/events/${booking.event.id}`}
                    className="btn-secondary text-center"
                  >
                    View Event
                  </Link>
                  {canCancel(booking) && (
                    <button
                      type="button"
                      onClick={() => handleCancel(booking.id)}
                      disabled={cancellingIds.has(booking.id)}
                      className="btn-danger"
                    >
                      {cancellingIds.has(booking.id) ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
