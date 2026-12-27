import { useEffect, useState } from 'react';
import { Map as MapIcon, BedDouble, Bus, MapPin, AlertCircle } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useCity } from '../context/CityContext';
import CityMap from '../components/CityMap';
import SampleDataBanner from '../components/SampleDataBanner';
import BackButton from '../components/BackButton';
import { PageTransition } from '../components/motion/MotionPrimitives';

export default function MapExplorer() {
  const { selectedCity } = useCity();
  const [accommodations, setAccommodations] = useState([]);
  const [stops, setStops] = useState([]);
  const [places, setPlaces] = useState([]);
  const [showStays, setShowStays] = useState(true);
  const [showStops, setShowStops] = useState(true);
  const [showPlaces, setShowPlaces] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const cityId = selectedCity?.id || 1;
    Promise.all([
      apiFetch(`/accommodations?cityId=${cityId}`),
      apiFetch(`/bus-routes/stops?cityId=${cityId}`),
      apiFetch(`/nearby-places?cityId=${cityId}`),
    ])
      .then(([accRes, stopsRes, placesRes]) => {
        if (!active) return;
        setAccommodations(accRes.accommodations || []);
        setStops(stopsRes.stops || []);
        setPlaces(placesRes.places || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load map data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCity]);

  return (
    <div className="min-h-[80vh] bg-gradient-to-br from-slate-900 via-teal-950 to-sky-950 text-white">
    <PageTransition variant="map" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton fallbackTo="/" />
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">
            <MapIcon className="h-3.5 w-3.5" />
            Interactive OpenStreetMap
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
            {selectedCity?.name || 'Tumakuru'} Explorer Map
          </h1>
          <p className="mt-1.5 text-sm text-sky-200/85">
            Toggle layers to inspect stays, bus stops, and essential landmarks.
          </p>
        </div>
        <SampleDataBanner compact />
      </div>

      {/* Layer Toggles */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          onClick={() => setShowStays(!showStays)}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            showStays
              ? 'bg-forest text-ivory'
              : 'border border-forest/20 bg-white text-charcoal'
          }`}
        >
          <BedDouble className="h-3.5 w-3.5" />
          Stays ({accommodations.length})
        </button>

        <button
          onClick={() => setShowStops(!showStops)}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            showStops
              ? 'bg-coral text-charcoal'
              : 'border border-forest/20 bg-white text-charcoal'
          }`}
        >
          <Bus className="h-3.5 w-3.5" />
          Bus Stops ({stops.length})
        </button>

        <button
          onClick={() => setShowPlaces(!showPlaces)}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            showPlaces
              ? 'bg-charcoal text-ivory'
              : 'border border-forest/20 bg-white text-charcoal'
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          Nearby Places ({places.length})
        </button>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="mt-6">
        {loading ? (
          <div className="h-[540px] animate-pulse rounded-3xl bg-mint-light" />
        ) : (
          <CityMap
            center={[
              Number(selectedCity?.center_lat || 13.3379),
              Number(selectedCity?.center_lng || 77.1173),
            ]}
            accommodations={showStays ? accommodations : []}
            stops={showStops ? stops : []}
            places={showPlaces ? places : []}
            heightClass="h-[540px]"
          />
        )}
      </div>
    </PageTransition>
    </div>
  );
}
