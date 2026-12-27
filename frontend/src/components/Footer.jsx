import { Link } from 'react-router-dom';
import { Compass, MapPin, Shield, Play } from 'lucide-react';

export default function Footer({ onReplayIntro }) {
  return (
    <footer className="border-t border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ivory/10">
                <Compass className="h-5 w-5 text-coral" />
              </span>
              <div>
                <p className="text-lg font-extrabold tracking-tight">SahaYatri</p>
                <p className="text-xs text-mint/80">Your Journey, Your Way.</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-mint/85">
              Helping travellers explore unfamiliar cities with confidence—combining
              verified stays, local bus route planning, tourist attractions, and
              nearby food places on one calm, modern platform.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-ivory/10 px-3 py-1.5 text-xs text-mint">
                <MapPin className="h-3.5 w-3.5 text-coral" />
                Tumakuru, Karnataka · Expandable Architecture
              </span>
              {onReplayIntro && (
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ivory/10 px-3 py-1.5 text-xs font-semibold text-ivory transition hover:bg-ivory/20"
                >
                  <Play className="h-3 w-3 text-coral" />
                  Replay Intro
                </button>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-coral">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-mint/85">
              <li>
                <Link to="/destinations" className="hover:text-white">
                  Tourist Attractions
                </Link>
              </li>
              <li>
                <Link to="/accommodations" className="hover:text-white">
                  Accommodation Finder
                </Link>
              </li>
              <li>
                <Link to="/routes" className="hover:text-white">
                  Bus Route Planner
                </Link>
              </li>
              <li>
                <Link to="/food" className="hover:text-white">
                  Nearby Food Places
                </Link>
              </li>
              <li>
                <Link to="/shopping" className="hover:text-white">
                  Shopping & Cinemas
                </Link>
              </li>
              <li>
                <Link to="/nearby" className="hover:text-white">
                  Nearby Essentials
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-white">
                  Interactive City Map
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-coral">
              Verification & Credits
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-mint/80">
              Records are labeled as <strong className="text-white">Verified</strong>,{' '}
              <strong className="text-white">Needs Verification</strong>,{' '}
              <strong className="text-white">Estimated</strong>, or{' '}
              <strong className="text-white">Sample</strong>. No official KSRTC
              endorsement or live GPS bus feed is claimed.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-mint/70">
              <Shield className="h-4 w-4 text-coral" />
              <span>Maps via OpenStreetMap & Leaflet</span>
            </div>
            <p className="mt-4 text-sm font-bold text-coral">
              Created by Amrutha K S
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ivory/10 pt-6 text-xs text-mint/75 sm:flex-row">
          <p>
            © {new Date().getFullYear()} SahaYatri – Your Journey, Your Way.
            Created by Amrutha K S.
          </p>
          <p>Tumakuru Edition</p>
        </div>
      </div>
    </footer>
  );
}
