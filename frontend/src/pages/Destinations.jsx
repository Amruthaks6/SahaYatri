import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Compass,
  Search,
  MapPin,
  ArrowRight,
  Clock,
  Ticket,
  AlertCircle,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useCity } from '../context/CityContext';
import BackButton from '../components/BackButton';
import LocationSelector from '../components/LocationSelector';
import VerificationBadge from '../components/VerificationBadge';
import PlaceImage from '../components/PlaceImage';
import {
  PageTransition,
  StaggerGrid,
  StaggerCard,
  SAHAYATRI_EASE,
} from '../components/motion/MotionPrimitives';

const SCOPES = [
  { id: 'all', label: 'All Attractions' },
  { id: 'City', label: 'Tumakuru City' },
  { id: 'Outside City', label: 'Outside City / District' },
];

export default function Destinations() {
  const { selectedCity } = useCity();
  const [searchParams] = useSearchParams();

  const [location, setLocation] = useState(null);
  const [scope, setScope] = useState('all');
  const [radiusKm, setRadiusKm] = useState('all');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({
      cityId: selectedCity?.id || 1,
      scope,
      radiusKm,
      q: query,
    });
    if (location?.lat && location?.lng) {
      params.set('lat', String(location.lat));
      params.set('lng', String(location.lng));
    }

    apiFetch(`/destinations?${params.toString()}`)
      .then((res) => {
        if (active) setDestinations(res.destinations || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load tourist destinations.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCity, location, scope, radiusKm, query]);

  return (
    <div className="min-h-[80vh] bg-gradient-to-br from-sky-100 via-indigo-50 to-amber-50">
    <PageTransition variant="discover" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton fallbackTo="/" />

      <div className="rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-teal-900 p-6 text-white shadow-soft sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-sky-200">
          <Compass className="h-3.5 w-3.5 text-coral" />
          Tourist Destinations & Heritage
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
          Explore {selectedCity?.name || 'Tumakuru'} & Around
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-mint/90">
          Discover city landmarks and nearby district hills, forts, temples, and
          reserves. Click any destination for How-to-Reach directions and nearby stays.
        </p>
      </div>

      <div className="mt-6">
        <LocationSelector
          cityId={selectedCity?.id || 1}
          value={location}
          onChange={setLocation}
        />
      </div>

      <div className="mt-5 space-y-4 rounded-3xl border border-forest/10 bg-white p-4 shadow-card">
        <div className="flex flex-wrap gap-2">
          {SCOPES.map((sc) => {
            const active = scope === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScope(sc.id)}
                className={`relative rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'text-ivory'
                    : 'border border-forest/15 bg-ivory text-charcoal hover:bg-mint/60'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="dest-scope-pill"
                    transition={{ duration: 0.24, ease: SAHAYATRI_EASE }}
                    className="absolute inset-0 rounded-full bg-forest"
                  />
                )}
                <span className="relative z-10">{sc.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-12">
          <div className="flex items-center gap-2 rounded-2xl bg-ivory px-4 py-2.5 sm:col-span-8">
            <Search className="h-4 w-4 text-charcoal-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Mandaragiri, Shivagange, Namada Chilume, Madhugiri..."
              className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by distance"
            value={radiusKm}
            onChange={(e) => setRadiusKm(e.target.value)}
            className="rounded-2xl bg-ivory px-4 py-2.5 text-sm font-semibold text-forest focus:outline-none sm:col-span-4"
          >
            <option value="all">Any distance</option>
            <option value="2">Within 2 km</option>
            <option value="5">Within 5 km</option>
            <option value="10">Within 10 km</option>
            <option value="25">Within 25 km</option>
            <option value="60">Within 60 km</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-3xl bg-mint-light" />
          ))}
        </div>
      ) : destinations.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-forest/10 bg-white p-12 text-center">
          <p className="text-lg font-bold text-forest">No matching destinations found</p>
          <p className="mt-1 text-sm text-charcoal-muted">
            Try clearing your search or expanding the distance filter.
          </p>
        </div>
      ) : (
        <StaggerGrid className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {destinations.map((d) => (
            <StaggerCard key={d.id} className="h-full">
              <Link
                to={`/destination/${d.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-card transition-shadow duration-200 hover:border-forest/25 hover:shadow-soft"
              >
                <div className="relative h-48 overflow-hidden bg-mint-light">
                  <PlaceImage
                    src={d.image_url}
                    alt={d.name}
                    locality={d.locality}
                    source={d.image_source}
                    layoutId={`dest-img-${d.id}`}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-ivory/95 px-3 py-1 text-[11px] font-bold text-forest">
                    {d.scope}
                  </span>
                  {d.distance_label && (
                    <span className="absolute right-4 top-4 rounded-full bg-forest/90 px-3 py-1 text-[11px] font-semibold text-ivory">
                      {d.distance_label} away
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-forest">{d.name}</h2>
                    <VerificationBadge status={d.verification_status} />
                  </div>

                  <p className="mt-1 flex items-center gap-1.5 text-xs text-charcoal-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-coral-dark" />
                    {d.locality}, {d.district}
                  </p>

                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-charcoal-muted">
                    {d.description}
                  </p>

                  <div className="mt-4 space-y-1 text-xs text-charcoal">
                    {d.opening_hours && (
                      <p className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-forest" />
                        {d.opening_hours}
                      </p>
                    )}
                    {d.entry_fee && (
                      <p className="flex items-center gap-1.5">
                        <Ticket className="h-3.5 w-3.5 text-forest" />
                        {d.entry_fee}
                      </p>
                    )}
                  </div>

                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-bold text-coral-dark">
                    View details & How to Reach
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </StaggerCard>
          ))}
        </StaggerGrid>
      )}
    </PageTransition>
    </div>
  );
}
