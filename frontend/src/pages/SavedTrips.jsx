import { useEffect, useState } from 'react';
import { Bookmark, Trash2, AlertCircle, Compass } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';
import { PageTransition, SAHAYATRI_EASE } from '../components/motion/MotionPrimitives';

export default function SavedTrips({ onRequireAuth }) {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    apiFetch('/trips')
      .then((res) => setTrips(res.trips || []))
      .catch((err) => setError(err.message || 'Could not load saved trips.'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id) => {
    try {
      await apiFetch(`/trips/${id}`, { method: 'DELETE' });
      setTrips((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete saved item.');
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-forest/15 bg-white p-10 shadow-card">
          <Compass className="mx-auto h-10 w-10 text-coral-dark" />
          <h1 className="mt-4 text-2xl font-extrabold text-forest">
            Sign in to view your Saved Trips
          </h1>
          <p className="mt-2 text-sm text-charcoal-muted">
            Bookmark stays, bus routes, and nearby places across cities.
          </p>
          <button
            onClick={() => onRequireAuth('login')}
            className="mt-6 rounded-full bg-forest px-6 py-2.5 text-sm font-bold text-ivory hover:bg-forest-dark"
          >
            Sign in now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-gradient-to-br from-sky-100 via-indigo-50 to-teal-50">
    <PageTransition variant="workspace" className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton fallbackTo="/" />
      <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">
        <Bookmark className="h-3.5 w-3.5" />
        Personal Itinerary
      </span>
      <h1 className="mt-3 text-3xl font-extrabold text-forest">
        Your Saved Trips
      </h1>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-3xl bg-mint-light" />
          ))}
        </div>
      ) : trips.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-forest/10 bg-white p-10 text-center">
          <p className="font-bold text-forest">No saved items yet</p>
          <p className="mt-1 text-sm text-charcoal-muted">
            Use the Save button on Accommodations, Bus Routes, or Nearby Places.
          </p>
        </div>
      ) : (
        <div className="mt-7 space-y-4">
          <AnimatePresence>
            {trips.map((trip) => (
              <motion.div
                key={trip.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: SAHAYATRI_EASE }}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-forest/10 bg-white p-5 shadow-card sm:flex-row sm:items-center"
              >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-bold uppercase text-forest">
                    {trip.item_type.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-medium text-charcoal-muted">
                    {trip.city_name}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-forest">
                  {trip.title}
                </h2>
                {trip.metadata?.address && (
                  <p className="text-xs text-charcoal-muted">
                    {trip.metadata.address}
                  </p>
                )}
                {trip.metadata?.priceLabel && (
                  <p className="mt-0.5 text-xs font-semibold text-coral-dark">
                    {trip.metadata.priceLabel}
                  </p>
                )}
              </div>

              <button
                onClick={() => handleDelete(trip.id)}
                className="inline-flex items-center gap-1.5 self-start rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 sm:self-center"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </PageTransition>
    </div>
  );
}
