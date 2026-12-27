import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  MapPin,
  ArrowRight,
  Compass,
  BedDouble,
  Utensils,
  ShoppingBag,
  Bus,
  Loader2,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useCity } from '../context/CityContext';
import { SAHAYATRI_EASE } from './motion/MotionPrimitives';

const KIND_META = {
  destination: { label: 'Attraction', icon: Compass, badge: 'bg-mint text-forest' },
  stop: { label: 'Locality / Stop', icon: Bus, badge: 'bg-coral/25 text-forest' },
  accommodation: { label: 'Stay', icon: BedDouble, badge: 'bg-ivory-dark text-forest' },
  food: { label: 'Food & Cafe', icon: Utensils, badge: 'bg-mint-light text-forest' },
  shopping: { label: 'Shopping / Cinema', icon: ShoppingBag, badge: 'bg-coral/20 text-forest' },
  essential: { label: 'Essential', icon: MapPin, badge: 'bg-ivory-dark text-charcoal' },
  external: { label: 'Map Search', icon: MapPin, badge: 'bg-ivory-dark text-charcoal-muted' },
};

export default function SmartSearchBar() {
  const { selectedCity } = useCity();
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchedEmpty, setSearchedEmpty] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (!term) {
      setResults([]);
      setSearchedEmpty(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiFetch(
          `/search?cityId=${selectedCity?.id || 1}&q=${encodeURIComponent(term)}`
        );
        const list = res.results || [];
        setResults(list);
        setSearchedEmpty(list.length === 0);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query, selectedCity]);

  const handleSelect = (item) => {
    setOpen(false);
    navigate(item.url);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (results.length > 0) {
      handleSelect(results[0]);
      return;
    }
    if (query.trim()) {
      navigate(`/destinations?q=${encodeURIComponent(query.trim())}`);
      setOpen(false);
    } else {
      navigate('/destinations');
    }
  };

  return (
    <div ref={containerRef} className="relative mt-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-ivory p-2.5 shadow-soft sm:p-3"
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex flex-1 items-center gap-2.5 rounded-2xl bg-white px-4 py-3">
            <MapPin className="h-5 w-5 shrink-0 text-coral-dark" />
            <input
              type="text"
              value={query}
              onFocus={() => {
                if (query.trim()) setOpen(true);
              }}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Mandaragiri, Shivagange, Shettihalli Main Circle, SIT Back Gate, S.S. Puram, lodges..."
              aria-label="Search destinations, localities, stays or food"
              className="w-full bg-transparent text-sm font-medium text-charcoal placeholder:text-charcoal-muted/75 focus:outline-none"
            />
            {loading && <Loader2 className="h-4 w-4 animate-spin text-forest" />}
          </div>

          <button
            type="submit"
            className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-coral px-6 py-3 text-sm font-bold text-charcoal transition hover:bg-coral-dark hover:text-white active:scale-95"
          >
            <Search className="h-4 w-4" />
            Explore
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </form>

      <AnimatePresence>
        {open && (results.length > 0 || searchedEmpty) && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: SAHAYATRI_EASE }}
            className="absolute left-0 right-0 z-30 mt-2 max-h-80 overflow-y-auto rounded-3xl border border-forest/15 bg-white p-2 shadow-soft"
          >
            {searchedEmpty ? (
              <div className="px-4 py-5 text-center text-sm text-charcoal-muted">
                <p className="font-bold text-forest">
                  No matching location found for "{query}"
                </p>
                <p className="mt-1 text-xs">
                  Try searching Mandaragiri Hills, Shivagange, Namada Chilume,
                  SIT Back Gate, S.S. Puram, or KSRTC Bus Stand.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-forest/5">
                {results.map((item) => {
                  const meta = KIND_META[item.kind] || KIND_META.destination;
                  const Icon = meta.icon;
                  return (
                    <button
                      key={`${item.kind}-${item.id}`}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition hover:bg-mint-light/70"
                    >
                      <div className="flex items-center gap-3">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="h-10 w-10 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ivory text-forest">
                            <Icon className="h-4 w-4" />
                          </span>
                        )}
                        <div>
                          <p className="text-sm font-bold text-forest">
                            {item.name}
                          </p>
                          <p className="text-xs text-charcoal-muted">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
