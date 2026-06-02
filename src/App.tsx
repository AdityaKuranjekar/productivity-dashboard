import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DataProvider } from './lib/store';
import { Navbar } from './components/layout/Navbar';
import { Dashboard } from './pages/Dashboard';
import { LeetcodeAnalytics } from './pages/LeetcodeAnalytics';
import { DataEntryModal } from './components/DataEntryModal';
import { SettingsModal } from './components/SettingsModal';
import { useState } from 'react';

function App() {
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  return (
    <DataProvider>
      <BrowserRouter>
        <div className="app-container">
          <Navbar 
            onAddClick={() => setIsEntryModalOpen(true)} 
            onSettingsClick={() => setIsSettingsModalOpen(true)}
          />
          <main style={{ padding: '32px 0', paddingBottom: '80px' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/leetcode" element={<LeetcodeAnalytics />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          {isEntryModalOpen && (
            <DataEntryModal onClose={() => setIsEntryModalOpen(false)} />
          )}
          {isSettingsModalOpen && (
            <SettingsModal onClose={() => setIsSettingsModalOpen(false)} />
          )}
        </div>
      </BrowserRouter>
    </DataProvider>
  );
}

export default App;
