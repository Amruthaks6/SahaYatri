import { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';

function createPinIcon(color, label) {
  return L.divIcon({
    className: 'custom-sahayatri-pin',
    html: `<div style="
      background:${color};
      color:#fff;
      width:30px;
      height:30px;
      border-radius:9999px;
      display:flex;
      align-items:center;
      justify-content:center;
      font-weight:700;
      font-size:12px;
      border:2.5px solid #F8F5ED;
      box-shadow:0 4px 12px rgba(0,0,0,0.22);
    ">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14],
  });
}

const ICONS = {
  stay: createPinIcon('#174C43', 'S'),
  stop: createPinIcon('#ED956F', 'B'),
  hub: createPinIcon('#DF7A4F', 'H'),
  place: createPinIcon('#263631', 'P'),
};

function Recenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom(), { animate: true });
    }
  }, [center, map]);
  return null;
}

export default function CityMap({
  center = [13.3379, 77.1173],
  zoom = 13,
  accommodations = [],
  stops = [],
  places = [],
  polylines = [],
  heightClass = 'h-[480px]',
}) {
  return (
    <div
      className={`overflow-hidden rounded-3xl border border-forest/15 bg-white shadow-card ${heightClass}`}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="h-full w-full z-10"
      >
        <Recenter center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {polylines.map((line, idx) => (
          <Polyline
            key={`${idx}-${line.positions?.length || 0}`}
            positions={line.positions}
            pathOptions={{
              color: line.color || '#174C43',
              weight: 4,
              opacity: 0.88,
              dashArray: line.dashed ? '8 8' : undefined,
              className: line.dashed ? undefined : 'sahayatri-route-line',
            }}
          />
        ))}

        {accommodations.map((item) => (
          <Marker
            key={`acc-${item.id}`}
            position={[Number(item.lat), Number(item.lng)]}
            icon={ICONS.stay}
          >
            <Popup>
              <div className="min-w-[180px]">
                <span className="inline-block rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold uppercase text-forest">
                  {item.type} · Sample
                </span>
                <p className="mt-1 text-sm font-bold text-forest">{item.name}</p>
                <p className="text-xs text-charcoal-muted">{item.price_label}</p>
                <p className="mt-1 text-xs text-charcoal">{item.address}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {stops.map((stop) => (
          <Marker
            key={`stop-${stop.id || stop.stop_id}`}
            position={[Number(stop.lat), Number(stop.lng)]}
            icon={stop.is_hub ? ICONS.hub : ICONS.stop}
          >
            <Popup>
              <div className="min-w-[160px]">
                <span className="inline-block rounded-full bg-coral/25 px-2 py-0.5 text-[10px] font-bold uppercase text-forest">
                  {stop.is_hub ? 'Transit Hub' : 'Bus Stop'}
                </span>
                <p className="mt-1 text-sm font-bold text-forest">
                  {stop.name || stop.stop_name}
                </p>
                {stop.area && (
                  <p className="text-xs text-charcoal-muted">{stop.area}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {places.map((place) => (
          <Marker
            key={`place-${place.id}`}
            position={[Number(place.lat), Number(place.lng)]}
            icon={ICONS.place}
          >
            <Popup>
              <div className="min-w-[170px]">
                <span className="inline-block rounded-full bg-ivory-dark px-2 py-0.5 text-[10px] font-bold uppercase text-charcoal">
                  {(place.category || 'place').replace('_', ' ')} · Sample
                </span>
                <p className="mt-1 text-sm font-bold text-forest">{place.name}</p>
                <p className="mt-0.5 text-xs text-charcoal-muted">
                  {place.address}
                </p>
                {place.note && (
                  <p className="mt-1 text-xs text-charcoal">{place.note}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
