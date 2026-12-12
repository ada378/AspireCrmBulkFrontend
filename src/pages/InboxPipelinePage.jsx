import React, { useEffect, useState } from 'react';
import { Send, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { Modal, StatusBadge } from '../components/Badge';

export function InboxPage() {
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [syncOpen, setSyncOpen] = useState(false);
  const [syncForm, setSyncForm] = useState({ email: '', body: '' });
  const [syncingImap, setSyncingImap] = useState(false);
  const [syncNotice, setSyncNotice] = useState('');

  const handleImapSync = async () => {
    setSyncingImap(true);
    setSyncNotice('');
    try {
      const { data } = await api.post('/conversations/imap-sync');
      if (data.error) {
        setSyncNotice(`IMAP sync error: ${data.error}`);
      } else if (!data.configured) {
        setSyncNotice('IMAP not configured in backend/.env.');
      } else {
        setSyncNotice(`Checked ${data.checked} emails • ${data.synced} new lead replies synced.`);
      }
      await load();
    } catch (err) {
      setSyncNotice(err.response?.data?.error || 'Failed to sync inbox');
    } finally {
      setSyncingImap(false);
    }
  };

  const load = async () => {
    const { data } = await api.get('/conversations');
    const list = data.conversations || [];
    setConversations(list);
    if (selected) {
      const updated = list.find((c) => c._id === selected._id);
      if (updated) setSelected(updated);
    } else if (list.length > 0) {
      setSelected(list[0]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!selected || !replyText.trim()) return;
    await api.post(`/conversations/${selected._id}/reply`, { body: replyText });
    setReplyText('');
    load();
  };

  const handleSyncInbound = async (e) => {
    e.preventDefault();
    await api.post('/conversations/sync', syncForm);
    setSyncOpen(false);
    setSyncForm({ email: '', body: '' });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Inbox / Replies</h1>
          <p className="text-sm text-slate-500">Inbound prospect replies automatically stop follow-ups and qualify leads</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleImapSync}
            disabled={syncingImap}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${syncingImap ? 'animate-spin' : ''}`} />
            {syncingImap ? 'Syncing...' : 'Sync Inbox'}
          </button>
          <button
            onClick={() => setSyncOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium"
          >
            Log Reply
          </button>
        </div>
      </div>

      {syncNotice && (
        <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs">
          {syncNotice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-[460px]">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-3 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
            Threads ({conversations.length})
          </div>
          <div className="divide-y divide-slate-100">
            {conversations.map((c) => (
              <button
                key={c._id}
                onClick={() => setSelected(c)}
                className={`w-full text-left p-3.5 hover:bg-slate-50 ${
                  selected?._id === c._id ? 'bg-blue-50/70 border-l-4 border-l-blue-600' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-900">{c.leadName || c.leadEmail}</span>
                  <StatusBadge value={c.status} />
                </div>
                <div className="text-xs text-slate-500 truncate mt-0.5">{c.subject}</div>
                <div className="text-[11px] text-slate-400 mt-1">{c.country}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 flex flex-col">
          {selected ? (
            <>
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900">{selected.subject}</div>
                  <div className="text-xs text-slate-500">
                    {selected.leadName} ({selected.leadEmail}) • {selected.country}
                  </div>
                </div>
                <StatusBadge value={selected.status} />
              </div>
              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[340px]">
                {(selected.messages || []).map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl text-sm max-w-[85%] ${
                      m.direction === 'outbound'
                        ? 'ml-auto bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    <div>{m.body}</div>
                    <div
                      className={`text-[10px] mt-1 ${
                        m.direction === 'outbound' ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {new Date(m.sentAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleReply} className="p-3 border-t border-slate-200 flex gap-2">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
              Select a conversation thread
            </div>
          )}
        </div>
      </div>

      <Modal open={syncOpen} onClose={() => setSyncOpen(false)} title="Sync / Record Inbound Reply">
        <form onSubmit={handleSyncInbound} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Lead Email *</label>
            <input
              type="email"
              required
              value={syncForm.email}
              onChange={(e) => setSyncForm({ ...syncForm, email: e.target.value })}
              placeholder="daniel.mercer@northstarfintech.com"
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Inbound Reply Text *</label>
            <textarea
              required
              rows={4}
              value={syncForm.body}
              onChange={(e) => setSyncForm({ ...syncForm, body: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSyncOpen(false)} className="px-4 py-2 border rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              Sync Reply
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

const STAGE_LABELS = {
  new: 'New',
  contacted: 'Contacted',
  interested: 'Interested',
  proposal: 'Proposal',
  won: 'Won',
  lost: 'Lost',
};

export function PipelinePage() {
  const [pipeline, setPipeline] = useState({});
  const [stages, setStages] = useState(['new', 'contacted', 'interested', 'proposal', 'won', 'lost']);

  const load = async () => {
    const { data } = await api.get('/pipeline');
    setStages(data.stages || stages);
    setPipeline(data.pipeline || {});
  };

  useEffect(() => {
    load();
  }, []);

  const moveStage = async (leadId, stage) => {
    await api.put(`/pipeline/${leadId}/stage`, { stage });
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Sales Pipeline</h1>
        <p className="text-sm text-slate-500">Track international leads from initial outreach to closed-won deals</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {stages.map((stage) => {
          const items = pipeline[stage] || [];
          const stageSum = items.reduce((s, l) => s + (Number(l.dealValue) || 0), 0);
          return (
            <div key={stage} className="bg-slate-100/80 rounded-xl p-3 border border-slate-200 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  {STAGE_LABELS[stage] || stage}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200">
                  {items.length}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 mb-3">${stageSum.toLocaleString()}</div>
              <div className="space-y-2.5 flex-1">
                {items.map((lead) => (
                  <div key={lead._id} className="bg-white rounded-lg p-3 border border-slate-200 shadow-sm space-y-2">
                    <div>
                      <div className="font-semibold text-xs text-slate-900">{lead.fullName}</div>
                      <div className="text-[11px] text-slate-500 truncate">{lead.companyName || lead.normalizedEmail}</div>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded">{lead.country}</span>
                      <span className="font-semibold text-slate-700">${(lead.dealValue || 0).toLocaleString()}</span>
                    </div>
                    <select
                      value={stage}
                      onChange={(e) => moveStage(lead._id, e.target.value)}
                      className="w-full text-[11px] px-2 py-1 border border-slate-200 rounded bg-slate-50"
                    >
                      {stages.map((s) => (
                        <option key={s} value={s}>
                          Move to: {STAGE_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
