import React, { useEffect, useState } from 'react';
import { ShieldBan, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { StatusBadge } from '../components/Badge';

export function AnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics').then((res) => setData(res.data));
  }, []);

  if (!data) return <div className="text-sm text-slate-500">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Analytics & Reports</h1>
        <p className="text-sm text-slate-500">Country, service, and campaign conversion performance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Performance by Country</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-200">
                <th className="pb-2">Country</th>
                <th className="pb-2">Leads</th>
                <th className="pb-2">Eligible</th>
                <th className="pb-2">Interested+</th>
                <th className="pb-2">Pipeline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data.byCountry || []).map((row) => (
                <tr key={row.country}>
                  <td className="py-2 font-medium text-slate-900">{row.country}</td>
                  <td className="py-2">{row.total}</td>
                  <td className="py-2 text-emerald-700">{row.eligible}</td>
                  <td className="py-2 text-blue-700">{row.interested}</td>
                  <td className="py-2 font-semibold">${row.pipelineValue.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Performance by Service Interest</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-200">
                <th className="pb-2">Service</th>
                <th className="pb-2">Leads</th>
                <th className="pb-2">Won</th>
                <th className="pb-2">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data.byService || []).map((row) => (
                <tr key={row.service}>
                  <td className="py-2 font-medium text-slate-900">{row.service}</td>
                  <td className="py-2">{row.leads}</td>
                  <td className="py-2 text-emerald-700">{row.won}</td>
                  <td className="py-2 font-semibold">${row.value.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [suppression, setSuppression] = useState([]);
  const [newEmail, setNewEmail] = useState('');

  const load = async () => {
    const [sRes, supRes] = await Promise.all([api.get('/settings'), api.get('/suppression')]);
    setSettings(sRes.data);
    setSuppression(supRes.data.suppressionList || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAddSuppression = async (e) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    await api.post('/suppression', { email: newEmail, reason: 'manual_block' });
    setNewEmail('');
    load();
  };

  const handleRemove = async (id) => {
    await api.delete(`/suppression/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Settings, DNS & Suppression</h1>
        <p className="text-sm text-slate-500">Email provider status, SPF/DKIM/DMARC checklist, and global suppression list</p>
      </div>

      {settings && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3 text-sm">
            <h2 className="font-semibold text-slate-900">Infrastructure & Provider Status</h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-slate-500">Email Provider</div>
                <div className="font-bold text-slate-900 uppercase mt-0.5">{settings.provider}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-slate-500">Queue Engine</div>
                <div className="font-bold text-slate-900 uppercase mt-0.5">{settings.queueMode}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-slate-500">Sender Email</div>
                <div className="font-semibold text-slate-900 mt-0.5">{settings.fromEmail}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-slate-500">Database Mode</div>
                <div className="font-bold text-slate-900 uppercase mt-0.5">{settings.databaseMode}</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3 text-sm">
            <h2 className="font-semibold text-slate-900">Domain Authentication (SPF / DKIM / DMARC)</h2>
            <div className="space-y-2">
              {(settings.dnsChecklist || []).map((d) => (
                <div key={d.record} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {d.record} ({d.status})
                    </div>
                    <div className="text-xs text-slate-600 font-mono mt-0.5">{d.hint}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldBan className="w-4 h-4 text-rose-600" />
            <h2 className="text-sm font-semibold text-slate-900">Global Suppression List ({suppression.length})</h2>
          </div>
          <form onSubmit={handleAddSuppression} className="flex gap-2">
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="block@example.com"
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-sm font-medium"
            >
              <Plus className="w-4 h-4" /> Block Email
            </button>
          </form>
        </div>

        <div className="divide-y divide-slate-100 text-sm">
          {suppression.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No suppressed addresses yet.</p>
          ) : (
            suppression.map((item) => (
              <div key={item._id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-medium text-slate-900">{item.normalizedEmail}</span>
                  <span className="ml-2">
                    <StatusBadge value={item.reason} />
                  </span>
                </div>
                <button onClick={() => handleRemove(item._id)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
