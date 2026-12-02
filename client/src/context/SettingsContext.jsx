import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';

const defaultSettings = {
  site_name: 'Chandra Furniture',
  tagline: 'Artisan Solid Teak & Contemporary Luxury Furniture',
  whatsapp_number: '+94771234567',
  whatsapp_greeting: 'Hello Chandra Furniture! I am browsing your showroom collection and would like more details about',
  phone_number: '+94 11 234 5678',
  phone_secondary: '+94 77 123 4567',
  email: 'hello@chandrafurniture.com',
  address: 'No. 142, Galle Road, Colombo 03, Western Province, Sri Lanka',
  opening_hours: 'Monday - Saturday: 9:00 AM - 7:30 PM | Sunday: 10:00 AM - 5:00 PM',
  parking_info: 'Complimentary valet and dedicated basement customer parking on premises',
  map_embed_url: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.798511757646!2d79.85141977587637!3d6.914644393084865!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae2596b6b7a5e8f%3A0x6b09a47c7c309855!2sColombo%2003%2C%20Sri%20Lanka!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk',
  map_lat_lng: '6.9022, 79.8540',
  currency_symbol: '$',
  warranty_years: '10',
};

const SettingsContext = createContext({
  settings: defaultSettings,
  loading: true,
  refreshSettings: async () => {},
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
