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
  isLoading: boolean;
}

const defaultSettings: Settings = {
  dailyTargetHours: 6,
};

const DataContext = createContext<DataContextType | undefined>(undefined);

// Your JSONBin details
const BIN_ID = import.meta.env.VITE_JSONBIN_BIN_ID || '6a1e8516f5f4af5e29abc908';
const API_KEY = import.meta.env.VITE_JSONBIN_API_KEY || ''; // Add this to your Vercel Environment Variables!

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from JSONBin on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const headers: Record<string, string> = {
          'X-Bin-Meta': 'false',
        };
        // If an API key is provided, use it (required for private bins)
        if (API_KEY) {
          headers['X-Master-Key'] = API_KEY;
        }

        const res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
          method: 'GET',
          headers,
        });

        if (res.ok) {
          const data = await res.json();
          if (data.entries) setEntries(data.entries);
          if (data.settings) setSettings(data.settings);
        } else {
          console.error("Failed to load from JSONBin. The bin might be private and require an API Key.", await res.text());
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, []);

  // Helper to save data back to JSONBin
  const saveToBin = async (newEntries: DailyEntry[], newSettings: Settings) => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (API_KEY) {
        headers['X-Master-Key'] = API_KEY;
      }
      
      await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ entries: newEntries, settings: newSettings }),
      });
    } catch (err) {
      console.error("Error saving data:", err);
    }
  };

  const addOrUpdateEntry = (entry: DailyEntry) => {
    setEntries(prev => {
      const existingIndex = prev.findIndex(e => e.date === entry.date);
      let newEntries;
      if (existingIndex >= 0) {
        newEntries = [...prev];
        newEntries[existingIndex] = entry;
      } else {
        newEntries = [...prev, entry].sort((a, b) => a.date.localeCompare(b.date)); // Keep sorted by date
      }
      
      saveToBin(newEntries, settings);
      return newEntries;
    });
  };

  const updateSettings = (newSettings: Settings) => {
    setSettings(newSettings);
    saveToBin(entries, newSettings);
  };

  const getEntryForDate = (date: string) => {
    return entries.find(e => e.date === date);
  };

  return (
    <DataContext.Provider value={{ entries, settings, addOrUpdateEntry, updateSettings, getEntryForDate, isLoading }}>
      {isLoading ? (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">
          Loading your data from the cloud...
        </div>
      ) : (
        children
      )}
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
