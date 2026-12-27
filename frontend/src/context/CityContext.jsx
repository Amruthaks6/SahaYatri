import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

const CityContext = createContext(null);

const FALLBACK_CITY = {
  id: 1,
  name: 'Tumakuru',
  state: 'Karnataka',
  slug: 'tumakuru',
  center_lat: 13.3379,
  center_lng: 77.1173,
  description:
    'Known as the Smart City & Educational Hub of Karnataka, framed by Siddaganga Betta and historic temples.',
};

export function CityProvider({ children }) {
  const [cities, setCities] = useState([FALLBACK_CITY]);
  const [selectedCity, setSelectedCity] = useState(FALLBACK_CITY);
  const [loadingCities, setLoadingCities] = useState(true);

  useEffect(() => {
    apiFetch('/cities')
      .then((res) => {
        if (res.cities && res.cities.length > 0) {
          setCities(res.cities);
          setSelectedCity(res.cities[0]);
        }
      })
      .catch(() => {
        // Keep fallback city when backend is offline during initial preview
      })
      .finally(() => setLoadingCities(false));
  }, []);

  return (
    <CityContext.Provider
      value={{ cities, selectedCity, setSelectedCity, loadingCities }}
    >
      {children}
    </CityContext.Provider>
  );
}

export function useCity() {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error('useCity must be used inside CityProvider');
  return ctx;
}
