import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';

const defaultSettings = {
  site_name: 'Chandra Furniture',
  tagline: 'Artisan Solid Teak & Contemporary Luxury Furniture',
  whatsapp_number: '+94766851230',
  whatsapp_greeting: 'Hello Chandra Furniture! I am browsing your showroom collection and would like more details about',
  phone_number: '+94 71 518 1850',
  phone_secondary: '+94 76 685 1230',
  email: 'chandrafurniture55@gmail.com',
  address: 'No. 89, Deniyaya Road, Akuressa, Southern Province, Sri Lanka',
  opening_hours: 'Monday - Saturday: 8:00 AM - 6:00 PM | Sunday: 9:00 AM - 5:00 PM',
  parking_info: 'Complimentary valet and dedicated basement customer parking on premises',
  map_embed_url: 'https://maps.app.goo.gl/Nc1bnU5f8CUpaDb89',
  map_lat_lng: '6.101895, 80.476392',
  currency_symbol: 'Rs.',
  warranty_years: '10',
};

const SettingsContext = createContext({
  settings: defaultSettings,
  loading: true,
  refreshSettings: async () => { },
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await apiRequest('/settings');
      if (res.success && res.data) {
        setSettings((prev) => ({ ...prev, ...res.data }));
      }
    } catch (err) {
      console.warn('Using default settings fallback:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
