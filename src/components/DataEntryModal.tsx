import { useState, useEffect } from 'react';
import { X, Minus, Plus } from 'lucide-react';
import { useData } from '../lib/store';
import type { DailyEntry } from '../lib/store';
import { getTodayDateString, formatHours } from '../lib/utils';

export function DataEntryModal({ onClose }: { onClose: () => void }) {
  const { entries, addOrUpdateEntry } = useData();
  const today = getTodayDateString();

  const existingEntry = entries.find(e => e.date === today);
  const isEditing = !!existingEntry;

  const [formData, setFormData] = useState<DailyEntry>(existingEntry || {
    date: today,
    pmHours: 0,
    leetcodeHours: 0,
    leetcodeQuestions: 0,
    projectHours: 0,
    marketingHours: 0,
  });

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'auto'; };
  }, []);

  const handleQuickAdd = (field: keyof DailyEntry, amount: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: Math.max(0, Number(prev[field]) + amount),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addOrUpdateEntry(formData);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '18px', marginBottom: '2px' }}>
              {isEditing ? "Edit Today\u0027s Entry" : "Add Today\u0027s Investment"}
            </h2>
            <span className="text-muted" style={{ fontSize: '12px' }}>{today}</span>
          </div>
          <button className="btn-icon btn-ghost" onClick={onClose} style={{ flexShrink: 0 }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <FieldRow label="Core PM" field="pmHours" value={formData.pmHours} onAdd={handleQuickAdd} type="hours" />
          <FieldRow label="LeetCode" field="leetcodeHours" value={formData.leetcodeHours} onAdd={handleQuickAdd} type="hours" />
          <FieldRow label="LC Questions" field="leetcodeQuestions" value={formData.leetcodeQuestions} onAdd={handleQuickAdd} type="count" />
          <FieldRow label="Projects" field="projectHours" value={formData.projectHours} onAdd={handleQuickAdd} type="hours" />
          <FieldRow label="Marketing" field="marketingHours" value={formData.marketingHours} onAdd={handleQuickAdd} type="hours" />

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px', padding: '11px', fontSize: '14px' }}>
            {isEditing ? 'Update Entry' : 'Save Entry'}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ── Field Row with stepper + quick chips ──────────────────── */
function FieldRow({
  label, field, value, onAdd, type,
}: {
  label: string;
  field: keyof DailyEntry;
  value: number;
  onAdd: (f: keyof DailyEntry, amount: number) => void;
  type: 'hours' | 'count';
}) {
  const chips = type === 'hours' ? [0.5, 1, 2] : [1, 2, 5];
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
      {/* Label */}
      <div style={{ minWidth: '90px', fontSize: '14px', fontWeight: 500 }}>{label}</div>

      {/* Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button
          type="button"
          onClick={() => onAdd(field, type === 'hours' ? -0.5 : -1)}
          className="btn btn-secondary btn-icon"
          style={{ padding: '4px', width: '28px', height: '28px' }}
        >
          <Minus size={14} />
        </button>
        <span style={{ fontSize: '16px', fontWeight: 700, minWidth: '36px', textAlign: 'center' }}>
          {formatHours(value)}
        </span>
        <button
          type="button"
          onClick={() => onAdd(field, type === 'hours' ? 0.5 : 1)}
          className="btn btn-secondary btn-icon"
          style={{ padding: '4px', width: '28px', height: '28px' }}
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Quick chips */}
      <div style={{ display: 'flex', gap: '4px' }}>
        {chips.map(val => (
          <button
            key={val}
            type="button"
            className="btn btn-ghost"
            style={{ padding: '2px 8px', fontSize: '12px', fontWeight: 600, borderRadius: '6px', border: '1px solid var(--border-color)' }}
            onClick={() => onAdd(field, val)}
          >
            +{val}
          </button>
        ))}
      </div>
    </div>
  );
}
