import React, { useEffect, useState } from 'react';
import { Play, Pause, Plus, RotateCw } from 'lucide-react';
import api from '../services/api';
import { Modal, StatusBadge } from '../components/Badge';

export function AutomationPage() {
  const [flows, setFlows] = useState([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');

  const load = async () => {
    const { data } = await api.get('/automations');
    setFlows(data.automations || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/automations', {
      name,
      status: 'active',
      steps: [
        { stepOrder: 1, delayDays: 0, subject: 'Initial Intro' },
        { stepOrder: 2, delayDays: 3, subject: 'Follow-up #1' },
      ],
    });
    setOpen(false);
    setName('');
    load();
  };

  const handleToggle = async (id) => {
    await api.post(`/automations/${id}/toggle`);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Automation Sequences</h1>
          <p className="text-sm text-slate-500">Consent-aware multi-step follow-ups with automatic stop rules</p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> New Sequence
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {flows.map((f) => (
          <div key={f._id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">{f.name}</h3>
                <div className="mt-1 flex items-center gap-2">
                  <StatusBadge value={f.status} />
                  <span className="text-xs text-slate-500">{f.steps?.length || 0} steps</span>
                </div>
              </div>
              <button
                onClick={() => handleToggle(f._id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50"
              >
                {f.status === 'active' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {f.status === 'active' ? 'Pause' : 'Activate'}
              </button>
            </div>
            <div className="text-xs text-slate-600 flex flex-wrap gap-2">
              {f.stopOnReply && <span className="px-2 py-0.5 bg-slate-100 rounded">Stop on Reply</span>}
              {f.stopOnUnsubscribe && <span className="px-2 py-0.5 bg-slate-100 rounded">Stop on Unsubscribe</span>}
              {f.stopOnBounce && <span className="px-2 py-0.5 bg-slate-100 rounded">Stop on Hard Bounce</span>}
            </div>
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              {(f.steps || []).map((s, idx) => (
                <div key={idx} className="text-xs flex items-center justify-between text-slate-700">
                  <span>
                    Step {s.stepOrder}: <strong>{s.subject}</strong>
                  </span>
                  <span className="text-slate-400">+{s.delayDays}d delay</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="New Automation Sequence">
        <form onSubmit={handleCreate} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Sequence Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. EU Enterprise Follow-Up"
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 border rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              Create
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function EmailLogsPage() {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState('');

  const load = async () => {
    const { data } = await api.get('/email-logs', { params: { status } });
    setLogs(data.logs || []);
  };

  useEffect(() => {
    load();
  }, [status]);

  const handleRetry = async (id) => {
    await api.post(`/email-logs/${id}/retry`);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Email Delivery Logs</h1>
          <p className="text-sm text-slate-500">Recipient-level queue jobs, delivery events, bounces, and manual retries</p>
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="queued">Queued</option>
          <option value="sent">Sent</option>
          <option value="delivered">Delivered</option>
          <option value="deferred">Deferred</option>
          <option value="bounced">Bounced</option>
          <option value="complained">Complained</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
              <th className="px-4 py-3 font-semibold">Recipient</th>
              <th className="px-4 py-3 font-semibold">Subject</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Attempts</th>
              <th className="px-4 py-3 font-semibold">Message ID / Error</th>
              <th className="px-4 py-3 font-semibold text-right">Retry</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  No email jobs logged yet. Activate a campaign to queue sends.
                </td>
              </tr>
            ) : (
              logs.map((j) => (
                <tr key={j._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{j.toEmail}</td>
                  <td className="px-4 py-3 text-slate-700">{j.subject}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={j.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{j.attempts}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{j.lastError || j.providerMessageId || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    {['failed', 'deferred'].includes(j.status) && (
                      <button
                        onClick={() => handleRetry(j._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-xs hover:bg-slate-50"
                      >
                        <RotateCw className="w-3.5 h-3.5" /> Retry
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
