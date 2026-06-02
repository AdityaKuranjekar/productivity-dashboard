import React, { createContext, useContext, useEffect, useState } from 'react';

export interface DailyEntry {
  date: string; // YYYY-MM-DD
  pmHours: number;
  leetcodeHours: number;
  leetcodeQuestions: number;
  projectHours: number;
  marketingHours: number;
}

export interface Settings {
  dailyTargetHours: number;
}

interface DataContextType {
  entries: DailyEntry[];
  settings: Settings;
  addOrUpdateEntry: (entry: DailyEntry) => void;
  updateSettings: (settings: Settings) => void;
  getEntryForDate: (date: string) => DailyEntry | undefined;
}

const defaultSettings: Settings = {
  dailyTargetHours: 6,
};

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEY_ENTRIES = 'aditya_os_entries';
const STORAGE_KEY_SETTINGS = 'aditya_os_settings';

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<DailyEntry[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_ENTRIES);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error("Failed to load entries from localStorage", e);
      return [];
    }
  });

  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SETTINGS);
      return stored ? JSON.parse(stored) : defaultSettings;
    } catch (e) {
      console.error("Failed to load settings from localStorage", e);
      return defaultSettings;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  const addOrUpdateEntry = (entry: DailyEntry) => {
    setEntries(prev => {
      const existingIndex = prev.findIndex(e => e.date === entry.date);
      if (existingIndex >= 0) {
        const newEntries = [...prev];
        newEntries[existingIndex] = entry;
        return newEntries;
      } else {
        return [...prev, entry].sort((a, b) => a.date.localeCompare(b.date)); // Keep sorted by date
      }
    });
  };

  const updateSettings = (newSettings: Settings) => {
    setSettings(newSettings);
  };

  const getEntryForDate = (date: string) => {
    return entries.find(e => e.date === date);
  };

  return (
    <DataContext.Provider value={{ entries, settings, addOrUpdateEntry, updateSettings, getEntryForDate }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
