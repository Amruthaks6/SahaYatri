import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShoppingBag,
  Film,
  Search,
  MapPin,
  Navigation,
  Bookmark,
  Check,
  AlertCircle,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useCity } from '../context/CityContext';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';
import LocationSelector from '../components/LocationSelector';
import VerificationBadge from '../components/VerificationBadge';
import CityMap from '../components/CityMap';
import {
  PageTransition,
  StaggerGrid,
  StaggerCard,
  SAHAYATRI_EASE,
} from '../components/motion/MotionPrimitives';

const CATEGORIES = [
  'all',
  'Shopping Mall',
  'Movie Theatre',
  'Fashion & Retail',
  'Textiles & Silks',
];

export default function Shopping({ onRequireAuth }) {
  const { selectedCity } = useCity();
  const { user } = useAuth();

  const [location, setLocation] = useState(null);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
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
    if (location?.lat && location?.lng) {
      params.set('lat', String(location.lat));
      params.set('lng', String(location.lng));
    }

    apiFetch(`/shopping?${params.toString()}`)
      .then((res) => {
        if (active) setPlaces(res.places || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load shopping & entertainment.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCity, location, category, query]);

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
          itemType: 'shopping',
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
    <div className="min-h-[80vh] bg-gradient-to-br from-purple-100 via-fuchsia-50 to-orange-100">
    <PageTransition variant="discover" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton fallbackTo="/" />

      <div className="rounded-3xl bg-gradient-to-r from-purple-950 via-indigo-900 to-slate-900 p-6 text-white shadow-soft sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-purple-200">
          <ShoppingBag className="h-3.5 w-3.5 text-coral" />
          Shopping & Entertainment
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
          Malls, Theatres & Textiles in {selectedCity?.name || 'Tumakuru'}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-mint/90">
          Explore shopping malls, cinema theatres, fashion outlets, and traditional
          silk stores. Live movie showtimes are not fabricated—check theatre
          portals for today’s shows.
        </p>
      </div>

      <div className="mt-6">
        <LocationSelector
          cityId={selectedCity?.id || 1}
          value={location}
          onChange={setLocation}
        />
      </div>

      {/* Category & Search */}
      <div className="mt-5 space-y-4 rounded-3xl border border-forest/10 bg-white p-5 shadow-card">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`relative rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'text-ivory'
                    : 'border border-forest/15 bg-ivory text-charcoal hover:bg-mint/60'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="shop-cat-pill"
                    transition={{ duration: 0.24, ease: SAHAYATRI_EASE }}
                    className="absolute inset-0 rounded-full bg-forest"
                  />
                )}
                <span className="relative z-10">
                  {cat === 'all' ? 'All Shopping & Cinemas' : cat}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-ivory px-4 py-2.5">
          <Search className="h-4 w-4 text-charcoal-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search S Mall, PVR INOX, Zudio, Max, Varamahalakshmi Silks, theatres..."
            className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-36 animate-pulse rounded-3xl bg-mint-light" />
              ))}
            </div>
          ) : places.length === 0 ? (
            <div className="rounded-3xl border border-forest/10 bg-white p-10 text-center">
              <p className="font-bold text-forest">No matching places found</p>
            </div>
          ) : (
            <StaggerGrid className="space-y-4">
              {places.map((p) => {
                const isSaved = savedIds.has(p.id);
                const directionsUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${
                  location?.lat || 13.3379
                }%2C${location?.lng || 77.1173}%3B${p.lat}%2C${p.lng}`;

                return (
                  <StaggerCard key={p.id}>
                    <article className="rounded-3xl border border-forest/10 bg-white p-5 shadow-card transition-shadow hover:border-forest/25 hover:shadow-soft">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-mint px-3 py-0.5 text-[11px] font-bold text-forest">
                              {p.category === 'Movie Theatre' ? (
                                <Film className="h-3 w-3" />
                              ) : (
                                <ShoppingBag className="h-3 w-3" />
                              )}
                              {p.category}
                            </span>
                            <VerificationBadge status={p.verification_status} />
                            {p.distance_label && (
                              <span className="rounded-full bg-coral/20 px-2.5 py-0.5 text-[11px] font-bold text-forest">
                                {p.distance_label} away
                              </span>
                            )}
                          </div>
                          <h2 className="mt-2 text-lg font-bold text-forest">
                            {p.name}
                          </h2>
                        </div>

                        <button
                          onClick={() => handleSave(p)}
                          disabled={isSaved}
                          className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                            isSaved
                              ? 'bg-mint text-forest'
                              : 'bg-ivory text-forest hover:bg-mint'
                          }`}
                        >
                          {isSaved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                          {isSaved ? 'Saved' : 'Save'}
                        </button>
                      </div>

                      <p className="mt-2 flex items-start gap-1.5 text-xs text-charcoal-muted">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral-dark" />
                        {p.address}
                      </p>

                      {p.highlights && (
                        <p className="mt-2.5 rounded-2xl bg-ivory px-3 py-2 text-xs text-charcoal">
                          {p.highlights}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-forest/10 pt-3">
                        <Link
                          to={`/place/shopping/${p.id}?directions=1`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 px-4 py-1.5 text-xs font-bold text-forest hover:bg-mint/60"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          Directions
                        </Link>
                      </div>
                    </article>
                  </StaggerCard>
                );
              })}
            </StaggerGrid>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24">
            <h2 className="mb-3 text-lg font-extrabold text-forest">
              Shopping & Theatre Map
            </h2>
            <CityMap
              center={[
                Number(location?.lat || selectedCity?.center_lat || 13.3379),
                Number(location?.lng || selectedCity?.center_lng || 77.1173),
              ]}
              places={places.map((p) => ({
                ...p,
                note: p.highlights,
              }))}
              heightClass="h-[460px]"
            />
          </div>
        </div>
      </div>
    </PageTransition>
    </div>
  );
}
