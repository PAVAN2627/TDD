import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import {
  ArrowRight,
  Sparkles,
  Music,
  Mic2,
  Trophy,
  Theater,
  ShieldCheck,
  IndianRupee,
  Zap,
  MapPin,
} from 'lucide-react';

const CATEGORIES = [
  {
    title: 'Stadium Concerts',
    cities: 'Mumbai • Pune • Bengaluru',
    description: 'Live music tours, indie festivals, and arena nights.',
    icon: Music,
    gradient: 'from-purple-500 to-pink-500',
    bg: 'bg-purple-50 text-purple-700',
  },
  {
    title: 'Tech Conferences',
    cities: 'Bengaluru • Hyderabad • Delhi',
    description: 'Developer summits, AI expos, and leadership keynotes.',
    icon: Mic2,
    gradient: 'from-blue-500 to-indigo-600',
    bg: 'bg-blue-50 text-blue-700',
  },
  {
    title: 'Championship Sports',
    cities: 'Ahmedabad • Mumbai • Chennai',
    description: 'Cricket finals, football derbies, and stadium action.',
    icon: Trophy,
    gradient: 'from-emerald-500 to-teal-500',
    bg: 'bg-emerald-50 text-emerald-700',
  },
  {
    title: 'Theatre & Arts',
    cities: 'New Delhi • Mumbai • Kolkata',
    description: 'Musicals, classical performances, and stage productions.',
    icon: Theater,
    gradient: 'from-rose-500 to-amber-500',
    bg: 'bg-rose-50 text-rose-700',
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  const handleViewMore = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (user?.role === 'ADMIN') {
      navigate('/admin/events');
    } else {
      navigate('/events');
    }
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-primary-900 to-violet-900 px-6 py-12 sm:px-12 sm:py-16 lg:py-20 text-white shadow-2xl">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-primary-500/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-violet-500/25 blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-xs font-semibold text-primary-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>India&apos;s Modern Event Ticketing Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-balance">
            Your Gateway to Live Events Across India
          </h1>

          <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
            Discover concerts, tech summits, cricket finals, and theatre shows across Mumbai, Bengaluru, New Delhi, Pune, and Hyderabad—with transparent INR (₹) pricing and instant seat confirmation.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleViewMore}
              className="btn bg-white text-slate-900 hover:bg-slate-100 px-7 py-3.5 text-base font-bold rounded-xl shadow-lg gap-2"
            >
              <span>View More</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            {!isAuthenticated ? (
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="btn bg-white/10 hover:bg-white/20 text-white border border-white/20 px-7 py-3.5 text-base font-semibold rounded-xl backdrop-blur-sm"
              >
                Create Free Account
              </button>
            ) : user?.role === 'ADMIN' ? (
              <button
                type="button"
                onClick={() => navigate('/admin/events')}
                className="btn bg-white/10 hover:bg-white/20 text-white border border-white/20 px-7 py-3.5 text-base font-semibold rounded-xl backdrop-blur-sm"
              >
                Admin Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="btn bg-white/10 hover:bg-white/20 text-white border border-white/20 px-7 py-3.5 text-base font-semibold rounded-xl backdrop-blur-sm"
              >
                My Bookings
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs sm:text-sm text-slate-300">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-amber-300" />
              6+ Major Indian Cities
            </span>
            <span className="flex items-center gap-1.5">
              <IndianRupee className="w-4 h-4 text-emerald-300" />
              100% INR Pricing
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-sky-300" />
              Instant Booking Pass
            </span>
          </div>
        </div>
      </section>

      {/* Categories Showcase */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary-600">
              Curated Categories
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Explore What&apos;s Happening
            </h2>
          </div>
          <button
            type="button"
            onClick={handleViewMore}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700 w-fit"
          >
            <span>View More</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <div key={cat.title} className="card p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${cat.bg}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{cat.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{cat.description}</p>
                </div>
                <p className="text-xs font-semibold text-slate-400 pt-2 border-t border-slate-100">
                  {cat.cities}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why EventHub India */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="card p-6 space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">Instant Seat Locking</h3>
          <p className="text-sm text-slate-600">
            Transactional seat reservation ensures you never lose your spot or face oversold shows.
          </p>
        </div>

        <div className="card p-6 space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <IndianRupee className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">Transparent INR Pricing</h3>
          <p className="text-sm text-slate-600">
            Clear ticket pricing in Indian Rupees (₹) with itemized totals before you confirm.
          </p>
        </div>

        <div className="card p-6 space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">Hassle-Free Cancellations</h3>
          <p className="text-sm text-slate-600">
            Plans changed? Cancel any confirmed booking before the event starts and seats return automatically.
          </p>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="card bg-gradient-to-r from-primary-50 via-white to-violet-50 border-primary-100 p-6 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Ready to book your next live experience?
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            {isAuthenticated
              ? 'Head to the Events Dashboard to browse upcoming shows and lock in your seats.'
              : 'Sign in to unlock the full Events Dashboard and reserve your tickets in seconds.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleViewMore}
          className="btn-primary px-6 py-3 gap-2 shrink-0 w-full sm:w-auto"
        >
          <span>View More</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
