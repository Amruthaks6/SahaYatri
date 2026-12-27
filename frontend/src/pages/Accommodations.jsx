import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BedDouble,
  MapPin,
  Search,
  Bookmark,
  Check,
  AlertCircle,
  Phone,
  Navigation,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useCity } from '../context/CityContext';
import { useAuth } from '../context/AuthContext';
import LocationSelector from '../components/LocationSelector';
import VerificationBadge from '../components/VerificationBadge';
import BackButton from '../components/BackButton';
import {
  PageTransition,
  StaggerGrid,
  StaggerCard,
  GentleAlert,
} from '../components/motion/MotionPrimitives';

export default function Accommodations({ onRequireAuth }) {
  const { selectedCity } = useCity();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [location, setLocation] = useState(null);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [priceRange, setPriceRange] = useState('all');
  const [type, setType] = useState('all');
  const [sort, setSort] = useState('price_asc');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savedIds, setSavedIds] = useState(new Set());

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const params = new URLSearchParams({
      cityId: selectedCity?.id || 1,
      priceRange,
      type,
      sort,
      q: query,
    });
    if (location?.lat && location?.lng) {
      params.set('lat', String(location.lat));
      params.set('lng', String(location.lng));
    }

    apiFetch(`/accommodations?${params.toString()}`)
      .then((res) => {
        if (active) setItems(res.accommodations || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load accommodations.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCity, location, priceRange, type, sort, query]);

  const handleSave = async (stay) => {
    if (!user) {
      onRequireAuth('login');
      return;
    }
    try {
      await apiFetch('/trips', {
        method: 'POST',
        body: JSON.stringify({
          cityId: selectedCity?.id || 1,
          title: stay.name,
          itemType: 'accommodation',
          itemId: stay.id,
          metadata: {
            type: stay.type,
            priceLabel: stay.price_label,
            address: stay.address,
            contact: stay.contact_number,
          },
        }),
      });
      setSavedIds((prev) => new Set([...prev, stay.id]));
    } catch (err) {
      setError(err.message || 'Failed to save stay.');
    }
  };

  return (
    <div className="min-h-[80vh] bg-gradient-to-br from-cyan-100 via-sky-50 to-teal-100">
    <PageTransition variant="discover" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton fallbackTo="/" />
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-teal-800 to-cyan-800 p-6 text-white shadow-soft sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-cyan-100">
          <BedDouble className="h-3.5 w-3.5 text-coral" />
          Accommodation & Lodge Discovery
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
          Stays & Lodges in {selectedCity?.name || 'Tumakuru'}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-mint/90">
          Filter by budget, stay type, and distance from your selected locality.
          Call properties directly to confirm live room availability.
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

      {/* Filters */}
      <div className="mt-5 grid gap-3 rounded-3xl border border-forest/10 bg-white p-4 shadow-card sm:grid-cols-12">
        <div className="flex items-center gap-2.5 rounded-2xl bg-ivory px-4 py-2.5 sm:col-span-4">
          <Search className="h-4 w-4 text-charcoal-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lodge, hotel, SIT, Bus Stand..."
            className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by price range"
          value={priceRange}
          onChange={(e) => setPriceRange(e.target.value)}
          className="rounded-2xl bg-ivory px-4 py-2.5 text-sm font-semibold text-forest focus:outline-none sm:col-span-3"
        >
          <option value="all">All Prices</option>
          <option value="below_500">Below ₹500</option>
          <option value="500_700">₹500 – ₹700</option>
          <option value="700_1000">₹700 – ₹1,000</option>
          <option value="above_1000">Above ₹1,000</option>
        </select>

        <select
          aria-label="Filter by stay type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-2xl bg-ivory px-4 py-2.5 text-sm font-semibold text-forest focus:outline-none sm:col-span-3"
        >
          <option value="all">All Property Types</option>
          <option value="lodge">Lodge</option>
          <option value="hotel">Hotel</option>
          <option value="dormitory">Dormitory</option>
          <option value="guesthouse">Guest House</option>
          <option value="homestay">Homestay</option>
          <option value="hostel">Hostel</option>
        </select>

        <select
          aria-label="Sort stays"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-2xl bg-ivory px-4 py-2.5 text-sm font-semibold text-forest focus:outline-none sm:col-span-2"
        >
          <option value="price_asc">Lowest Price</option>
          <option value="distance">Nearest Distance</option>
          <option value="name">Property Name</option>
        </select>
      </div>

      {error && (
        <GentleAlert className="mt-6 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </GentleAlert>
      )}

      {/* Results */}
      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-3xl bg-mint-light/70"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-forest/10 bg-white p-12 text-center">
          <p className="text-lg font-bold text-forest">
            No properties match your filters
          </p>
          <p className="mt-1 text-sm text-charcoal-muted">
            Try choosing "All Prices" (properties without published online rates
            require contacting the property directly).
          </p>
        </div>
      ) : (
        <StaggerGrid className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((stay) => {
            const isSaved = savedIds.has(stay.id);
            const directionsUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${
              location?.lat || 13.3379
            }%2C${location?.lng || 77.1173}%3B${stay.lat}%2C${stay.lng}`;

            return (
              <StaggerCard key={stay.id} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-card transition-shadow duration-200 hover:border-forest/20 hover:shadow-soft">
                  <div className="relative h-44 overflow-hidden bg-mint-light">
                    {stay.image_url && (
                      <img
                        src={stay.image_url}
                        alt={stay.name}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    )}
                    <span className="absolute left-4 top-4 rounded-full bg-ivory/95 px-3 py-1 text-xs font-bold uppercase text-forest">
                      {stay.type}
                    </span>
                    {stay.distance_label && (
                      <span className="absolute right-4 top-4 rounded-full bg-forest/90 px-3 py-1 text-xs font-semibold text-ivory">
                        {stay.distance_label} away
                      </span>
                    )}
                  </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-forest">{stay.name}</h2>
                    <VerificationBadge status={stay.verification_status} />
                  </div>

                  <p className="mt-2 flex items-start gap-1.5 text-xs text-charcoal-muted">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral-dark" />
                    {stay.address}
                  </p>

                  {/* Room Types */}
                  {stay.room_types?.length > 0 && (
                    <div className="mt-3">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-charcoal-muted">
                        Room Types
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {stay.room_types.map((rt) => (
                          <span
                            key={rt}
                            className="rounded-full bg-ivory-dark px-2.5 py-0.5 text-[11px] font-semibold text-charcoal"
                          >
                            {rt}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Facilities */}
                  {stay.amenities?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {stay.amenities.map((am) => (
                        <span
                          key={am}
                          className="rounded-full bg-mint-light px-2.5 py-1 text-[11px] font-medium text-forest"
                        >
                          {am}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Price & Contact */}
                  <div className="mt-4 rounded-2xl bg-ivory p-3">
                    <p className="text-xs font-extrabold text-forest">
                      {stay.price_label || 'Contact property for price'}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-charcoal-muted">
                      <Phone className="h-3.5 w-3.5 text-forest" />
                      {stay.contact_number || 'Information not verified'}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-forest/10 pt-4">
                    <div className="flex flex-wrap gap-2">
                      {stay.contact_number && (
                        <a
                          href={`tel:${stay.contact_number.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-1.5 text-xs font-bold text-ivory hover:bg-forest-dark"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          Call Now
                        </a>
                      )}

                      <Link
                        to={`/place/accommodation/${stay.id}?directions=1`}
                        className="inline-flex items-center gap-1 rounded-full border border-forest/20 px-3 py-1.5 text-xs font-bold text-forest hover:bg-mint/60"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        Directions
                      </Link>
                    </div>

                    <button
                      onClick={() => handleSave(stay)}
                      disabled={isSaved}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition ${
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
                </div>
                </article>
              </StaggerCard>
            );
          })}
        </StaggerGrid>
      )}
    </PageTransition>
    </div>
  );
}
