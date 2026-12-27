import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  BedDouble,
  Bus,
  MapPin,
  Utensils,
  ShoppingBag,
  Compass,
  Users,
  Trash2,
  Plus,
  AlertCircle,
  CheckCircle2,
  Power,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCity } from '../context/CityContext';
import VerificationBadge from '../components/VerificationBadge';
import BackButton from '../components/BackButton';
import { PageTransition, SAHAYATRI_EASE } from '../components/motion/MotionPrimitives';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { selectedCity } = useCity();

  const [tab, setTab] = useState('accommodations');
  const [accommodations, setAccommodations] = useState([]);
  const [stops, setStops] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [foodPlaces, setFoodPlaces] = useState([]);
  const [shoppingPlaces, setShoppingPlaces] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [stayForm, setStayForm] = useState({
    name: '',
    type: 'lodge',
    budgetTier: 'budget',
    priceEstimate: '',
    contactNumber: '',
    roomTypesText: 'Double Room, Non-AC Room',
    address: '',
    lat: 13.3379,
    lng: 77.1173,
    verificationStatus: 'Needs Verification',
  });

  const [stopForm, setStopForm] = useState({
    name: '',
    area: '',
    lat: 13.3379,
    lng: 77.1173,
    isHub: false,
    verificationStatus: 'Verified',
  });

  const [routeForm, setRouteForm] = useState({
    routeNumber: '',
    routeName: '',
    routeSource: 'KSRTC Tumakuru',
    verificationStatus: 'Needs Verification',
    stopIds: [],
  });

  const [foodForm, setFoodForm] = useState({
    name: '',
    primaryCategory: 'Vegetarian',
    address: '',
    contactNumber: '',
    openingHours: '',
    lat: 13.3206,
    lng: 77.0927,
    verificationStatus: 'Needs Verification',
  });

  const loadAll = async () => {
    setError('');
    const cityId = selectedCity?.id || 1;
    try {
      const [accRes, stopsRes, routesRes, foodRes, shopRes, destRes, usersRes] = await Promise.all([
        apiFetch(`/accommodations?cityId=${cityId}&includeInactive=true`),
        apiFetch(`/bus-routes/stops?cityId=${cityId}&includeInactive=true`),
        apiFetch(`/bus-routes?cityId=${cityId}&includeInactive=true`),
        apiFetch(`/food-places?cityId=${cityId}&includeInactive=true`),
        apiFetch(`/shopping?cityId=${cityId}&includeInactive=true`),
        apiFetch(`/destinations?cityId=${cityId}&includeInactive=true`),
        apiFetch('/admin/users'),
      ]);
      setAccommodations(accRes.accommodations || []);
      setStops(stopsRes.stops || []);
      setRoutes(routesRes.routes || []);
      setFoodPlaces(foodRes.places || []);
      setShoppingPlaces(shopRes.places || []);
      setDestinations(destRes.destinations || []);
      setUsers(usersRes.users || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin data.');
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    }
  }, [user, selectedCity]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-forest/15 bg-white p-10 shadow-card">
          <ShieldCheck className="mx-auto h-10 w-10 text-coral-dark" />
          <h1 className="mt-4 text-2xl font-extrabold text-forest">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-charcoal-muted">
            Sign in with an administrator account to manage accommodations, bus
            routes, stops, food businesses, and users.
          </p>
        </div>
      </div>
    );
  }

  const handleAddStay = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      const roomTypes = stayForm.roomTypesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await apiFetch('/admin/accommodations', {
        method: 'POST',
        body: JSON.stringify({
          cityId: selectedCity?.id || 1,
          name: stayForm.name,
          type: stayForm.type,
          budgetTier: stayForm.budgetTier,
          priceEstimate: stayForm.priceEstimate ? Number(stayForm.priceEstimate) : null,
          contactNumber: stayForm.contactNumber || null,
          roomTypes,
          address: stayForm.address,
          lat: stayForm.lat,
          lng: stayForm.lng,
          verificationStatus: stayForm.verificationStatus,
        }),
      });
      setStayForm({
        name: '',
        type: 'lodge',
        budgetTier: 'budget',
        priceEstimate: '',
        contactNumber: '',
        roomTypesText: 'Double Room, Non-AC Room',
        address: '',
        lat: 13.3379,
        lng: 77.1173,
        verificationStatus: 'Needs Verification',
      });
      setStatusMsg('Accommodation added.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddStop = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await apiFetch('/admin/stops', {
        method: 'POST',
        body: JSON.stringify({ ...stopForm, cityId: selectedCity?.id || 1 }),
      });
      setStopForm({
        name: '',
        area: '',
        lat: 13.3379,
        lng: 77.1173,
        isHub: false,
        verificationStatus: 'Verified',
      });
      setStatusMsg('Bus stop added.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddRoute = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    if (routeForm.stopIds.length < 2) {
      setError('Select at least 2 ordered stops for the route.');
      return;
    }
    try {
      await apiFetch('/admin/routes', {
        method: 'POST',
        body: JSON.stringify({
          cityId: selectedCity?.id || 1,
          routeNumber: routeForm.routeNumber,
          routeName: routeForm.routeName,
          routeSource: routeForm.routeSource,
          verificationStatus: routeForm.verificationStatus,
          stops: routeForm.stopIds.map((stopId) => ({
            stopId,
            approxMinutes: null,
          })),
        }),
      });
      setRouteForm({
        routeNumber: '',
        routeName: '',
        routeSource: 'KSRTC Tumakuru',
        verificationStatus: 'Needs Verification',
        stopIds: [],
      });
      setStatusMsg('Bus route created.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddFood = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await apiFetch('/admin/food-places', {
        method: 'POST',
        body: JSON.stringify({
          ...foodForm,
          cityId: selectedCity?.id || 1,
          categories: [foodForm.primaryCategory],
        }),
      });
      setFoodForm({
        name: '',
        primaryCategory: 'Vegetarian',
        address: '',
        contactNumber: '',
        openingHours: '',
        lat: 13.3206,
        lng: 77.0927,
        verificationStatus: 'Needs Verification',
      });
      setStatusMsg('Food business added.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleStopInRoute = (id) => {
    setRouteForm((prev) => {
      const exists = prev.stopIds.includes(id);
      return {
        ...prev,
        stopIds: exists
          ? prev.stopIds.filter((s) => s !== id)
          : [...prev.stopIds, id],
      };
    });
  };

  const handlePatch = async (endpoint, payload, msg) => {
    setError('');
    setStatusMsg('');
    try {
      await apiFetch(`/admin/${endpoint}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      if (msg) setStatusMsg(msg);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (endpoint) => {
    setError('');
    try {
      await apiFetch(`/admin/${endpoint}`, { method: 'DELETE' });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const tabs = [
    { id: 'accommodations', label: 'Accommodations', icon: BedDouble },
    { id: 'stops', label: 'Bus Stops', icon: MapPin },
    { id: 'routes', label: 'Bus Routes', icon: Bus },
    { id: 'food', label: 'Food Businesses', icon: Utensils },
    { id: 'shopping', label: 'Shopping & Theatres', icon: ShoppingBag },
    { id: 'destinations', label: 'Destinations', icon: Compass },
    { id: 'users', label: 'Users', icon: Users },
  ];

  const renderStatusActions = (endpoint, item) => (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() =>
          handlePatch(
            endpoint,
            {
              verificationStatus:
                item.verification_status === 'Verified'
                  ? 'Needs Verification'
                  : 'Verified',
            },
            'Verification status updated.'
          )
        }
        title="Toggle Verified status"
        className="inline-flex items-center gap-1 rounded-full border border-forest/20 px-2.5 py-1 text-[11px] font-bold text-forest hover:bg-mint/60"
      >
        <CheckCircle2 className="h-3 w-3" />
        {item.verification_status === 'Verified' ? 'Unverify' : 'Verify'}
      </button>
      <button
        type="button"
        onClick={() =>
          handlePatch(
            endpoint,
            { isActive: !item.is_active },
            item.is_active ? 'Record deactivated.' : 'Record activated.'
          )
        }
        title="Toggle Active status"
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
          item.is_active
            ? 'bg-mint text-forest'
            : 'bg-ivory-dark text-charcoal-muted'
        }`}
      >
        <Power className="h-3 w-3" />
        {item.is_active ? 'Active' : 'Inactive'}
      </button>
      <button
        type="button"
        onClick={() => handleDelete(endpoint)}
        className="rounded-full p-1.5 text-red-600 hover:bg-red-50"
        aria-label="Delete record"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <div className="min-h-[80vh] bg-gradient-to-br from-slate-100 via-sky-50 to-indigo-100">
    <PageTransition variant="workspace" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton fallbackTo="/" />
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-xs font-bold text-ivory">
          <ShieldCheck className="h-3.5 w-3.5 text-coral" />
          Admin Control Panel
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-forest">
          Manage {selectedCity?.name || 'Tumakuru'} Verified Data
        </h1>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                active
                  ? 'text-ivory'
                  : 'border border-forest/15 bg-white text-charcoal hover:bg-mint/60'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="admin-active-tab"
                  transition={{ duration: 0.25, ease: SAHAYATRI_EASE }}
                  className="absolute inset-0 rounded-full bg-forest"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {t.label}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="mt-5 rounded-2xl border border-forest/20 bg-mint px-4 py-3 text-sm font-semibold text-forest">
          {statusMsg}
        </div>
      )}

      {/* Accommodations Tab */}
      {tab === 'accommodations' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddStay}
            className="space-y-3 rounded-3xl border border-forest/10 bg-white p-5 shadow-card lg:col-span-4"
          >
            <h2 className="text-lg font-bold text-forest">Add Accommodation</h2>
            <input
              required
              placeholder="Property Name"
              value={stayForm.name}
              onChange={(e) => setStayForm({ ...stayForm, name: e.target.value })}
              className="w-full rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={stayForm.type}
                onChange={(e) => setStayForm({ ...stayForm, type: e.target.value })}
                className="rounded-xl bg-ivory px-3 py-2.5 text-sm"
              >
                <option value="lodge">Lodge</option>
                <option value="hotel">Hotel</option>
                <option value="dormitory">Dormitory</option>
                <option value="guesthouse">Guest House</option>
                <option value="homestay">Homestay</option>
                <option value="hostel">Hostel</option>
              </select>
              <select
                value={stayForm.verificationStatus}
                onChange={(e) =>
                  setStayForm({ ...stayForm, verificationStatus: e.target.value })
                }
                className="rounded-xl bg-ivory px-3 py-2.5 text-sm"
              >
                <option value="Verified">Verified</option>
                <option value="Needs Verification">Needs Verification</option>
                <option value="Sample">Sample</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Price (optional)"
                value={stayForm.priceEstimate}
                onChange={(e) =>
                  setStayForm({ ...stayForm, priceEstimate: e.target.value })
                }
                className="rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
              />
              <input
                placeholder="Contact Phone"
                value={stayForm.contactNumber}
                onChange={(e) =>
                  setStayForm({ ...stayForm, contactNumber: e.target.value })
                }
                className="rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
              />
            </div>
            <input
              placeholder="Room types (comma separated)"
              value={stayForm.roomTypesText}
              onChange={(e) =>
                setStayForm({ ...stayForm, roomTypesText: e.target.value })
              }
              className="w-full rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
            />
            <input
              required
              placeholder="Complete Address"
              value={stayForm.address}
              onChange={(e) =>
                setStayForm({ ...stayForm, address: e.target.value })
              }
              className="w-full rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="any"
                required
                value={stayForm.lat}
                onChange={(e) => setStayForm({ ...stayForm, lat: e.target.value })}
                className="rounded-xl bg-ivory px-3 py-2.5 text-sm"
              />
              <input
                type="number"
                step="any"
                required
                value={stayForm.lng}
                onChange={(e) => setStayForm({ ...stayForm, lng: e.target.value })}
                className="rounded-xl bg-ivory px-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest py-2.5 text-sm font-bold text-ivory"
            >
              <Plus className="h-4 w-4" />
              Add Accommodation
            </button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {accommodations.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-card"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-forest">{a.name}</p>
                    <VerificationBadge status={a.verification_status} />
                  </div>
                  <p className="text-xs text-charcoal-muted">
                    {a.type} · {a.price_label} · {a.contact_number || 'No phone'}
                  </p>
                </div>
                {renderStatusActions(`accommodations/${a.id}`, a)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stops Tab */}
      {tab === 'stops' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddStop}
            className="space-y-3 rounded-3xl border border-forest/10 bg-white p-5 shadow-card lg:col-span-4"
          >
            <h2 className="text-lg font-bold text-forest">Add Bus Stop</h2>
            <input
              required
              placeholder="Stop Name"
              value={stopForm.name}
              onChange={(e) => setStopForm({ ...stopForm, name: e.target.value })}
              className="w-full rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
            />
            <input
              required
              placeholder="Area / Corridor"
              value={stopForm.area}
              onChange={(e) => setStopForm({ ...stopForm, area: e.target.value })}
              className="w-full rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="any"
                required
                value={stopForm.lat}
                onChange={(e) => setStopForm({ ...stopForm, lat: e.target.value })}
                className="rounded-xl bg-ivory px-3 py-2.5 text-sm"
              />
              <input
                type="number"
                step="any"
                required
                value={stopForm.lng}
                onChange={(e) => setStopForm({ ...stopForm, lng: e.target.value })}
                className="rounded-xl bg-ivory px-3 py-2.5 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-forest">
              <input
                type="checkbox"
                checked={stopForm.isHub}
                onChange={(e) =>
                  setStopForm({ ...stopForm, isHub: e.target.checked })
                }
              />
              Major Transit Hub
            </label>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest py-2.5 text-sm font-bold text-ivory"
            >
              <Plus className="h-4 w-4" />
              Add Stop
            </button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {stops.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-card"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-forest">{s.name}</p>
                    <VerificationBadge status={s.verification_status} />
                  </div>
                  <p className="text-xs text-charcoal-muted">
                    {s.area} {s.is_hub ? '· Hub' : ''}
                  </p>
                </div>
                {renderStatusActions(`stops/${s.id}`, s)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Routes Tab */}
      {tab === 'routes' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddRoute}
            className="space-y-3 rounded-3xl border border-forest/10 bg-white p-5 shadow-card lg:col-span-5"
          >
            <h2 className="text-lg font-bold text-forest">Create Bus Route</h2>
            <input
              required
              placeholder="Route Number (e.g. 204)"
              value={routeForm.routeNumber}
              onChange={(e) =>
                setRouteForm({ ...routeForm, routeNumber: e.target.value })
              }
              className="w-full rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
            />
            <input
              required
              placeholder="Route Name"
              value={routeForm.routeName}
              onChange={(e) =>
                setRouteForm({ ...routeForm, routeName: e.target.value })
              }
              className="w-full rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Source Reference"
              value={routeForm.routeSource}
              onChange={(e) =>
                setRouteForm({ ...routeForm, routeSource: e.target.value })
              }
              className="w-full rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
            />
            <div>
              <p className="mb-2 text-xs font-bold text-charcoal-muted">
                Click stops in order ({routeForm.stopIds.length} selected):
              </p>
              <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto rounded-xl bg-ivory p-2.5">
                {stops.map((s) => {
                  const idx = routeForm.stopIds.indexOf(s.id);
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => toggleStopInRoute(s.id)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        idx !== -1
                          ? 'bg-forest text-ivory'
                          : 'bg-white text-charcoal'
                      }`}
                    >
                      {idx !== -1 ? `${idx + 1}. ` : ''}
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest py-2.5 text-sm font-bold text-ivory"
            >
              <Plus className="h-4 w-4" />
              Save Route
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {routes.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-card"
              >
                <div className="max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-forest">
                      {r.route_number} — {r.route_name}
                    </p>
                    <VerificationBadge status={r.verification_status} />
                  </div>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    {(r.stops || []).map((st) => st.stop_name).join(' → ')}
                  </p>
                </div>
                {renderStatusActions(`routes/${r.id}`, r)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Food Businesses Tab */}
      {tab === 'food' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddFood}
            className="space-y-3 rounded-3xl border border-forest/10 bg-white p-5 shadow-card lg:col-span-4"
          >
            <h2 className="text-lg font-bold text-forest">Add Food Business</h2>
            <input
              required
              placeholder="Business Name"
              value={foodForm.name}
              onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })}
              className="w-full rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={foodForm.primaryCategory}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, primaryCategory: e.target.value })
                }
                className="rounded-xl bg-ivory px-3 py-2.5 text-sm"
              >
                <option value="Snacks">Snacks</option>
                <option value="Chats">Chats</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Both Veg and Non-Veg">Both Veg and Non-Veg</option>
              </select>
              <select
                value={foodForm.verificationStatus}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, verificationStatus: e.target.value })
                }
                className="rounded-xl bg-ivory px-3 py-2.5 text-sm"
              >
                <option value="Verified">Verified</option>
                <option value="Needs Verification">Needs Verification</option>
                <option value="Sample">Sample</option>
              </select>
            </div>
            <input
              required
              placeholder="Address"
              value={foodForm.address}
              onChange={(e) =>
                setFoodForm({ ...foodForm, address: e.target.value })
              }
              className="w-full rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Phone (optional)"
                value={foodForm.contactNumber}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, contactNumber: e.target.value })
                }
                className="rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
              />
              <input
                placeholder="Opening Hours"
                value={foodForm.openingHours}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, openingHours: e.target.value })
                }
                className="rounded-xl bg-ivory px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="any"
                required
                value={foodForm.lat}
                onChange={(e) => setFoodForm({ ...foodForm, lat: e.target.value })}
                className="rounded-xl bg-ivory px-3 py-2.5 text-sm"
              />
              <input
                type="number"
                step="any"
                required
                value={foodForm.lng}
                onChange={(e) => setFoodForm({ ...foodForm, lng: e.target.value })}
                className="rounded-xl bg-ivory px-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest py-2.5 text-sm font-bold text-ivory"
            >
              <Plus className="h-4 w-4" />
              Add Food Business
            </button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {foodPlaces.map((f) => (
              <div
                key={f.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-card"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-forest">{f.name}</p>
                    <VerificationBadge status={f.verification_status} />
                  </div>
                  <p className="text-xs text-charcoal-muted">
                    {f.primary_category} · {f.contact_number || 'No phone'} ·{' '}
                    {f.opening_hours || 'Hours unverified'}
                  </p>
                </div>
                {renderStatusActions(`food-places/${f.id}`, f)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shopping Tab */}
      {tab === 'shopping' && (
        <div className="mt-6 space-y-3">
          {shoppingPlaces.map((sh) => (
            <div
              key={sh.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-card"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-forest">{sh.name}</p>
                  <VerificationBadge status={sh.verification_status} />
                </div>
                <p className="text-xs text-charcoal-muted">
                  {sh.category} · {sh.address}
                </p>
              </div>
              {renderStatusActions(`shopping/${sh.id}`, sh)}
            </div>
          ))}
        </div>
      )}

      {/* Destinations Tab */}
      {tab === 'destinations' && (
        <div className="mt-6 space-y-3">
          {destinations.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-card"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-forest">{d.name}</p>
                  <VerificationBadge status={d.verification_status} />
                </div>
                <p className="text-xs text-charcoal-muted">
                  {d.locality} · {d.scope}
                </p>
              </div>
              {renderStatusActions(`destinations/${d.id}`, d)}
            </div>
          ))}
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="mt-6 space-y-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-card"
            >
              <div>
                <p className="font-bold text-forest">{u.name}</p>
                <p className="text-xs text-charcoal-muted">{u.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold uppercase text-forest">
                  {u.role}
                </span>
                {u.id !== user.id && (
                  <button
                    onClick={() =>
                      handlePatch(
                        `users/${u.id}/role`,
                        { role: u.role === 'admin' ? 'user' : 'admin' },
                        'User role updated.'
                      )
                    }
                    className="rounded-full border border-forest/20 px-3 py-1 text-xs font-bold text-forest hover:bg-mint/60"
                  >
                    Make {u.role === 'admin' ? 'User' : 'Admin'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageTransition>
    </div>
  );
}
