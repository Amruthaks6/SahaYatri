import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MapPin,
  Clock,
  Ticket,
  Bus,
  Bike,
  Car,
  Footprints,
  Navigation,
  Phone,
  Bookmark,
  Check,
  AlertCircle,
  BedDouble,
  Utensils,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';
import LocationSelector from '../components/LocationSelector';
import VerificationBadge from '../components/VerificationBadge';
import CityMap from '../components/CityMap';
import PlaceImage from '../components/PlaceImage';
import AdventureMapModal from '../components/AdventureMapModal';
import { PageTransition, SAHAYATRI_EASE } from '../components/motion/MotionPrimitives';
import { playBusHorn, playBikeSound, playCarHorn } from '../utils/soundEffects';

const TRAVEL_MODES = [
  { id: 'bus', label: 'Bus', icon: Bus },
  { id: 'bike', label: 'Bike', icon: Bike },
  { id: 'car', label: 'Car', icon: Car },
  { id: 'walking', label: 'Walking', icon: Footprints },
];

export default function DestinationDetail({ onRequireAuth }) {
  const { slug, type, id } = useParams();
  const routerLoc = useLocation();
  const { user } = useAuth();
  const isDestination = Boolean(slug);
  const isOsmPlace = routerLoc.pathname === '/place/osm/view';

  const [location, setLocation] = useState({
    mode: 'manual',
    label: 'Tumakuru KSRTC Bus Stand',
    lat: 13.3409,
    lng: 77.1010,
    stopId: 1,
  });
  const [data, setData] = useState(null);
  const [mode, setMode] = useState('bus');
  const [mapModalOpen, setMapModalOpen] = useState(() => {
    const qs = new URLSearchParams(routerLoc.search);
    return qs.get('directions') === '1';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const fromLat = location?.lat || 13.3409;
    const fromLng = location?.lng || 77.1010;
    let endpoint = '';
    if (isDestination) {
      endpoint = `/destinations/${slug}?fromLat=${fromLat}&fromLng=${fromLng}&radiusKm=8`;
    } else if (isOsmPlace) {
      const qs = new URLSearchParams(routerLoc.search);
      qs.set('fromLat', String(fromLat));
      qs.set('fromLng', String(fromLng));
      qs.set('radiusKm', '3');
      endpoint = `/search/osm-place?${qs.toString()}`;
    } else {
      endpoint = `/search/place/${type}/${id}?fromLat=${fromLat}&fromLng=${fromLng}&radiusKm=3`;
    }

    apiFetch(endpoint)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Location could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, type, id, isDestination, isOsmPlace, routerLoc.search, location]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <BackButton fallbackTo="/destinations" />
        <div className="h-72 animate-pulse rounded-3xl bg-mint-light" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <BackButton fallbackTo="/" />
        <div className="rounded-3xl border border-red-200 bg-white p-10 text-center shadow-card">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-3 text-2xl font-extrabold text-forest">
            Location Not Found
          </h1>
          <p className="mt-2 text-sm text-charcoal-muted">
            {error || 'We could not find details for this location.'}
          </p>
        </div>
      </div>
    );
  }

  const item = isDestination ? data.destination : data.place;
  const reach = data.howToReach;

  const handleSave = async () => {
    if (!user) {
      onRequireAuth('login');
      return;
    }
    try {
      await apiFetch('/trips', {
        method: 'POST',
        body: JSON.stringify({
          cityId: item.city_id || 1,
          title: item.name,
          itemType: isDestination ? 'destination' : 'nearby_place',
          itemId: item.id,
          metadata: {
            locality: item.locality || item.address,
          },
        }),
      });
      setSaved(true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-[80vh] bg-gradient-to-b from-ivory-dark/80 via-ivory to-mint-light/60">
    <PageTransition variant="discover" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton fallbackTo={isDestination ? '/destinations' : '/'} />

      {/* Header Card with Centre-Out Reveal */}
      <div className="overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-soft">
        {(isDestination || item.image_url) && (
          <div className="relative h-64 overflow-hidden sm:h-80">
            <PlaceImage
              centreReveal
              src={item.image_url}
              alt={item.name}
              locality={item.locality || item.address}
              source={item.image_source}
              layoutId={isDestination ? `dest-img-${item.id}` : undefined}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/75 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-3 text-white">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {item.scope && (
                    <span className="rounded-full bg-ivory/95 px-3 py-0.5 text-xs font-bold text-forest">
                      {item.scope}
                    </span>
                  )}
                  <VerificationBadge status={item.verification_status} />
                </div>
                <h1 className="mt-2 text-2xl font-extrabold sm:text-4xl">
                  {item.name}
                </h1>
              </div>
              <button
                onClick={handleSave}
                disabled={saved}
                className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-4 py-2 text-xs font-bold text-forest shadow-sm transition hover:bg-mint active:scale-95"
              >
                {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                {saved ? 'Saved to Trips' : 'Save Place'}
              </button>
            </div>
          </div>
        )}

        <div className="p-6 sm:p-8">
          {!isDestination && !item.image_url && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-mint px-3 py-0.5 text-xs font-bold uppercase text-forest">
                    {item.subtitle || item.kind}
                  </span>
                  <VerificationBadge status={item.verification_status} />
                </div>
                <h1 className="mt-2 text-3xl font-extrabold text-forest">{item.name}</h1>
              </div>
              <button
                onClick={handleSave}
                disabled={saved}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-bold text-ivory"
              >
                {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                {saved ? 'Saved' : 'Save'}
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-4 text-sm text-charcoal-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-coral-dark" />
              {item.locality ? `${item.locality}, ${item.district}` : item.address}
            </span>
            {reach?.straightDistanceLabel && (
              <span className="rounded-full bg-mint-light px-3 py-0.5 text-xs font-bold text-forest">
                {reach.straightDistanceLabel} from {location.label}
              </span>
            )}
          </div>

          {item.description && (
            <p className="mt-4 text-base leading-relaxed text-charcoal">
              {item.description}
            </p>
          )}

          {item.history && (
            <div className="mt-4 rounded-2xl bg-ivory p-4">
              <h2 className="text-xs font-bold uppercase tracking-wide text-forest">
                History & Heritage
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-charcoal-muted">
                {item.history}
              </p>
            </div>
          )}

          {item.things_to_see?.length > 0 && (
            <div className="mt-4">
              <h2 className="text-xs font-bold uppercase tracking-wide text-charcoal-muted">
                Things to See
              </h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {item.things_to_see.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-mint-light px-3 py-1 text-xs font-semibold text-forest"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-4 text-xs text-charcoal">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-forest" />
              Timings: {item.opening_hours || 'Information not verified'}
            </span>
            {isDestination && (
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="h-4 w-4 text-forest" />
                Entry Fee: {item.entry_fee || 'Information not verified'}
              </span>
            )}
            {item.contact_number && (
              <a
                href={`tel:${item.contact_number.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 font-bold text-forest hover:underline"
              >
                <Phone className="h-4 w-4" />
                {item.contact_number}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Starting Location Picker */}
      <div className="mt-8">
        <LocationSelector
          cityId={item.city_id || 1}
          value={location}
          onChange={setLocation}
        />
      </div>

      {/* How to Reach + Map */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-card lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-forest">How to Reach</h2>
              <p className="mt-1 text-xs text-charcoal-muted">
                From <span className="font-bold text-forest">{location.label}</span> to{' '}
                <span className="font-bold text-forest">{item.name}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMapModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-coral px-4 py-2 text-xs font-bold text-charcoal shadow-sm transition hover:bg-coral-dark hover:text-white active:scale-95"
            >
              <Navigation className="h-3.5 w-3.5" />
              Open Animated Journey Map
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="mt-4 flex flex-wrap gap-2">
            {TRAVEL_MODES.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    if (m.id === 'bus') playBusHorn();
                    if (m.id === 'bike') playBikeSound();
                    if (m.id === 'car') playCarHorn();
                  }}
                  className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                    active
                      ? 'text-ivory'
                      : 'border border-forest/15 bg-ivory text-charcoal hover:bg-mint/60'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="reach-mode-tab"
                      transition={{ duration: 0.24, ease: SAHAYATRI_EASE }}
                      className="absolute inset-0 rounded-full bg-forest"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5" />
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: SAHAYATRI_EASE }}
              className="mt-5"
            >
              {mode === 'bus' && (
                <div className="space-y-3">
                  <p className="rounded-2xl bg-ivory p-3.5 text-xs leading-relaxed text-charcoal">
                    {reach.bus?.note}
                  </p>
                  {reach.bus?.direct?.map((r) => (
                    <div
                      key={r.routeId}
                      className="rounded-2xl border border-forest/15 p-4 text-xs"
                    >
                      <p className="font-bold text-forest">
                        Direct Bus {r.routeNumber} — {r.routeName}
                      </p>
                      <p className="mt-1 text-charcoal-muted">
                        Stops ({r.stopsCount}):{' '}
                        {r.segmentStops.map((s) => s.stop_name).join(' → ')}
                      </p>
                    </div>
                  ))}
                  {reach.bus?.oneTransfer?.slice(0, 2).map((opt, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-coral/40 p-4 text-xs"
                    >
                      <p className="font-bold text-forest">
                        1 Transfer at {opt.transferStop.stop_name}
                      </p>
                      <p className="mt-1 text-charcoal-muted">
                        {opt.legs[0].routeNumber} ({opt.legs[0].fromStop.stop_name} →{' '}
                        {opt.transferStop.stop_name}) + {opt.legs[1].routeNumber} (
                        {opt.transferStop.stop_name} → {opt.legs[1].toStop.stop_name})
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {(mode === 'bike' || mode === 'car' || mode === 'walking') && (
                <div className="rounded-2xl bg-ivory p-5">
                  <div className="mb-3">
                    <VerificationBadge status="Estimated" />
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase text-charcoal-muted">
                        Estimated Road Distance
                      </p>
                      <p className="text-2xl font-extrabold text-forest">
                        {reach[mode]?.estimatedDistanceKm} km
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase text-charcoal-muted">
                        Estimated Travel Time
                      </p>
                      <p className="text-2xl font-extrabold text-coral-dark">
                        {reach[mode]?.estimatedDuration}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-charcoal-muted">
                    {reach[mode]?.note}
                  </p>
                  <a
                    href={reach[mode]?.directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-bold text-ivory transition hover:bg-forest-dark"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Open {mode.charAt(0).toUpperCase() + mode.slice(1)} Directions on OpenStreetMap
                  </a>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="lg:col-span-5">
          <CityMap
            center={[Number(item.lat), Number(item.lng)]}
            zoom={13}
            stops={data.nearbyBusStops || []}
            accommodations={data.nearbyAccommodations || []}
            places={[
              {
                id: `target-${item.id}`,
                name: item.name,
                category: isDestination ? 'Tourist Destination' : item.kind,
                address: item.locality || item.address,
                lat: item.lat,
                lng: item.lng,
              },
            ]}
            heightClass="h-[360px]"
          />
        </div>
      </div>

      {/* Nearby Stays & Food */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-forest">
            <BedDouble className="h-5 w-5 text-coral-dark" />
            Nearby Stays ({data.nearbyAccommodations?.length || 0})
          </h2>
          {data.nearbyAccommodations?.length === 0 ? (
            <p className="mt-3 text-sm text-charcoal-muted">
              No verified stays listed within this radius.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.nearbyAccommodations.map((a) => (
                <div key={a.id} className="rounded-2xl bg-ivory p-3.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <p className="font-bold text-forest">{a.name}</p>
                    <span className="font-semibold text-coral-dark">
                      {a.distance_label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-charcoal-muted">{a.price_label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-forest">
            <Utensils className="h-5 w-5 text-coral-dark" />
            Nearby Food & Cafes ({data.nearbyFood?.length || 0})
          </h2>
          {data.nearbyFood?.length === 0 ? (
            <p className="mt-3 text-sm text-charcoal-muted">
              No food places listed within this radius.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.nearbyFood.map((f) => (
                <div key={f.id} className="rounded-2xl bg-ivory p-3.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <p className="font-bold text-forest">{f.name}</p>
                    <span className="font-semibold text-coral-dark">
                      {f.distance_label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-charcoal-muted">
                    {f.primary_category} · {f.address}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <AdventureMapModal
        open={mapModalOpen}
        onClose={() => setMapModalOpen(false)}
        origin={location}
        destination={item}
        reach={reach}
        activeMode={mode}
        onSelectMode={setMode}
      />
    </PageTransition>
    </div>
  );
}
