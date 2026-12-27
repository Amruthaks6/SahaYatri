import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import ProtectedRoute from './components/ProtectedRoute';
import StartupIntro from './components/StartupIntro';
import Home from './pages/Home';
import Accommodations from './pages/Accommodations';
import BusRoutes from './pages/BusRoutes';
import FoodPlaces from './pages/FoodPlaces';
import Shopping from './pages/Shopping';
import Destinations from './pages/Destinations';
import DestinationDetail from './pages/DestinationDetail';
import NearbyPlaces from './pages/NearbyPlaces';
import MapExplorer from './pages/MapExplorer';
import SavedTrips from './pages/SavedTrips';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Register from './pages/Register';

export default function App() {
  const [authModal, setAuthModal] = useState(null); // 'login' | 'register' | null
  const [showIntro, setShowIntro] = useState(() => {
    return sessionStorage.getItem('sahayatri_intro_seen') !== 'true';
  });

  return (
    <MotionConfig reducedMotion="user">
      <StartupIntro show={showIntro} onComplete={() => setShowIntro(false)} />
      <div className="flex min-h-screen flex-col bg-ivory text-charcoal">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/accommodations"
              element={<Accommodations onRequireAuth={(m) => setAuthModal(m)} />}
            />
            <Route
              path="/routes"
              element={<BusRoutes onRequireAuth={(m) => setAuthModal(m)} />}
            />
            <Route
              path="/food"
              element={<FoodPlaces onRequireAuth={(m) => setAuthModal(m)} />}
            />
            <Route
              path="/shopping"
              element={<Shopping onRequireAuth={(m) => setAuthModal(m)} />}
            />
            <Route path="/destinations" element={<Destinations />} />
            <Route
              path="/destination/:slug"
              element={<DestinationDetail onRequireAuth={(m) => setAuthModal(m)} />}
            />
            <Route
              path="/place/osm/view"
              element={<DestinationDetail onRequireAuth={(m) => setAuthModal(m)} />}
            />
            <Route
              path="/place/:type/:id"
              element={<DestinationDetail onRequireAuth={(m) => setAuthModal(m)} />}
            />
            <Route
              path="/nearby"
              element={<NearbyPlaces onRequireAuth={(m) => setAuthModal(m)} />}
            />
            <Route path="/map" element={<MapExplorer />} />
            <Route
              path="/trips"
              element={
                <ProtectedRoute>
                  <SavedTrips onRequireAuth={(m) => setAuthModal(m)} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
        <Footer onReplayIntro={() => setShowIntro(true)} />
        {authModal && (
          <AuthModal
            mode={authModal}
            onClose={() => setAuthModal(null)}
            onSwitchMode={(mode) => setAuthModal(mode)}
          />
        )}
      </div>
    </MotionConfig>
  );
}
