import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Building2, Users } from 'lucide-react';
import api from '../services/api';
import { Modal } from '../components/Badge';

export function LeadListsPage() {
  const [lists, setLists] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', country: '', industry: '', consentStatus: 'granted' });

  const load = async () => {
    const { data } = await api.get('/lists');
    setLists(data.lists || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/lists', {
      name: form.name,
      description: form.description,
      type: 'dynamic',
      filters: {
        country: form.country,
        industry: form.industry,
        consentStatus: form.consentStatus,
      },
    });
    setOpen(false);
    setForm({ name: '', description: '', country: '', industry: '', consentStatus: 'granted' });
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/lists/${id}`);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Lead Lists & Segments</h1>
          <p className="text-sm text-slate-500">Saved audiences segmented by country, industry, and consent</p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Create Segment
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lists.map((l) => (
          <div key={l._id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-900">{l.name}</h3>
                <button onClick={() => handleDelete(l._id)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1">{l.description || 'Dynamic segmented audience'}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs">{l.type}</span>
                {l.filters?.country && (
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs">{l.filters.country}</span>
                )}
                {l.filters?.industry && (
                  <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-xs">{l.filters.industry}</span>
                )}
                {l.filters?.consentStatus && (
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-xs">
                    {l.filters.consentStatus}
                  </span>
                )}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Users className="w-4 h-4 text-blue-600" />
              {l.memberCount ?? 0} contacts
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Audience Segment">
        <form onSubmit={handleCreate} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Segment Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. UK FinTech Decision Makers"
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Country Filter</label>
              <input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="USA, UK, UAE..."
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Industry Filter</label>
              <input
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                placeholder="FinTech, SaaS..."
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Consent Filter</label>
            <select
              value={form.consentStatus}
              onChange={(e) => setForm({ ...form, consentStatus: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
            >
              <option value="">Any</option>
              <option value="granted">Granted</option>
              <option value="legitimate_interest">Legitimate Interest</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 border rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              Save Segment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', domain: '', website: '', country: 'USA', industry: 'SaaS', size: '11-50' });

  const load = async () => {
    const { data } = await api.get('/companies');
    setCompanies(data.companies || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/companies', form);
    setOpen(false);
    setForm({ name: '', domain: '', website: '', country: 'USA', industry: 'SaaS', size: '11-50' });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Companies</h1>
          <p className="text-sm text-slate-500">International B2B accounts and associated contacts</p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add Company
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
              <th className="px-4 py-3 font-semibold">Company</th>
              <th className="px-4 py-3 font-semibold">Country</th>
              <th className="px-4 py-3 font-semibold">Industry</th>
              <th className="px-4 py-3 font-semibold">Website</th>
              <th className="px-4 py-3 font-semibold">Contacts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {companies.map((c) => (
              <tr key={c._id}>
                <td className="px-4 py-3 font-medium text-slate-900 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  {c.name}
                </td>
                <td className="px-4 py-3 text-slate-700">{c.country}</td>
                <td className="px-4 py-3 text-slate-600">{c.industry || '—'}</td>
                <td className="px-4 py-3 text-blue-600 text-xs">{c.website || c.domain || '—'}</td>
                <td className="px-4 py-3 font-semibold text-slate-800">{c.contactCount || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add B2B Company">
        <form onSubmit={handleCreate} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Company Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Country</label>
              <input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Industry</label>
              <input
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Website</label>
            <input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://example.com"
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 border rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              Save Company
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
