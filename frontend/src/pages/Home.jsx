import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  BedDouble,
  Bus,
  Utensils,
  HeartPulse,
  Compass,
  ArrowRight,
  Sparkles,
  TrainFront,
  Building2,
} from 'lucide-react';
import { useCity } from '../context/CityContext';
import SampleDataBanner from '../components/SampleDataBanner';
import SmartSearchBar from '../components/SmartSearchBar';
import {
  PageTransition,
  ScrollReveal,
  StaggerGrid,
  StaggerCard,
} from '../components/motion/MotionPrimitives';

const quickCategories = [
  {
    title: 'Find Stays',
    desc: 'Filter budget lodges, hotels, homestays & dormitories near transit.',
    icon: BedDouble,
    to: '/accommodations',
    accent: 'bg-cyan-100 text-teal-800',
    border: 'hover:border-teal-400/60',
  },
  {
    title: 'Bus Route Finder',
    desc: 'Search direct & one-transfer city bus routes with ordered stops.',
    icon: Bus,
    to: '/routes',
    accent: 'bg-sky-100 text-sky-800',
    border: 'hover:border-sky-400/60',
  },
  {
    title: 'Nearby Food Places',
    desc: 'Find cafes, juice centres, chats, veg & non-veg spots nearby.',
    icon: Utensils,
    to: '/food',
    accent: 'bg-orange-100 text-orange-700',
    border: 'hover:border-orange-400/60',
  },
  {
    title: 'Shopping & Cinemas',
    desc: 'Discover malls, theatres, textiles & local attractions.',
    icon: Compass,
    to: '/shopping',
    accent: 'bg-purple-100 text-purple-800',
    border: 'hover:border-purple-400/60',
  },
];

const tumakuruHighlights = [
  {
    name: 'Mandaragiri Hills (Basadi Betta)',
    slug: 'mandaragiri-hills',
    tag: 'Jain Heritage & Hill',
    image: '/images/attractions/mandaragiri-hills.jpg',
    desc: 'Scenic hillock famed for its 81-ft Pinchi-shaped Jain shrine and hilltop basadis overlooking Maidala Lake.',
  },
  {
    name: 'Shivagange (Shivaganga Hills)',
    slug: 'shivagange',
    tag: 'Trek & Dakshina Kashi',
    image: '/images/attractions/shivagange.jpg',
    desc: 'Sacred 1,368-metre rocky peak shaped like a Shivalinga with cave temples and panoramic valley views.',
  },
  {
    name: 'Namada Chilume',
    slug: 'namada-chilume',
    tag: 'Natural Spring & Forest',
    image: '/images/attractions/namada-chilume.jpg',
    desc: 'Perennial natural rock spring and deer park nestled in the lush Devarayanadurga forest.',
  },
];

export default function Home() {
  const { cities, selectedCity, setSelectedCity } = useCity();
  const [searchQuery, setSearchQuery] = useState('');
  const [intent, setIntent] = useState('accommodations');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const matchedCity = cities.find((c) =>
      c.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );
    if (matchedCity) {
      setSelectedCity(matchedCity);
    }
    const targetPath =
      intent === 'routes'
        ? '/routes'
        : intent === 'food'
          ? '/food'
          : intent === 'nearby'
            ? '/nearby'
            : '/accommodations';
    const q = searchQuery.trim()
      ? `?q=${encodeURIComponent(searchQuery.trim())}`
      : '';
    navigate(`${targetPath}${q}`);
  };

  return (
    <PageTransition variant="home" className="bg-gradient-to-b from-sky-50 via-indigo-50/40 to-amber-50/60">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-900 to-sky-900 text-white">
        <div className="absolute inset-0 opacity-25">
          <img
            src="/images/attractions/devarayanadurga.jpg"
            alt="Devarayanadurga hills near Tumakuru"
            className="h-full w-full object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-coral/20 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-sky-100 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-coral" />
                Now Live in {selectedCity?.name || 'Tumakuru'},{' '}
                {selectedCity?.state || 'Karnataka'}
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Arrive in a new city.{' '}
                <span className="bg-gradient-to-r from-coral to-amber-300 bg-clip-text text-transparent">
                  Navigate like a local.
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-sky-100/90 sm:text-lg">
                SahaYatri brings together verified stays, local bus routes,
                hidden hills & temples, cafes, and shopping on one vibrant
                travel companion.
              </p>

              {/* Smart Search Bar with live suggestions */}
              <SmartSearchBar />

              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-sky-100/85">
                <span className="inline-flex items-center gap-1.5">
                  <TrainFront className="h-4 w-4 text-coral" />
                  Tumakuru Railway Station & KSRTC Hub
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-coral" />
                  SIT, SSIT, S.S. Puram & Shettihalli Main Circle
                </span>
              </div>
            </div>

            {/* Hero Right Feature Card */}
            <div className="hidden lg:col-span-5 lg:block">
              <div className="relative rounded-3xl border border-white/20 bg-white/10 p-4 shadow-soft backdrop-blur-md">
                <img
                  src="/images/attractions/mandaragiri-hills.jpg"
                  alt="Mandaragiri Hills Tumakuru"
                  className="h-72 w-full rounded-2xl object-cover"
                />
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-white/95 p-3 text-slate-900">
                    <p className="text-lg font-extrabold text-teal-800">19+</p>
                    <p className="text-[11px] font-medium text-slate-500">
                      Attractions
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/95 p-3 text-slate-900">
                    <p className="text-lg font-extrabold text-orange-600">28+</p>
                    <p className="text-[11px] font-medium text-slate-500">
                      Food & Cafes
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/95 p-3 text-slate-900">
                    <p className="text-lg font-extrabold text-indigo-700">4 Modes</p>
                    <p className="text-[11px] font-medium text-slate-500">
                      How to Reach
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Data Notice */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <SampleDataBanner />
      </section>

      {/* Quick Action Cards */}
      <ScrollReveal>
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-coral-dark">
                One Unified Platform
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-forest sm:text-3xl">
                Everything you need on arrival
              </h2>
            </div>
            <Link
              to="/map"
              className="group inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:text-coral-dark"
            >
              Open interactive map
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <StaggerGrid className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {quickCategories.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerCard key={item.title}>
                  <Link
                    to={item.to}
                    className={`group block h-full rounded-3xl border border-slate-200/80 bg-white/95 p-6 shadow-card backdrop-blur-sm transition-all duration-200 hover:shadow-soft ${item.border || ''}`}
                  >
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${item.accent}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-forest group-hover:text-forest-light">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
                      {item.desc}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-coral-dark">
                      Explore now{' '}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </StaggerCard>
              );
            })}
          </StaggerGrid>
        </section>
      </ScrollReveal>

      {/* Tumakuru Highlights */}
      <ScrollReveal delay={0.05}>
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-950 p-6 text-white shadow-soft sm:p-10">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-coral">
                  Spotlight Destinations
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                  Discover Tumakuru, Karnataka
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-sky-100/85">
                  Explore hills, ancient Jain & Hoysala heritage, and forest
                  springs around Tumakuru.
                </p>
              </div>
              <Link
                to="/destinations"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-coral-dark hover:text-white active:scale-95"
              >
                All 19 Attractions
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {tumakuruHighlights.map((spot) => (
                <Link
                  key={spot.name}
                  to={`/destination/${spot.slug}`}
                  className="group block overflow-hidden rounded-3xl border border-white/10 bg-white/10 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-white/15"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={spot.image}
                      alt={spot.name}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-bold text-coral backdrop-blur-sm">
                      {spot.tag}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-white">{spot.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-sky-100/80">
                      {spot.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>
    </PageTransition>
  );
}
