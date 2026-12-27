import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ArrowLeft,
  Compass,
  Bus,
  Bike,
  Car,
  Footprints,
  Navigation,
  MapPin,
} from 'lucide-react';
import CityMap from './CityMap';
import VerificationBadge from './VerificationBadge';
import { SAHAYATRI_EASE } from './motion/MotionPrimitives';
import {
  playMapOpenChime,
  playBusHorn,
  playBikeSound,
  playCarHorn,
} from '../utils/soundEffects';

const MODES = [
  { id: 'bus', label: 'Bus', icon: Bus },
  { id: 'bike', label: 'Bike', icon: Bike },
  { id: 'car', label: 'Car', icon: Car },
  { id: 'walking', label: 'Walk', icon: Footprints },
];

export default function AdventureMapModal({
  open,
  onClose,
  origin,
  destination,
  reach,
  activeMode,
  onSelectMode,
}) {
  const pushedHistoryRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    playMapOpenChime();

    // Push a lightweight history entry so browser Back closes Directions without leaving the destination
    if (!window.history.state?.journeyMap) {
      window.history.pushState({ ...window.history.state, journeyMap: true }, '');
      pushedHistoryRef.current = true;
    }

    const handlePopState = () => {
      pushedHistoryRef.current = false;
      onCloseRef.current();
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [open]);

  const handleBackClick = () => {
    if (pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      window.history.back();
    } else {
      onCloseRef.current();
    }
  };

  if (!origin || !destination) return null;

  const polylineCoords = [
    [Number(origin.lat), Number(origin.lng)],
    [Number(destination.lat), Number(destination.lng)],
  ];

  const centerLat = (Number(origin.lat) + Number(destination.lat)) / 2;
  const centerLng = (Number(origin.lng) + Number(destination.lng)) / 2;

  const ActiveIcon =
    MODES.find((m) => m.id === activeMode)?.icon || Compass;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 p-4 backdrop-blur-sm"
        >
          {/* Unfolding Adventure Map Card */}
          <motion.div
            initial={{ clipPath: 'inset(48% 0% 48% 0%)', opacity: 0.6, scale: 0.96 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1 }}
            exit={{ clipPath: 'inset(48% 0% 48% 0%)', opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.5, ease: SAHAYATRI_EASE }}
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border-2 border-coral/50 bg-ivory shadow-soft"
          >
            {/* Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-forest px-5 py-4 text-ivory sm:px-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleBackClick}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-ivory px-3.5 py-1.5 text-xs font-bold text-forest shadow-sm transition hover:bg-mint active:scale-95"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <motion.span
                  initial={{ rotate: -35, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ duration: 0.45, ease: SAHAYATRI_EASE }}
                  className="hidden h-10 w-10 items-center justify-center rounded-2xl bg-ivory/15 sm:flex"
                >
                  <Compass className="h-5 w-5 text-coral" />
                </motion.span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-mint">
                    SahaYatri Directions
                  </p>
                  <h2 className="text-sm font-extrabold sm:text-lg">
                    {origin.label} → {destination.name}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleBackClick}
                aria-label="Close journey map"
                className="rounded-full bg-ivory/10 p-2 text-ivory transition hover:bg-ivory/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Interactive Map with Animated Route Line */}
            <div className="p-4 sm:p-5">
              <CityMap
                center={[centerLat, centerLng]}
                zoom={12}
                stops={[
                  {
                    id: 'origin-pin',
                    name: `Start: ${origin.label}`,
                    area: 'Starting Point',
                    lat: origin.lat,
                    lng: origin.lng,
                    is_hub: true,
                  },
                ]}
                places={[
                  {
                    id: 'dest-pin',
                    name: `Destination: ${destination.name}`,
                    category: destination.scope || 'Destination',
                    address: destination.locality || destination.address || '',
                    lat: destination.lat,
                    lng: destination.lng,
                  },
                ]}
                polylines={[
                  {
                    positions: polylineCoords,
                    color: '#174C43',
                  },
                ]}
                heightClass="h-[300px] sm:h-[340px]"
              />

              {/* Mode Switcher & Stats */}
              <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-forest/10 bg-white p-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap gap-2">
                  {MODES.map((m) => {
                    const Icon = m.icon;
                    const active = activeMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          onSelectMode(m.id);
                          if (m.id === 'bus') playBusHorn();
                          if (m.id === 'bike') playBikeSound();
                          if (m.id === 'car') playCarHorn();
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                          active
                            ? 'bg-forest text-ivory shadow-sm'
                            : 'bg-ivory text-charcoal hover:bg-mint/60'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-light px-3 py-1.5 font-bold text-forest">
                    <ActiveIcon className="h-3.5 w-3.5 text-coral-dark" />
                    {activeMode === 'bus'
                      ? `${reach?.straightDistanceLabel || 'N/A'} straight-line`
                      : `${reach?.[activeMode]?.estimatedDistanceKm ?? '—'} km · ${
                          reach?.[activeMode]?.estimatedDuration ?? '—'
                        }`}
                  </span>
                  <VerificationBadge
                    status={activeMode === 'bus' ? 'Needs Verification' : 'Estimated'}
                  />
                  {activeMode !== 'bus' && reach?.[activeMode]?.directionsUrl && (
                    <a
                      href={reach[activeMode].directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-coral px-3.5 py-1.5 font-bold text-charcoal hover:bg-coral-dark hover:text-white"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      Turn-by-Turn
                    </a>
                  )}
                </div>
              </div>

              <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-charcoal-muted">
                <MapPin className="h-3.5 w-3.5 text-coral-dark" />
                {activeMode === 'bus'
                  ? reach?.bus?.note
                  : reach?.[activeMode]?.note}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
