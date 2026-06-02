import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useData } from '../lib/store';

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const { settings, updateSettings } = useData();
  const [targetHours, setTargetHours] = useState(settings.dailyTargetHours.toString());

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(targetHours);
    if (!isNaN(parsed) && parsed > 0) {
      updateSettings({ ...settings, dailyTargetHours: parsed });
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px' }}>Settings</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div>
            <label style={{ fontWeight: 500, fontSize: '14px', display: 'block', marginBottom: '8px' }}>
              Daily Target Hours
            </label>
            <input 
              type="number" 
              step="0.5"
              min="0.5"
              value={targetHours}
              onChange={(e) => setTargetHours(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                fontSize: '16px',
                outline: 'none',
              }}
            />
            <p className="text-secondary" style={{ fontSize: '13px', marginTop: '8px' }}>
              Used to calculate the target line on your consistency graph.
            </p>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px', padding: '12px' }}>
            Save Settings
          </button>
        </form>
      </div>
    </div>
  );
}
