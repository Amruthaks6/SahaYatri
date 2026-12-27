import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Search,
  HeartPulse,
  Utensils,
  Landmark,
  TrainFront,
  Compass,
  Bookmark,
  Check,
  AlertCircle,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useCity } from '../context/CityContext';
import { useAuth } from '../context/AuthContext';
import SampleDataBanner from '../components/SampleDataBanner';
import BackButton from '../components/BackButton';
import {
  PageTransition,
  StaggerGrid,
  StaggerCard,
} from '../components/motion/MotionPrimitives';

const CATEGORIES = [
  { id: 'all', label: 'All Essentials', icon: Compass },
  { id: 'hospital', label: 'Hospitals', icon: HeartPulse },
  { id: 'restaurant', label: 'Restaurants', icon: Utensils },
  { id: 'atm', label: 'ATMs', icon: Landmark },
  { id: 'railway_station', label: 'Railway Stations', icon: TrainFront },
  { id: 'landmark', label: 'Landmarks', icon: MapPin },
];

export default function NearbyPlaces({ onRequireAuth }) {
  const { selectedCity } = useCity();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savedIds, setSavedIds] = useState(new Set());

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const params = new URLSearchParams({
      cityId: selectedCity?.id || 1,
      category,
      q: query,
    });

    apiFetch(`/nearby-places?${params.toString()}`)
      .then((res) => {
        if (active) setPlaces(res.places || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load nearby places.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCity, category, query]);

  const handleSave = async (place) => {
    if (!user) {
      onRequireAuth('login');
      return;
    }
    try {
      await apiFetch('/trips', {
        method: 'POST',
        body: JSON.stringify({
          cityId: selectedCity?.id || 1,
          title: place.name,
          itemType: 'nearby_place',
          itemId: place.id,
          metadata: {
            category: place.category,
            address: place.address,
          },
        }),
      });
      setSavedIds((prev) => new Set([...prev, place.id]));
    } catch (err) {
      setError(err.message || 'Failed to save place.');
    }
  };

  return (
    <div className="min-h-[80vh] bg-gradient-to-br from-teal-100 via-sky-50 to-indigo-100">
    <PageTransition variant="discover" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton fallbackTo="/" />
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">
            <MapPin className="h-3.5 w-3.5" />
            Nearby Essentials
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-forest sm:text-4xl">
            Around {selectedCity?.name || 'Tumakuru'}
          </h1>
          <p className="mt-1.5 text-sm text-charcoal-muted">
            Quickly locate hospitals, restaurants, ATMs, and Tumakuru Railway
            Station.
          </p>
        </div>
        <SampleDataBanner compact />
      </div>

      {/* Category Pills & Search */}
      <div className="mt-7 space-y-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-forest text-ivory shadow-sm'
                    : 'border border-forest/15 bg-white text-charcoal hover:bg-mint/60'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl border border-forest/10 bg-white px-4 py-3 shadow-card">
          <Search className="h-4 w-4 text-charcoal-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search hospitals, restaurants, ATMs, station..."
            className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-3xl bg-mint-light" />
          ))}
        </div>
      ) : places.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-forest/10 bg-white p-10 text-center">
          <p className="font-bold text-forest">No matching places found</p>
        </div>
      ) : (
        <StaggerGrid className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {places.map((place) => {
            const isSaved = savedIds.has(place.id);
            return (
              <StaggerCard key={place.id}>
                <div className="flex h-full flex-col justify-between rounded-3xl border border-forest/10 bg-white p-5 shadow-card transition-shadow hover:shadow-soft">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-mint px-3 py-1 text-[11px] font-bold uppercase text-forest">
                      {place.category.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] font-medium text-charcoal-muted">
                      Sample Data
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-forest">
                    {place.name}
                  </h2>
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs text-charcoal-muted">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral-dark" />
                    {place.address}
                  </p>
                  {place.note && (
                    <p className="mt-3 rounded-2xl bg-ivory px-3 py-2 text-xs text-charcoal">
                      {place.note}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex justify-end border-t border-forest/10 pt-3">
                  <button
                    onClick={() => handleSave(place)}
                    disabled={isSaved}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      isSaved
                        ? 'bg-mint text-forest'
                        : 'bg-forest text-ivory hover:bg-forest-dark'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" />
                        Save Place
                      </>
                    )}
                  </button>
                </div>
              </div>
              </StaggerCard>
            );
          })}
        </StaggerGrid>
      )}
    </PageTransition>
    </div>
  );
}
