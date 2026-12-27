import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Utensils,
  Search,
  MapPin,
  Phone,
  Clock,
  Navigation,
  Bookmark,
  Check,
  AlertCircle,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useCity } from '../context/CityContext';
import { useAuth } from '../context/AuthContext';
import LocationSelector from '../components/LocationSelector';
import VerificationBadge from '../components/VerificationBadge';
import CityMap from '../components/CityMap';
import BackButton from '../components/BackButton';
import {
  PageTransition,
  StaggerGrid,
  StaggerCard,
  GentleAlert,
} from '../components/motion/MotionPrimitives';

const FOOD_CATEGORIES = [
  'Snacks',
  'Chats',
  'Cafe & Bakery',
  'Juice & Ice Cream',
  'Vegetarian',
  'Non-Vegetarian',
  'Both Veg and Non-Veg',
];

const RADIUS_OPTIONS = [
  { value: '0.5', label: 'Within 500 m' },
  { value: '1', label: 'Within 1 km' },
  { value: '2', label: 'Within 2 km' },
  { value: '5', label: 'Within 5 km' },
  { value: '10', label: 'Within 10 km' },
  { value: 'all', label: 'Any distance' },
];

export default function FoodPlaces({ onRequireAuth }) {
  const { selectedCity } = useCity();
  const { user } = useAuth();

  const [location, setLocation] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [radiusKm, setRadiusKm] = useState('5');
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
      radiusKm,
      q: query,
    });
    if (selectedCategories.length > 0) {
      params.set('categories', selectedCategories.join(','));
    }
    if (location?.lat && location?.lng) {
      params.set('lat', String(location.lat));
      params.set('lng', String(location.lng));
    }

    apiFetch(`/food-places?${params.toString()}`)
      .then((res) => {
        if (active) setPlaces(res.places || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load food places.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCity, location, selectedCategories, radiusKm, query]);

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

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
          itemType: 'food_place',
          itemId: place.id,
          metadata: {
            category: place.primary_category,
            address: place.address,
            contact: place.contact_number,
          },
        }),
      });
      setSavedIds((prev) => new Set([...prev, place.id]));
    } catch (err) {
      setError(err.message || 'Failed to save food place.');
    }
  };

  return (
    <div className="min-h-[80vh] bg-gradient-to-br from-orange-100 via-amber-50 to-rose-100">
    <PageTransition variant="discover" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton fallbackTo="/" />
      <div className="rounded-3xl bg-gradient-to-r from-orange-600 via-coral-dark to-rose-600 p-6 text-white shadow-soft sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/25 px-3 py-1 text-xs font-bold text-amber-100 backdrop-blur-sm">
          <Utensils className="h-3.5 w-3.5" />
          Nearby Food Places
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
          Food, Cafes & Chats in {selectedCity?.name || 'Tumakuru'}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-ivory/95">
          Filter by food category and exact radius from your current GPS or
          chosen Tumakuru landmark.
        </p>
      </div>

      {/* Location Selector */}
      <div className="mt-6">
        <LocationSelector
          cityId={selectedCity?.id || 1}
          value={location}
          onChange={setLocation}
        />
      </div>

      {/* Category & Radius Filters */}
      <div className="mt-5 space-y-4 rounded-3xl border border-forest/10 bg-white p-5 shadow-card">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-charcoal-muted">
            Food Categories (select one or more)
          </p>
          <div className="flex flex-wrap gap-2">
            {FOOD_CATEGORIES.map((cat) => {
              const active = selectedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-forest text-ivory'
                      : 'border border-forest/15 bg-ivory text-charcoal hover:bg-mint/60'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
            {selectedCategories.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedCategories([])}
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-coral-dark hover:underline"
              >
                Clear categories
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-12">
          <div className="flex items-center gap-2 rounded-2xl bg-ivory px-4 py-2.5 sm:col-span-7">
            <Search className="h-4 w-4 text-charcoal-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search restaurant, cafe, area, or dish..."
              className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by radius"
            value={radiusKm}
            onChange={(e) => setRadiusKm(e.target.value)}
            className="rounded-2xl bg-ivory px-4 py-2.5 text-sm font-semibold text-forest focus:outline-none sm:col-span-5"
          >
            {RADIUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <GentleAlert className="mt-5 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </GentleAlert>
      )}

      {/* Results + Map */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-44 animate-pulse rounded-3xl bg-mint-light"
                />
              ))}
            </div>
          ) : places.length === 0 ? (
            <div className="rounded-3xl border border-forest/10 bg-white p-10 text-center">
              <p className="text-lg font-bold text-forest">
                No food places found within this radius
              </p>
              <p className="mt-1 text-sm text-charcoal-muted">
                Try increasing the search radius or clearing category filters.
              </p>
            </div>
          ) : (
            <StaggerGrid className="space-y-4">
              {places.map((place) => {
                const isSaved = savedIds.has(place.id);
                const directionsUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${
                  location?.lat || 13.3379
                }%2C${location?.lng || 77.1173}%3B${place.lat}%2C${place.lng}`;

                return (
                  <StaggerCard key={place.id}>
                    <article className="rounded-3xl border border-forest/10 bg-white p-5 shadow-card transition-shadow duration-200 hover:border-forest/25 hover:shadow-soft">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-mint px-3 py-0.5 text-[11px] font-bold text-forest">
                            {place.primary_category}
                          </span>
                          <VerificationBadge status={place.verification_status} />
                          {place.distance_label && (
                            <span className="rounded-full bg-coral/20 px-2.5 py-0.5 text-[11px] font-bold text-forest">
                              {place.distance_label} away
                            </span>
                          )}
                        </div>
                        <h2 className="mt-2 text-lg font-bold text-forest">
                          {place.name}
                        </h2>
                      </div>

                      <button
                        onClick={() => handleSave(place)}
                        disabled={isSaved}
                        className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          isSaved
                            ? 'bg-mint text-forest'
                            : 'bg-ivory text-forest hover:bg-mint'
                        }`}
                      >
                        {isSaved ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                        {isSaved ? 'Saved' : 'Save'}
                      </button>
                    </div>

                    <p className="mt-2 flex items-start gap-1.5 text-xs text-charcoal-muted">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral-dark" />
                      {place.address}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-charcoal">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-forest" />
                        {place.contact_number || 'Information not verified'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-forest" />
                        {place.opening_hours || 'Hours not verified'}
                      </span>
                    </div>

                    {place.menu_info && (
                      <p className="mt-2.5 rounded-2xl bg-ivory px-3 py-2 text-xs text-charcoal">
                        {place.menu_info}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-forest/10 pt-3">
                      {place.contact_number && (
                        <a
                          href={`tel:${place.contact_number.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-1.5 text-xs font-bold text-ivory hover:bg-forest-dark"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          Call Now
                        </a>
                      )}

                      <Link
                        to={`/place/food/${place.id}?directions=1`}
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
              Food Places Map
            </h2>
            <CityMap
              center={[
                Number(location?.lat || selectedCity?.center_lat || 13.3379),
                Number(location?.lng || selectedCity?.center_lng || 77.1173),
              ]}
              places={places.map((p) => ({
                ...p,
                category: p.primary_category,
                note: p.opening_hours || p.menu_info,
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
