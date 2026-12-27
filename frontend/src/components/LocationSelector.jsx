import { useEffect, useState } from 'react';
import { Crosshair, MapPin, Loader2 } from 'lucide-react';
import { apiFetch } from '../api/client';

/**
 * Allows selecting either browser GPS (Current Location) or a Manual Location
 * from verified Tumakuru stops/localities.
 */
export default function LocationSelector({ cityId = 1, value, onChange }) {
  const [stops, setStops] = useState([]);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch(`/bus-routes/stops?cityId=${cityId}`)
      .then((res) => {
        if (!active) return;
        const list = res.stops || [];
        setStops(list);
        if (!value && list.length > 0) {
          const preferred =
            list.find((s) => s.name.includes('SSIT')) || list[0];
          onChange({
            mode: 'manual',
            label: preferred.name,
            lat: Number(preferred.lat),
            lng: Number(preferred.lng),
            stopId: preferred.id,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [cityId]);

  const handleUseCurrentLocation = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onChange({
          mode: 'gps',
          label: 'Your Current Location (GPS)',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          stopId: null,
        });
      },
      (err) => {
        setLocating(false);
        setGeoError(
          err.code === 1
            ? 'Location permission denied. Please choose a manual location.'
            : 'Unable to determine current location. Please select manually.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleManualSelect = (e) => {
    setGeoError('');
    const stop = stops.find((s) => String(s.id) === e.target.value);
    if (stop) {
      onChange({
        mode: 'manual',
        label: stop.name,
        lat: Number(stop.lat),
        lng: Number(stop.lng),
        stopId: stop.id,
      });
    }
  };

  return (
    <div className="rounded-3xl border border-forest/15 bg-white p-4 shadow-card">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-forest">
          <MapPin className="h-4 w-4 text-coral-dark" />
          <span>Reference Location:</span>
          <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] normal-case text-forest">
            {value?.label || 'Selecting...'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locating}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
              value?.mode === 'gps'
                ? 'bg-forest text-ivory'
                : 'border border-forest/20 bg-ivory text-forest hover:bg-mint'
            }`}
          >
            {locating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Crosshair className="h-3.5 w-3.5" />
            )}
            Use Current Location
          </button>

          <select
            aria-label="Select manual location"
            value={value?.mode === 'manual' && value?.stopId ? String(value.stopId) : ''}
            onChange={handleManualSelect}
            className="rounded-full border border-forest/20 bg-ivory px-3.5 py-2 text-xs font-semibold text-forest focus:outline-none"
          >
            <option value="" disabled>
              Choose Tumakuru locality...
            </option>
            {stops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.area})
              </option>
            ))}
          </select>
        </div>
      </div>

      {geoError && (
        <p className="mt-2 text-xs font-medium text-red-600">{geoError}</p>
      )}
    </div>
  );
}
