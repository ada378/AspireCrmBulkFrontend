import React, { useEffect, useState } from 'react';
import { Plus, Search, ShieldCheck, Trash2, Edit3 } from 'lucide-react';
import api from '../services/api';
import { Modal, StatusBadge } from '../components/Badge';

const EMPTY_LEAD = {
  fullName: '',
  email: '',
  phone: '',
  country: 'USA',
  companyName: '',
  industry: 'SaaS',
  serviceInterest: 'Custom Web Platform',
  designation: '',
  consentStatus: 'granted',
  leadStatus: 'new',
  dealValue: 0,
};

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('');
  const [consentStatus, setConsentStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_LEAD);
  const [consentModal, setConsentModal] = useState({ open: false, lead: null, records: [] });
  const [error, setError] = useState('');

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/leads', {
        params: { search, country, consentStatus },
      });
      setLeads(data.leads || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [country, consentStatus]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_LEAD);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (lead) => {
    setEditing(lead);
    setForm({
      fullName: lead.fullName || '',
      email: lead.normalizedEmail || '',
      phone: lead.phone || '',
      country: lead.country || 'USA',
      companyName: lead.companyName || '',
      industry: lead.industry || '',
      serviceInterest: lead.serviceInterest || '',
      designation: lead.designation || '',
      consentStatus: lead.consentStatus || 'unknown',
      leadStatus: lead.leadStatus || 'new',
      dealValue: lead.dealValue || 0,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/leads/${editing._id}`, form);
      } else {
        await api.post('/leads', form);
      }
      setModalOpen(false);
      fetchLeads();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save lead');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead?')) return;
    await api.delete(`/leads/${id}`);
    fetchLeads();
  };

  const openConsentHistory = async (lead) => {
    const { data } = await api.get(`/leads/${lead._id}/consent`);
    setConsentModal({ open: true, lead, records: data.records || [] });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Lead Management</h1>
          <p className="text-sm text-slate-500">Manage international B2B contacts, consent status, and segmentation</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add Lead
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search name, email, company, country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchLeads()}
            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All Countries</option>
          <option value="USA">USA</option>
          <option value="UK">UK</option>
          <option value="Germany">Germany</option>
          <option value="UAE">UAE</option>
          <option value="Singapore">Singapore</option>
          <option value="Australia">Australia</option>
          <option value="Canada">Canada</option>
        </select>
        <select
          value={consentStatus}
          onChange={(e) => setConsentStatus(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All Consent</option>
          <option value="granted">Granted</option>
          <option value="legitimate_interest">Legitimate Interest</option>
          <option value="unknown">Unknown</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
        <button
          onClick={fetchLeads}
          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-medium text-slate-700"
        >
          Apply
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
              <th className="px-4 py-3 font-semibold">Contact</th>
              <th className="px-4 py-3 font-semibold">Company & Industry</th>
              <th className="px-4 py-3 font-semibold">Country</th>
              <th className="px-4 py-3 font-semibold">Consent</th>
              <th className="px-4 py-3 font-semibold">Stage</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  Loading leads...
                </td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  No leads found matching your filters.
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{lead.fullName}</div>
                    <div className="text-xs text-slate-500">{lead.normalizedEmail}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-slate-800">{lead.companyName || '—'}</div>
                    <div className="text-xs text-slate-500">{lead.industry || lead.serviceInterest}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-slate-700">{lead.country}</span>
                    <div className="text-[11px] text-slate-400">{lead.timezone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={lead.consentStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={lead.leadStatus} />
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <button
                      onClick={() => openConsentHistory(lead)}
                      title="Consent Evidence"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                    >
                      <ShieldCheck className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEdit(lead)}
                      title="Edit"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(lead._id)}
                      title="Delete"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Lead' : 'Add Foreign Lead'}>
        {error && <div className="mb-3 p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs">{error}</div>}
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
            <input
              type="email"
              required
              disabled={Boolean(editing)}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Company</label>
            <input
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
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
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Service Interest</label>
            <input
              value={form.serviceInterest}
              onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Consent Basis</label>
            <select
              value={form.consentStatus}
              onChange={(e) => setForm({ ...form, consentStatus: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
            >
              <option value="granted">Granted (Opt-in)</option>
              <option value="legitimate_interest">Legitimate Interest (B2B)</option>
              <option value="unknown">Unknown (Do Not Email)</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Deal Value (USD)</label>
            <input
              type="number"
              value={form.dealValue}
              onChange={(e) => setForm({ ...form, dealValue: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 mt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium">
              {editing ? 'Update Lead' : 'Create Lead'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Consent History Modal */}
      <Modal
        open={consentModal.open}
        onClose={() => setConsentModal({ open: false, lead: null, records: [] })}
        title={`Consent Audit Trail — ${consentModal.lead?.fullName || ''}`}
      >
        <div className="space-y-3 text-sm">
          {consentModal.records.length === 0 ? (
            <p className="text-slate-500">No consent evidence recorded yet.</p>
          ) : (
            consentModal.records.map((r) => (
              <div key={r._id} className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex items-center justify-between">
                  <StatusBadge value={r.status} />
                  <span className="text-xs text-slate-500">{new Date(r.capturedAt).toLocaleString()}</span>
                </div>
                <div className="text-xs text-slate-700 mt-1.5">
                  Source: <strong>{r.source}</strong> • Jurisdiction: <strong>{r.jurisdiction}</strong>
                </div>
                {r.evidenceReference && (
                  <div className="text-xs text-slate-500 mt-0.5">Ref: {r.evidenceReference}</div>
                )}
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
