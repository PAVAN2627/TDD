import { CheckCircle2, PartyPopper, Sparkles, Ticket, MapPin, Calendar, ArrowRight, X } from 'lucide-react';
import { format } from 'date-fns';
import { formatINR } from '@/lib/format';

export interface BookingSuccessInfo {
  bookingId?: string;
  eventName: string;
  venue: string;
  dateTime: string;
  tickets: number;
  totalPrice: number;
}

interface BookingSuccessModalProps {
  booking: BookingSuccessInfo;
  onClose: () => void;
  onViewBookings: () => void;
}

const CONFETTI_PIECES = [
  { left: '8%', delay: '0ms', color: 'bg-indigo-500', size: 'w-2.5 h-2.5' },
  { left: '16%', delay: '120ms', color: 'bg-emerald-500', size: 'w-2 h-3' },
  { left: '24%', delay: '60ms', color: 'bg-amber-400', size: 'w-2.5 h-2.5' },
  { left: '33%', delay: '180ms', color: 'bg-rose-500', size: 'w-2 h-2' },
  { left: '42%', delay: '40ms', color: 'bg-sky-500', size: 'w-3 h-2' },
  { left: '52%', delay: '150ms', color: 'bg-violet-500', size: 'w-2.5 h-2.5' },
  { left: '62%', delay: '80ms', color: 'bg-emerald-400', size: 'w-2 h-3' },
  { left: '72%', delay: '200ms', color: 'bg-amber-500', size: 'w-2.5 h-2.5' },
  { left: '82%', delay: '100ms', color: 'bg-pink-500', size: 'w-2 h-2' },
  { left: '91%', delay: '160ms', color: 'bg-primary-500', size: 'w-2.5 h-2.5' },
];

export function BookingSuccessModal({
  booking,
  onClose,
  onViewBookings,
}: BookingSuccessModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-success-title"
    >
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-pop-in">
        {/* Celebration confetti burst */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden" aria-hidden="true">
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              style={{ left: piece.left, animationDelay: piece.delay }}
              className={`absolute top-2 rounded-sm animate-confetti-fall ${piece.color} ${piece.size}`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Close confirmation dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header celebration banner */}
        <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-primary-600 px-6 pt-8 pb-7 text-center text-white">
          <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-3 animate-check-bounce shadow-lg">
            <CheckCircle2 className="w-10 h-10 text-white" />
            <Sparkles className="w-5 h-5 text-amber-300 absolute -top-2 -right-2 animate-pulse" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold tracking-wide uppercase mb-2">
            <PartyPopper className="w-3.5 h-3.5" />
            <span>Booking Confirmed!</span>
          </div>
          <h3 id="booking-success-title" className="text-2xl font-bold">
            You&apos;re going!
          </h3>
          <p className="text-emerald-50 text-sm mt-1">
            Your {booking.tickets} {booking.tickets === 1 ? 'ticket is' : 'tickets are'} confirmed and ready.
          </p>
        </div>

        {/* Ticket summary */}
        <div className="p-6 space-y-4">
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">
                  Event Pass
                </p>
                <h4 className="font-bold text-slate-900 text-base leading-snug">
                  {booking.eventName}
                </h4>
              </div>
              <span className="badge-success shrink-0">Confirmed</span>
            </div>

            <div className="space-y-1.5 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{booking.venue}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{format(new Date(booking.dateTime), 'EEE, dd MMM yyyy • hh:mm a')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  {booking.tickets} {booking.tickets === 1 ? 'Ticket' : 'Tickets'}
                </span>
              </div>
            </div>

            <div className="border-t border-dashed border-slate-300 pt-3 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Total Paid</span>
              <span className="text-xl font-extrabold text-slate-900">
                {formatINR(booking.totalPrice)}
              </span>
            </div>

            {booking.bookingId && (
              <p className="text-[11px] font-mono text-slate-400 text-right">
                Ref: {booking.bookingId}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1 order-2 sm:order-1"
            >
              Browse Events
            </button>
            <button
              type="button"
              onClick={onViewBookings}
              className="btn-primary flex-1 gap-2 order-1 sm:order-2"
            >
              <span>My Bookings</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
