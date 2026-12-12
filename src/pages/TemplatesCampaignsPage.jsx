import React, { useEffect, useState } from 'react';
import { Plus, Play, Pause, Send, Eye, Trash2, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { Modal, StatusBadge } from '../components/Badge';

export function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({
    name: '',
    subject: 'Partnership idea for {{companyName}} in {{country}}',
    category: 'B2B Outreach',
    htmlBody:
      '<div style="font-family:Inter,Arial,sans-serif;max-width:600px;color:#0f172a;">\n  <p>Hi {{firstName}},</p>\n  <p>We help teams in {{country}} scale {{serviceInterest}}.</p>\n  <p>Best,<br/>{{senderName}}</p>\n</div>',
  });

  const load = async () => {
    const { data } = await api.get('/templates');
    setTemplates(data.templates || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.post('/templates', form);
    setOpen(false);
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/templates/${id}`);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Email Templates</h1>
          <p className="text-sm text-slate-500">
            Personalization tokens: <code>{'{{firstName}}'}</code>, <code>{'{{companyName}}'}</code>, <code>{'{{country}}'}</code>, <code>{'{{serviceInterest}}'}</code>
          </p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> New Template
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((t) => (
          <div key={t._id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-blue-600 uppercase">{t.category}</span>
                  <h3 className="font-semibold text-slate-900 mt-0.5">{t.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setPreview(t)} className="p-1.5 text-slate-500 hover:text-blue-600 rounded">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(t._id)} className="p-1.5 text-slate-500 hover:text-rose-600 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-2">
                Subject: <strong>{t.subject}</strong>
              </p>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Responsive HTML Template" maxWidth="max-w-2xl">
        <form onSubmit={handleSave} className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Template Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Subject Line *</label>
            <input
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">HTML Body *</label>
            <textarea
              required
              rows={8}
              value={form.htmlBody}
              onChange={(e) => setForm({ ...form, htmlBody: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 border rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              Save Template
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(preview)} onClose={() => setPreview(null)} title={preview?.name || 'Preview'} maxWidth="max-w-2xl">
        {preview && (
          <div className="space-y-3">
            <div className="text-xs text-slate-500">
              Subject: <strong className="text-slate-900">{preview.subject}</strong>
            </div>
            <div
              className="p-4 rounded-lg border border-slate-200 bg-white"
              dangerouslySetInnerHTML={{ __html: preview.htmlBody }}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}

export function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [lists, setLists] = useState([]);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({
    name: '',
    templateId: '',
    listId: '',
    senderName: 'Aspire Mediatech Solution',
    senderEmail: 'aspiremediatechsolution@gmail.com',
    physicalAddress: 'Aspire Mediatech Solution, Business Park, India',
    rateLimitPerMinute: 30,
    allowLegitimateInterest: true,
    respectLocalWindow: true,
  });

  const load = async () => {
    const [cRes, tRes, lRes] = await Promise.all([api.get('/campaigns'), api.get('/templates'), api.get('/lists')]);
    setCampaigns(cRes.data.campaigns || []);
    setTemplates(tRes.data.templates || []);
    setLists(lRes.data.lists || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/campaigns', form);
    setOpen(false);
    load();
  };

  const handleActivate = async (id) => {
    const { data } = await api.post(`/campaigns/${id}/activate`);
    setNotice(`Campaign queued ${data.queued} eligible emails (${data.skippedIneligible} skipped due to consent/suppression).`);
    load();
  };

  const handlePause = async (id) => {
    await api.post(`/campaigns/${id}/pause`);
    load();
  };

  const handleTestSend = async (id) => {
    const toEmail = window.prompt('Enter test recipient email:');
    if (!toEmail) return;
    const { data } = await api.post(`/campaigns/${id}/test-send`, { toEmail });
    setNotice(`Test email dispatched via ${data.result.provider} (ID: ${data.result.messageId}).`);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Bulk Email Campaigns</h1>
          <p className="text-sm text-slate-500">Schedule and send compliant international B2B outreach via queue worker</p>
        </div>
        <button
          onClick={async () => {
            await load();
            const { data: tData } = await api.get('/templates');
            const freshTemplates = tData.templates || [];
            setTemplates(freshTemplates);
            setForm((f) => ({ ...f, templateId: freshTemplates[0]?._id || '', listId: lists[0]?._id || '' }));
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> New Campaign
        </button>
      </div>

      {notice && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
              <th className="px-4 py-3 font-semibold">Campaign</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Queued / Sent</th>
              <th className="px-4 py-3 font-semibold">Delivered</th>
              <th className="px-4 py-3 font-semibold">Skipped</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {campaigns.map((c) => (
              <tr key={c._id}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900">{c.name}</div>
                  <div className="text-xs text-slate-500">From: {c.senderEmail}</div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge value={c.status} />
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {c.stats?.queued || 0} / {c.stats?.sent || 0}
                </td>
                <td className="px-4 py-3 text-emerald-700 font-medium">{c.stats?.delivered || 0}</td>
                <td className="px-4 py-3 text-amber-700">{c.stats?.skippedIneligible || 0}</td>
                <td className="px-4 py-3 text-right space-x-1">
                  <button
                    onClick={() => handleTestSend(c._id)}
                    title="Send Test Email"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Send className="w-3.5 h-3.5" /> Test
                  </button>
                  {c.status !== 'running' ? (
                    <button
                      onClick={() => handleActivate(c._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600 text-xs font-medium text-white hover:bg-blue-700"
                    >
                      <Play className="w-3.5 h-3.5" /> Activate
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePause(c._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500 text-xs font-medium text-white hover:bg-amber-600"
                    >
                      <Pause className="w-3.5 h-3.5" /> Pause
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Bulk Email Campaign">
        <form onSubmit={handleCreate} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Campaign Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. US & UK SaaS Outreach Q1"
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email Template *</label>
            <select
              required
              value={form.templateId}
              onChange={(e) => setForm({ ...form, templateId: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
            >
              {templates.length === 0 ? (
                <option value="">No templates found — create one in Email Templates</option>
              ) : (
                templates.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Target Audience List</label>
            <select
              value={form.listId}
              onChange={(e) => setForm({ ...form, listId: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
            >
              <option value="">All Eligible Leads</option>
              {lists.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name} ({l.memberCount} contacts)
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Sender Email</label>
              <input
                value={form.senderEmail}
                onChange={(e) => setForm({ ...form, senderEmail: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Rate Limit / min</label>
              <input
                type="number"
                value={form.rateLimitPerMinute}
                onChange={(e) => setForm({ ...form, rateLimitPerMinute: e.target.value })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Physical Postal Address (CAN-SPAM)</label>
            <input
              value={form.physicalAddress}
              onChange={(e) => setForm({ ...form, physicalAddress: e.target.value })}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={form.allowLegitimateInterest}
                onChange={(e) => setForm({ ...form, allowLegitimateInterest: e.target.checked })}
              />
              Include B2B Legitimate Interest
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={form.respectLocalWindow}
                onChange={(e) => setForm({ ...form, respectLocalWindow: e.target.checked })}
              />
              Respect Target Timezone
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 border rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              Create Campaign
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
