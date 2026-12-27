import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Menu,
  X,
  MapPin,
  BedDouble,
  Bus,
  Utensils,
  ShoppingBag,
  Map as MapIcon,
  Bookmark,
  ShieldCheck,
  LogOut,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCity } from '../context/CityContext';
import { SAHAYATRI_EASE } from './motion/MotionPrimitives';
import { isSoundEnabled, setSoundEnabled } from '../utils/soundEffects';

const navItems = [
  { to: '/destinations', label: 'Attractions', icon: Compass },
  { to: '/accommodations', label: 'Stays', icon: BedDouble },
  { to: '/routes', label: 'Bus Routes', icon: Bus },
  { to: '/food', label: 'Food Places', icon: Utensils },
  { to: '/shopping', label: 'Shopping', icon: ShoppingBag },
  { to: '/nearby', label: 'Essentials', icon: MapPin },
  { to: '/map', label: 'Live Map', icon: MapIcon },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const { user, logout } = useAuth();
  const { cities, selectedCity, setSelectedCity } = useCity();
  const navigate = useNavigate();

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const renderDesktopLink = (to, label, Icon) => (
    <NavLink
      key={to}
      to={to}
      className={({ isActive }) =>
        `relative inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-200 xl:gap-1.5 xl:px-3.5 xl:py-2 xl:text-sm ${
          isActive ? 'text-white' : 'text-slate-700 hover:text-teal-800'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="navbar-active-pill"
              transition={{ duration: 0.28, ease: SAHAYATRI_EASE }}
              className="absolute inset-0 rounded-full bg-gradient-to-r from-teal-700 to-sky-700 shadow-sm"
            />
          )}
          <span className="relative z-10 inline-flex items-center gap-1.5">
            <Icon className="h-4 w-4" />
            {label}
          </span>
        </>
      )}
    </NavLink>
  );

  const mobileLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-forest text-ivory shadow-sm'
        : 'text-charcoal hover:bg-mint/70 hover:text-forest'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-4">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 via-teal-800 to-sky-700 text-white shadow-soft transition-transform duration-300 group-hover:scale-105">
              <Compass className="h-5 w-5 text-coral transition-transform duration-300 group-hover:rotate-12" />
            </span>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-slate-900">
                SahaYatri
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Your Journey, Your Way.
              </span>
            </div>
          </Link>

          {/* City selector pill */}
          <div className="hidden items-center gap-1.5 rounded-full border border-forest/15 bg-white px-2.5 py-1 text-xs font-semibold text-forest shadow-sm transition hover:border-forest/30 xl:flex">
            <MapPin className="h-3.5 w-3.5 text-coral-dark" />
            <select
              aria-label="Select city"
              value={selectedCity?.id || ''}
              onChange={(e) => {
                const found = cities.find((c) => c.id === Number(e.target.value));
                if (found) setSelectedCity(found);
              }}
              className="bg-transparent pr-1 text-xs font-semibold text-forest focus:outline-none"
            >
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}, {city.state}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => renderDesktopLink(item.to, item.label, item.icon))}
          {user && renderDesktopLink('/trips', 'Saved Trips', Bookmark)}
          {user?.role === 'admin' && renderDesktopLink('/admin', 'Admin', ShieldCheck)}
        </nav>

        {/* Auth & Sound controls */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={toggleSound}
            title={soundOn ? 'Mute travel sound effects' : 'Enable travel sound effects'}
            aria-label={soundOn ? 'Mute sound' : 'Enable sound'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-forest/15 bg-white text-forest transition hover:bg-mint/60 active:scale-95"
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-charcoal-muted" />}
          </button>
          {user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full bg-mint px-3.5 py-1.5 text-xs font-semibold text-forest">
                <User className="h-3.5 w-3.5" />
                <span>{user.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 px-3.5 py-1.5 text-xs font-semibold text-charcoal transition hover:border-coral hover:bg-coral/15 hover:text-forest active:scale-95"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-forest transition hover:bg-mint/70 active:scale-95"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-coral px-5 py-2 text-sm font-bold text-charcoal shadow-sm transition hover:bg-coral-dark hover:text-white active:scale-95"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex items-center justify-center rounded-xl p-2 text-forest transition hover:bg-mint active:scale-95 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: SAHAYATRI_EASE }}
            className="overflow-hidden border-t border-forest/10 bg-ivory lg:hidden"
          >
            <div className="px-4 pb-5 pt-3">
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-forest/15 bg-white px-3 py-2">
                <MapPin className="h-4 w-4 text-coral-dark" />
                <select
                  aria-label="Select city mobile"
                  value={selectedCity?.id || ''}
                  onChange={(e) => {
                    const found = cities.find((c) => c.id === Number(e.target.value));
                    if (found) setSelectedCity(found);
                  }}
                  className="w-full bg-transparent text-sm font-semibold text-forest focus:outline-none"
                >
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}, {city.state}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={mobileLinkClass}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  );
                })}
                {user && (
                  <NavLink
                    to="/trips"
                    onClick={() => setMobileOpen(false)}
                    className={mobileLinkClass}
                  >
                    <Bookmark className="h-4 w-4" />
                    Saved Trips
                  </NavLink>
                )}
                {user?.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className={mobileLinkClass}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Dashboard
                  </NavLink>
                )}
              </div>

              <div className="mt-4 flex gap-2 border-t border-forest/10 pt-4">
                {user ? (
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-forest/20 py-2.5 text-sm font-semibold text-forest active:scale-95"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout ({user.name})
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="w-1/2 rounded-full border border-forest/20 py-2.5 text-center text-sm font-semibold text-forest"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="w-1/2 rounded-full bg-coral py-2.5 text-center text-sm font-bold text-charcoal"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
