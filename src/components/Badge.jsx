import React from 'react';
import { X } from 'lucide-react';

const TONES = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-rose-50 text-rose-700 border-rose-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

const STATUS_TONE_MAP = {
  granted: 'green',
  delivered: 'green',
  won: 'green',
  completed: 'green',
  active: 'green',
  qualified: 'green',
  legitimate_interest: 'blue',
  running: 'blue',
  sent: 'blue',
  contacted: 'blue',
  open: 'blue',
  interested: 'indigo',
  proposal: 'indigo',
  scheduled: 'amber',
  queued: 'amber',
  deferred: 'amber',
  paused: 'amber',
  unknown: 'slate',
  draft: 'slate',
  new: 'slate',
  withdrawn: 'red',
  bounced: 'red',
  complained: 'red',
  failed: 'red',
  lost: 'red',
  skipped_suppressed: 'red',
};

export function StatusBadge({ value }) {
  const key = String(value || 'unknown').toLowerCase();
  const tone = TONES[STATUS_TONE_MAP[key] || 'slate'];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${tone}`}>
      {String(value || '').replace(/_/g, ' ')}
    </span>
  );
}

export function KpiCard({ title, value, subtitle, icon: Icon, accent = 'blue' }) {
  const iconColors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
        {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`p-2.5 rounded-lg ${iconColors[accent] || iconColors.blue}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-xl' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className={`bg-white rounded-xl shadow-xl border border-slate-200 w-full ${maxWidth} max-h-[90vh] flex flex-col`}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
