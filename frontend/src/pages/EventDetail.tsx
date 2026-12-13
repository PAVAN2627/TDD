import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEventsStore, Event } from '@/stores/eventsStore';
import { useBookingsStore } from '@/stores/bookingsStore';
import { useAuthStore } from '@/stores/authStore';
import { BookForm } from '@/components/BookForm';
import { BookingSuccessModal, BookingSuccessInfo } from '@/components/BookingSuccessModal';
import { formatINR } from '@/lib/format';
import {
  MapPin,
  Calendar,
  Clock,
  Users,
  Ticket,
  ArrowLeft,
  Loader2,
  X,
  CheckCircle2,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fetchEvent } = useEventsStore();
  const { bookEvent } = useBookingsStore();
  const { isAuthenticated, user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tickets, setTickets] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingSuccessInfo | null>(null);

  useEffect(() => {
    const loadEvent = async () => {
      if (!id) return;
      try {
        const data = await fetchEvent(id);
        setEvent(data);
      } catch (err: unknown) {
        const e = err as { response?: { data?: { error?: string } } };
        setError(e.response?.data?.error || 'Failed to load event');
      } finally {
        setIsLoading(false);
      }
    };
    loadEvent();
  }, [id, fetchEvent]);

  const handleOpenConfirm = () => {
    if (!event) return;
    if (!isAuthenticated) {
      toast.error('Please log in to book tickets');
      navigate('/login');
      return;
    }
    if (tickets < 1) {
      toast.error('Please select at least 1 ticket');
      return;
    }
    if (tickets > event.seatsAvailable) {
      toast.error(`Only ${event.seatsAvailable} seats available`);
      return;
    }
    setShowConfirmPopup(true);
  };

  const handleConfirmBook = async () => {
    if (!event) return;
    setIsBooking(true);
    try {
      const created = await bookEvent(event.id, tickets);
      setShowConfirmPopup(false);
      setConfirmedBooking({
        bookingId: created?.id,
        eventName: event.name,
        venue: event.venue,
        dateTime: event.dateTime,
        tickets,
        totalPrice: Number(event.price) * tickets,
      });
      const updatedEvent = await fetchEvent(event.id);
      setEvent(updatedEvent);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Booking failed');
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="card text-center py-16 px-6 max-w-lg mx-auto">
        <div className="text-rose-600 text-xl font-bold mb-2">Event not found</div>
        <p className="text-slate-600 mb-6">{error}</p>
        <Link to="/" className="btn-primary">
          Back to events
        </Link>
      </div>
    );
  }

  const date = new Date(event.dateTime);
  const isSoldOut = event.seatsAvailable <= 0;
  const isPast = date < new Date();
  const canBook = !isSoldOut && !isPast;
  const totalPrice = Number(event.price) * tickets;

  const categoryColors: Record<string, string> = {
    CONCERT: 'bg-purple-100 text-purple-800',
    CONFERENCE: 'bg-blue-100 text-blue-800',
    SPORTS: 'bg-emerald-100 text-emerald-800',
    THEATRE: 'bg-rose-100 text-rose-800',
  };

  const seatPercent =
    event.seatsTotal > 0
      ? Math.max(0, Math.min(100, Math.round((event.seatsAvailable / event.seatsTotal) * 100)))
      : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to all events</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Event Details */}
        <div className="lg:col-span-2 card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`badge ${categoryColors[event.category] || 'badge-gray'}`}>
              {event.category.charAt(0) + event.category.slice(1).toLowerCase()}
            </span>
            <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
              {event.eventCode}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
            {event.name}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <MapPin className="w-5 h-5 text-primary-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Venue
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{event.venue}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <Calendar className="w-5 h-5 text-primary-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Date
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {format(date, 'EEEE, dd MMMM yyyy')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <Clock className="w-5 h-5 text-primary-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Time
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {format(date, 'hh:mm a')} IST
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
              <Users className="w-5 h-5 text-primary-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Availability
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {event.seatsAvailable} of {event.seatsTotal} seats left
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs font-medium text-slate-500">
              <span>Seat Capacity</span>
              <span>{seatPercent}% available</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  isSoldOut ? 'bg-rose-500' : 'bg-primary-600'
                }`}
                style={{ width: `${seatPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Booking Sidebar */}
        <div className="card p-6 sm:p-7 h-fit space-y-5 lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-3xl font-extrabold text-slate-900">
                {formatINR(event.price)}
              </span>
              <span className="text-sm text-slate-500 ml-1">/ ticket</span>
            </div>
            {isSoldOut ? (
              <span className="badge-danger">Sold Out</span>
            ) : isPast ? (
              <span className="badge-gray">Event Ended</span>
            ) : (
              <span className="badge-success">Available</span>
            )}
          </div>

          {isAdmin ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">
                Signed in as Administrator. Manage this event&apos;s details or seat capacity below.
              </p>
              <Link to={`/admin/events/${event.id}/edit`} className="btn-primary w-full py-3 text-center">
                Edit Event
              </Link>
            </div>
          ) : canBook ? (
            <div className="space-y-5">
              <BookForm
                tickets={tickets}
                onTicketsChange={setTickets}
                maxTickets={event.seatsAvailable}
              />

              <div className="rounded-2xl bg-slate-50 p-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>
                    {formatINR(event.price)} × {tickets}
                  </span>
                  <span className="font-semibold text-slate-900">{formatINR(totalPrice)}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-extrabold text-slate-900">
                  <span>Total</span>
                  <span className="text-primary-700">{formatINR(totalPrice)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleOpenConfirm}
                className="btn-primary w-full py-3 gap-2 text-sm"
              >
                <Ticket className="w-4 h-4" />
                <span>Book Tickets</span>
              </button>
            </div>
          ) : (
            <button type="button" disabled className="btn-secondary w-full py-3">
              {isSoldOut ? 'Sold Out' : 'Event Has Ended'}
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Pop-up */}
      {showConfirmPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-confirm-title"
        >
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-5 animate-pop-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="badge-primary mb-2">Review &amp; Confirm</span>
                <h3 id="detail-confirm-title" className="text-xl font-bold text-slate-900">
                  Confirm Your Booking
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmPopup(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close confirmation dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5 text-sm">
              <p className="font-bold text-slate-900 text-base">{event.name}</p>
              <p className="text-slate-600">{event.venue}</p>
              <p className="text-slate-600">{format(date, 'dd MMM yyyy • hh:mm a')}</p>
              <div className="border-t border-slate-200 pt-2.5 flex justify-between font-bold text-slate-900">
                <span>
                  {tickets} {tickets === 1 ? 'Ticket' : 'Tickets'}
                </span>
                <span className="text-primary-700 text-lg">{formatINR(totalPrice)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmPopup(false)}
                className="btn-secondary flex-1 order-2 sm:order-1"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleConfirmBook}
                disabled={isBooking}
                className="btn-primary flex-1 gap-2 order-1 sm:order-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isBooking ? 'Confirming...' : 'Confirm & Book'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Celebration Modal */}
      {confirmedBooking && (
        <BookingSuccessModal
          booking={confirmedBooking}
          onClose={() => setConfirmedBooking(null)}
          onViewBookings={() => {
            setConfirmedBooking(null);
            navigate('/bookings');
          }}
        />
      )}
    </div>
  );
}
