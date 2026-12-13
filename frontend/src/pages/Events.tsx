import { useEffect, useState } from 'react';
import { useEventsStore, Event, SearchParams } from '@/stores/eventsStore';
import { useBookingsStore } from '@/stores/bookingsStore';
import { useAuthStore } from '@/stores/authStore';
import { BookForm } from '@/components/BookForm';
import { BookingSuccessModal, BookingSuccessInfo } from '@/components/BookingSuccessModal';
import { formatINR } from '@/lib/format';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  Ticket,
  Filter,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const categories = [
  { value: '', label: 'All Categories' },
  { value: 'CONCERT', label: 'Concerts' },
  { value: 'CONFERENCE', label: 'Conferences' },
  { value: 'SPORTS', label: 'Sports' },
  { value: 'THEATRE', label: 'Theatre' },
];

export default function Events() {
  const navigate = useNavigate();
  const { events, pagination, isLoading, fetchEvents } = useEventsStore();
  const { bookEvent } = useBookingsStore();
  const { isAuthenticated, user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';
  const [searchParams, setSearchParams] = useState<SearchParams>({
    page: 1,
    limit: 12,
  });
  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    dateFrom: '',
    dateTo: '',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [bookingModalEvent, setBookingModalEvent] = useState<Event | null>(null);
  const [modalTickets, setModalTickets] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingSuccessInfo | null>(null);

  useEffect(() => {
    fetchEvents(searchParams);
  }, [fetchEvents, searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params: SearchParams = { page: 1, limit: 12 };
    if (filters.name) params.name = filters.name;
    if (filters.venue) params.venue = filters.venue;
    if (filters.category) params.category = filters.category;
    if (filters.minPrice) params.minPrice = parseFloat(filters.minPrice);
    if (filters.maxPrice) params.maxPrice = parseFloat(filters.maxPrice);
    if (filters.dateFrom) params.dateFrom = new Date(`${filters.dateFrom}T00:00:00.000Z`).toISOString();
    if (filters.dateTo) params.dateTo = new Date(`${filters.dateTo}T23:59:59.999Z`).toISOString();
    setSearchParams(params);
  };

  const openBookModal = (event: Event) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to book tickets');
      navigate('/login');
      return;
    }
    setBookingModalEvent(event);
    setModalTickets(1);
  };

  const handleConfirmQuickBook = async () => {
    if (!bookingModalEvent) return;
    setIsBooking(true);
    try {
      const created = await bookEvent(bookingModalEvent.id, modalTickets);
      const eventSnapshot = bookingModalEvent;
      setBookingModalEvent(null);
      setConfirmedBooking({
        bookingId: created?.id,
        eventName: eventSnapshot.name,
        venue: eventSnapshot.venue,
        dateTime: eventSnapshot.dateTime,
        tickets: modalTickets,
        totalPrice: Number(eventSnapshot.price) * modalTickets,
      });
      fetchEvents(searchParams);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Booking failed');
    } finally {
      setIsBooking(false);
    }
  };

  const handleClear = () => {
    setFilters({
      name: '',
      venue: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      dateFrom: '',
      dateTo: '',
    });
    setSearchParams({ page: 1, limit: 12 });
  };

  const handlePageChange = (page: number) => {
    setSearchParams((prev) => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-primary-900 to-violet-900 px-5 py-8 sm:px-10 sm:py-12 text-white shadow-xl">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary-500/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-violet-500/25 blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-xs font-semibold text-primary-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Live Events Across India • Priced in INR (₹)</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
            Discover Amazing Events Near You
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-slate-200 max-w-2xl">
            Book instant tickets for stadium concerts, tech conferences, cricket finals, and theatre shows across Mumbai, Bengaluru, Delhi, Pune &amp; Hyderabad.
          </p>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-xl pt-1">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search concerts, summits, venues..."
                value={filters.name}
                onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="btn bg-primary-500 hover:bg-primary-400 text-white px-6 py-3 rounded-xl shadow-md"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Filters */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="btn-outline gap-2"
          >
            <Filter className="w-4 h-4" />
            <span>{showFilters ? 'Hide Filters' : 'Filters'}</span>
          </button>

          <select
            name="category"
            value={filters.category}
            onChange={(e) => {
              const nextCat = e.target.value;
              setFilters((prev) => ({ ...prev, category: nextCat }));
              setSearchParams((prev) => ({
                ...prev,
                page: 1,
                category: nextCat || undefined,
              }));
            }}
            aria-label="Filter by category"
            className="input w-auto min-w-[150px]"
          >
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2 ml-auto">
            <button type="button" onClick={handleClear} className="btn-secondary">
              Clear
            </button>
            <button type="button" onClick={handleSearch} className="btn-primary">
              Apply
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="card p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label">Search by name</label>
              <input
                type="text"
                name="name"
                value={filters.name}
                onChange={handleInputChange}
                placeholder="Event name..."
                className="input"
              />
            </div>
            <div>
              <label className="label">Venue / City</label>
              <input
                type="text"
                name="venue"
                value={filters.venue}
                onChange={handleInputChange}
                placeholder="e.g., Mumbai, Bengaluru..."
                className="input"
              />
            </div>
            <div>
              <label className="label">Category</label>
              <select
                name="category"
                value={filters.category}
                onChange={handleInputChange}
                className="input"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Min Price (₹)</label>
              <input
                type="number"
                name="minPrice"
                value={filters.minPrice}
                onChange={handleInputChange}
                placeholder="0"
                min="0"
                className="input"
              />
            </div>
            <div>
              <label className="label">Max Price (₹)</label>
              <input
                type="number"
                name="maxPrice"
                value={filters.maxPrice}
                onChange={handleInputChange}
                placeholder="10000"
                min="0"
                className="input"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">From</label>
                <input
                  type="date"
                  name="dateFrom"
                  value={filters.dateFrom}
                  onChange={handleInputChange}
                  className="input"
                />
              </div>
              <div>
                <label className="label">To</label>
                <input
                  type="date"
                  name="dateTo"
                  value={filters.dateTo}
                  onChange={handleInputChange}
                  className="input"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Events Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
        </div>
      ) : events.length === 0 ? (
        <div className="card text-center py-16 px-6">
          <Ticket className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900 mb-2">No events found</h3>
          <p className="text-slate-600 max-w-md mx-auto">
            Try adjusting your search criteria or clearing the filters to explore all upcoming Indian events.
          </p>
          <button type="button" onClick={handleClear} className="btn-primary mt-6">
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isAdmin={isAdmin}
                onBook={() => openBookModal(event)}
              />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center pt-4 gap-2">
              <button
                type="button"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="btn-secondary"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm font-medium text-slate-600 px-4">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="btn-secondary"
                aria-label="Next page"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Booking Confirmation Pop-up */}
      {bookingModalEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-book-title"
        >
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 animate-pop-in">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <span className="badge-primary mb-2">Confirm Booking</span>
                <h3 id="quick-book-title" className="text-xl font-bold text-slate-900">
                  {bookingModalEvent.name}
                </h3>
                <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{bookingModalEvent.venue}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingModalEvent(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close booking dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 text-xs sm:text-sm text-slate-600 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-primary-600" />
                  {format(new Date(bookingModalEvent.dateTime), 'dd MMM yyyy, hh:mm a')}
                </span>
                <span className="font-semibold text-slate-800">
                  {formatINR(bookingModalEvent.price)} / ticket
                </span>
              </div>

              <BookForm
                tickets={modalTickets}
                onTicketsChange={setModalTickets}
                maxTickets={bookingModalEvent.seatsAvailable}
              />

              <div className="border-t border-slate-100 pt-4 space-y-1.5">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>
                    {formatINR(bookingModalEvent.price)} × {modalTickets}{' '}
                    {modalTickets === 1 ? 'ticket' : 'tickets'}
                  </span>
                  <span>{formatINR(Number(bookingModalEvent.price) * modalTickets)}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold text-slate-900">
                  <span>Total Payable</span>
                  <span className="text-primary-700">
                    {formatINR(Number(bookingModalEvent.price) * modalTickets)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setBookingModalEvent(null)}
                  className="btn-secondary flex-1 order-2 sm:order-1"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmQuickBook}
                  disabled={isBooking}
                  className="btn-primary flex-1 gap-2 order-1 sm:order-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isBooking ? 'Booking...' : 'Confirm Booking'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Celebration Success Modal */}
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

function EventCard({
  event,
  isAdmin,
  onBook,
}: {
  event: Event;
  isAdmin: boolean;
  onBook: () => void;
}) {
  const categoryStyles: Record<string, { badge: string; bar: string }> = {
    CONCERT: { badge: 'bg-purple-100 text-purple-800', bar: 'from-purple-500 to-pink-500' },
    CONFERENCE: { badge: 'bg-blue-100 text-blue-800', bar: 'from-blue-500 to-indigo-600' },
    SPORTS: { badge: 'bg-emerald-100 text-emerald-800', bar: 'from-emerald-500 to-teal-500' },
    THEATRE: { badge: 'bg-rose-100 text-rose-800', bar: 'from-rose-500 to-amber-500' },
  };

  const style = categoryStyles[event.category] || {
    badge: 'badge-gray',
    bar: 'from-slate-400 to-slate-600',
  };

  const date = new Date(event.dateTime);
  const isSoldOut = event.seatsAvailable <= 0;
  const isPast = date < new Date();
  const seatPercent =
    event.seatsTotal > 0
      ? Math.max(0, Math.min(100, Math.round((event.seatsAvailable / event.seatsTotal) * 100)))
      : 0;

  return (
    <div className="card flex flex-col">
      <div className={`h-1.5 w-full bg-gradient-to-r ${style.bar}`} />
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className={`badge ${style.badge}`}>
            {event.category.charAt(0) + event.category.slice(1).toLowerCase()}
          </span>
          <span className="text-xs text-slate-400 font-mono">{event.eventCode}</span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 mb-3 line-clamp-2">{event.name}</h3>

        <div className="space-y-2 text-sm text-slate-600 mb-5">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <span className="line-clamp-1">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{format(date, 'dd MMM yyyy')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{format(date, 'hh:mm a')}</span>
          </div>
        </div>

        <div className="mt-auto space-y-4">
          <div className="space-y-1.5 pt-4 border-t border-slate-100">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-extrabold text-slate-900">
                  {formatINR(event.price)}
                </span>
                <span className="text-xs text-slate-500 ml-1">/ ticket</span>
              </div>
              <div className="text-right">
                {isSoldOut ? (
                  <span className="badge-danger">Sold Out</span>
                ) : isPast ? (
                  <span className="badge-gray">Event Ended</span>
                ) : event.seatsAvailable <= 10 ? (
                  <span className="text-xs text-amber-600 font-semibold">
                    Only {event.seatsAvailable} left!
                  </span>
                ) : (
                  <span className="text-xs font-medium text-slate-600">
                    {event.seatsAvailable} seats left
                  </span>
                )}
              </div>
            </div>
            {!isSoldOut && !isPast && (
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-500 rounded-full transition-all"
                  style={{ width: `${seatPercent}%` }}
                />
              </div>
            )}
          </div>

          <div className="flex gap-2.5">
            <Link to={`/events/${event.id}`} className="btn-secondary flex-1 text-center">
              Details
            </Link>
            {isAdmin ? (
              <Link
                to={`/admin/events/${event.id}/edit`}
                className="btn-primary flex-1 text-center"
              >
                Edit Event
              </Link>
            ) : (
              <button
                type="button"
                onClick={onBook}
                disabled={isSoldOut || isPast}
                className={`flex-1 ${
                  isSoldOut || isPast
                    ? 'btn-secondary opacity-50 cursor-not-allowed'
                    : 'btn-primary'
                }`}
              >
                {isSoldOut ? 'Sold Out' : isPast ? 'Event Ended' : 'Book'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
