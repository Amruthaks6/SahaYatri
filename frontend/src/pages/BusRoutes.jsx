import { useEffect, useState } from 'react';
import {
  Bus,
  ArrowRightLeft,
  Clock,
  Bookmark,
  Check,
  AlertCircle,
  Loader2,
  MapPin,
  Route as RouteIcon,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useCity } from '../context/CityContext';
import { useAuth } from '../context/AuthContext';
import VerificationBadge from '../components/VerificationBadge';
import CityMap from '../components/CityMap';
import { motion } from 'framer-motion';
import BackButton from '../components/BackButton';
import { PageTransition, GentleAlert, SAHAYATRI_EASE } from '../components/motion/MotionPrimitives';
import { playBusHorn } from '../utils/soundEffects';

export default function BusRoutes({ onRequireAuth }) {
  const { selectedCity } = useCity();
  const { user } = useAuth();

  const [stops, setStops] = useState([]);
  const [allRoutes, setAllRoutes] = useState([]);
  const [fromStopId, setFromStopId] = useState('');
  const [toStopId, setToStopId] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [savedKeys, setSavedKeys] = useState(new Set());

  useEffect(() => {
    let active = true;
    setLoading(true);
    const cityId = selectedCity?.id || 1;
    Promise.all([
      apiFetch(`/bus-routes/stops?cityId=${cityId}`),
      apiFetch(`/bus-routes?cityId=${cityId}`),
    ])
      .then(([stopsRes, routesRes]) => {
        if (!active) return;
        const loadedStops = stopsRes.stops || [];
        setStops(loadedStops);
        setAllRoutes(routesRes.routes || []);
        const ssit = loadedStops.find((s) => s.name.includes('SSIT'));
        const busStand = loadedStops.find((s) => s.name.includes('KSRTC'));
        if (ssit && busStand) {
          setFromStopId(String(ssit.id));
          setToStopId(String(busStand.id));
        } else if (loadedStops.length >= 2) {
          setFromStopId(String(loadedStops[0].id));
          setToStopId(String(loadedStops[loadedStops.length - 1].id));
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load bus stops.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCity]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    if (!fromStopId || !toStopId) {
      setError('Please select both origin and destination stops.');
      return;
    }
    if (fromStopId === toStopId) {
      setError('Origin and destination stops must be different.');
      return;
    }
    setSearching(true);
    playBusHorn();
    try {
      const res = await apiFetch(
        `/bus-routes/search?cityId=${selectedCity?.id || 1}&fromStopId=${fromStopId}&toStopId=${toStopId}`
      );
      setSearchResult(res);
    } catch (err) {
      setError(err.message || 'Route search failed.');
    } finally {
      setSearching(false);
    }
  };

  const swapStops = () => {
    setFromStopId(toStopId);
    setToStopId(fromStopId);
  };

  const saveRoute = async (key, title, metadata) => {
    if (!user) {
      onRequireAuth('login');
      return;
    }
    try {
      await apiFetch('/trips', {
        method: 'POST',
        body: JSON.stringify({
          cityId: selectedCity?.id || 1,
          title,
          itemType: 'bus_route',
          metadata,
        }),
      });
      setSavedKeys((prev) => new Set([...prev, key]));
    } catch (err) {
      setError(err.message || 'Failed to save route.');
    }
  };

  const mapPolylines = [];
  const mapStopsById = new Map();
  if (searchResult) {
    if (searchResult.direct?.length > 0) {
      const seg = searchResult.direct[0].segmentStops || [];
      mapPolylines.push({
        positions: seg.map((s) => [Number(s.lat), Number(s.lng)]),
        color: '#174C43',
      });
      seg.forEach((s) => mapStopsById.set(s.stop_id, s));
    } else if (searchResult.oneTransfer?.length > 0) {
      const legs = searchResult.oneTransfer[0].legs || [];
      legs.forEach((leg, idx) => {
        const seg = leg.segmentStops || [];
        mapPolylines.push({
          positions: seg.map((s) => [Number(s.lat), Number(s.lng)]),
          color: idx === 0 ? '#174C43' : '#DF7A4F',
          dashed: idx === 1,
        });
        seg.forEach((s) => mapStopsById.set(s.stop_id, s));
      });
    }
  }
  const mapStops = Array.from(mapStopsById.values());

  return (
    <div className="min-h-[80vh] bg-gradient-to-b from-sky-100 via-slate-100 to-cyan-100">
    <PageTransition variant="transit" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton fallbackTo="/" />
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-sky-900 p-6 text-white shadow-soft sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-sky-200">
          <Bus className="h-3.5 w-3.5 text-coral" />
          Tumakuru City Bus Planner
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
          {selectedCity?.name || 'Tumakuru'} Bus Routes
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-mint/90">
          Search direct and one-transfer journeys across Tumakuru stops. Live
          bus GPS tracking and real-time arrivals are not claimed; verify
          current departure timings at KSRTC Tumakuru.
        </p>
      </div>

      {/* Route Search Form */}
      <form
        onSubmit={handleSearch}
        className="mt-7 rounded-3xl border border-forest/10 bg-white p-5 shadow-card"
      >
        <div className="grid items-end gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-muted">
              Boarding Stop (From)
            </label>
            <select
              value={fromStopId}
              onChange={(e) => setFromStopId(e.target.value)}
              disabled={loading}
              className="w-full rounded-2xl bg-ivory px-4 py-3 text-sm font-semibold text-forest focus:outline-none"
            >
              {stops.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.area})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-center md:col-span-1">
            <button
              type="button"
              onClick={swapStops}
              aria-label="Swap stops"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-mint text-forest transition hover:bg-forest hover:text-ivory"
            >
              <ArrowRightLeft className="h-4 w-4" />
            </button>
          </div>

          <div className="md:col-span-4">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-muted">
              Destination Stop (To)
            </label>
            <select
              value={toStopId}
              onChange={(e) => setToStopId(e.target.value)}
              disabled={loading}
              className="w-full rounded-2xl bg-ivory px-4 py-3 text-sm font-semibold text-forest focus:outline-none"
            >
              {stops.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.area})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={searching || loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3 text-sm font-bold text-ivory shadow-soft transition hover:bg-forest-dark disabled:opacity-60"
            >
              {searching && <Loader2 className="h-4 w-4 animate-spin" />}
              Find Route
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Search Results */}
      {searchResult && (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {searchResult.availabilityStatus !== 'routes_found' && (
              <div className="rounded-3xl border border-coral/40 bg-white p-6 shadow-card">
                <p className="text-base font-extrabold text-forest">
                  {searchResult.availabilityStatus === 'no_bus_service'
                    ? 'No bus service available'
                    : 'No verified route found'}
                </p>
                <p className="mt-1 text-sm text-charcoal-muted">
                  {searchResult.statusMessage}
                </p>
              </div>
            )}

            {/* Direct Routes */}
            <div>
              <h2 className="text-lg font-extrabold text-forest">
                Direct Routes ({searchResult.direct.length})
              </h2>
              {searchResult.direct.length === 0 ? (
                <p className="mt-2 rounded-2xl bg-white p-4 text-sm text-charcoal-muted">
                  No direct route found between these stops.
                </p>
              ) : (
                <div className="mt-3 space-y-4">
                  {searchResult.direct.map((r) => {
                    const key = `direct-${r.routeId}-${r.fromStop.stop_id}-${r.toStop.stop_id}`;
                    const isSaved = savedKeys.has(key);
                    return (
                      <div
                        key={key}
                        className="rounded-3xl border border-forest/15 bg-white p-5 shadow-card"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5">
                            <span className="rounded-xl bg-forest px-3 py-1 text-sm font-extrabold text-ivory">
                              {r.routeNumber}
                            </span>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-bold text-forest">
                                  Route: {r.routeName}
                                </h3>
                                <VerificationBadge status={r.verificationStatus} />
                              </div>
                              <p className="mt-0.5 text-xs text-charcoal-muted">
                                {r.routeSource || r.frequencyNote}
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() =>
                              saveRoute(
                                key,
                                `Bus ${r.routeNumber}: ${r.fromStop.stop_name} → ${r.toStop.stop_name}`,
                                {
                                  type: 'direct',
                                  routeNumber: r.routeNumber,
                                  stopsCount: r.stopsCount,
                                }
                              )
                            }
                            disabled={isSaved}
                            className="inline-flex items-center gap-1 rounded-full bg-mint px-3.5 py-1.5 text-xs font-bold text-forest hover:bg-forest hover:text-ivory"
                          >
                            {isSaved ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Bookmark className="h-3.5 w-3.5" />
                            )}
                            {isSaved ? 'Saved' : 'Save'}
                          </button>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-charcoal">
                          <span className="inline-flex items-center gap-1 text-forest">
                            <MapPin className="h-3.5 w-3.5 text-coral-dark" />
                            Total stops: {r.stopsCount}
                          </span>
                          {r.estimatedDistanceKm !== null && (
                            <span className="inline-flex items-center gap-1">
                              <RouteIcon className="h-3.5 w-3.5 text-forest" />
                              ~{r.estimatedDistanceKm} km
                              <VerificationBadge status="Estimated" />
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-charcoal-muted">
                            <Clock className="h-3.5 w-3.5" />
                            {r.approxMinutes !== null
                              ? `~${r.approxMinutes} mins`
                              : 'Duration not verified'}
                          </span>
                        </div>

                        {/* Ordered Stop Timeline */}
                        <ol className="mt-4 space-y-2 border-l-2 border-mint pl-4">
                          {r.segmentStops.map((st, idx) => {
                            const isBoard = idx === 0;
                            const isDrop = idx === r.segmentStops.length - 1;
                            return (
                              <motion.li
                                key={`${st.stop_id}-${idx}`}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                  duration: 0.24,
                                  delay: idx * 0.04,
                                  ease: SAHAYATRI_EASE,
                                }}
                                className="flex flex-wrap items-center gap-2 text-xs"
                              >
                                <span className="font-bold text-forest">
                                  Stop {idx + 1} – {st.stop_name}
                                </span>
                                {isBoard && (
                                  <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-forest">
                                    Boarding
                                  </span>
                                )}
                                {isDrop && (
                                  <span className="rounded-full bg-coral/30 px-2 py-0.5 text-[10px] font-bold text-charcoal">
                                    Destination
                                  </span>
                                )}
                              </motion.li>
                            );
                          })}
                        </ol>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* One-Transfer Routes */}
            <div>
              <h2 className="text-lg font-extrabold text-forest">
                One-Transfer Alternatives ({searchResult.oneTransfer.length})
              </h2>
              {searchResult.oneTransfer.length === 0 ? (
                <p className="mt-2 rounded-2xl bg-white p-4 text-sm text-charcoal-muted">
                  No one-transfer connections found for this pair.
                </p>
              ) : (
                <div className="mt-3 space-y-4">
                  {searchResult.oneTransfer.map((opt, idx) => {
                    const key = `transfer-${idx}-${opt.transferStop.stop_id}`;
                    const isSaved = savedKeys.has(key);
                    return (
                      <div
                        key={key}
                        className="rounded-3xl border border-coral/40 bg-white p-5 shadow-card"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="rounded-full bg-coral/25 px-3 py-1 text-xs font-bold text-forest">
                              Transfer at {opt.transferStop.stop_name}
                            </span>
                            <p className="mt-1.5 text-xs text-charcoal-muted">
                              Total stops: {opt.totalStopsCount}
                              {opt.estimatedDistanceKm !== null
                                ? ` · ~${opt.estimatedDistanceKm} km`
                                : ''}
                            </p>
                          </div>
                          <button
                            onClick={() =>
                              saveRoute(
                                key,
                                `${opt.legs[0].routeNumber} → ${opt.legs[1].routeNumber} via ${opt.transferStop.stop_name}`,
                                {
                                  type: 'one-transfer',
                                  transferAt: opt.transferStop.stop_name,
                                }
                              )
                            }
                            disabled={isSaved}
                            className="inline-flex items-center gap-1 rounded-full bg-mint px-3.5 py-1.5 text-xs font-bold text-forest"
                          >
                            {isSaved ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Bookmark className="h-3.5 w-3.5" />
                            )}
                            {isSaved ? 'Saved' : 'Save'}
                          </button>
                        </div>

                        <div className="mt-4 space-y-3">
                          {opt.legs.map((leg, legIdx) => (
                            <div
                              key={legIdx}
                              className="rounded-2xl bg-ivory p-3.5 text-xs"
                            >
                              <div className="flex flex-wrap items-center gap-2 font-bold text-forest">
                                <span className="rounded-lg bg-forest px-2 py-0.5 text-ivory">
                                  Leg {legIdx + 1}: {leg.routeNumber}
                                </span>
                                <span>
                                  {leg.fromStop.stop_name} → {leg.toStop.stop_name}
                                </span>
                                <VerificationBadge status={leg.verificationStatus} />
                              </div>
                              <p className="mt-1.5 text-charcoal-muted">
                                Stops: {leg.segmentStops.map((s) => s.stop_name).join(' → ')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h2 className="mb-3 text-lg font-extrabold text-forest">
              Route Map Preview
            </h2>
            <CityMap
              center={[
                Number(selectedCity?.center_lat || 13.3379),
                Number(selectedCity?.center_lng || 77.1173),
              ]}
              stops={mapStops.length > 0 ? mapStops : stops}
              polylines={mapPolylines}
              heightClass="h-[460px]"
            />
          </div>
        </div>
      )}

      {/* All Routes Directory */}
      <section className="mt-14">
        <h2 className="text-xl font-extrabold text-forest">
          Published Tumakuru City Routes ({allRoutes.length})
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {allRoutes.map((route) => (
            <div
              key={route.id}
              className="rounded-3xl border border-forest/10 bg-white p-5 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="rounded-xl bg-forest px-3 py-1 text-sm font-extrabold text-ivory">
                    {route.route_number}
                  </span>
                  <div>
                    <h3 className="font-bold text-forest">{route.route_name}</h3>
                    <p className="text-xs text-charcoal-muted">
                      {route.route_source || route.frequency_note}
                    </p>
                  </div>
                </div>
                <VerificationBadge status={route.verification_status} />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(route.stops || []).map((st, idx) => (
                  <span
                    key={`${route.id}-${st.stop_id}-${idx}`}
                    className="rounded-full bg-mint-light px-2.5 py-1 text-[11px] font-medium text-forest"
                  >
                    {idx + 1}. {st.stop_name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </PageTransition>
    </div>
  );
}
