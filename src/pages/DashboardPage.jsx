import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Users, Send, Inbox, TrendingUp, ShieldAlert, Globe2, ArrowRight, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { KpiCard, StatusBadge } from '../components/Badge';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(() => loadDashboard(false), 10000);
    return () => clearInterval(timer);
  }, [loadDashboard]);

  if (loading) return <div className="text-sm text-slate-500">Loading dashboard...</div>;

  const k = data?.kpis || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">International B2B outreach, delivery & pipeline overview</p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
            Email Provider: <strong className="uppercase">{data?.provider}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
            DB: <strong>{data?.databaseMode}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Foreign Leads"
          value={k.totalLeads ?? 0}
          subtitle={`${k.eligibleLeads ?? 0} eligible for outreach`}
          icon={Users}
          accent="blue"
        />
        <KpiCard
          title="Emails Sent"
          value={k.emailsSent ?? 0}
          subtitle={`${k.activeCampaigns ?? 0} active campaigns`}
          icon={Send}
          accent="indigo"
        />
        <KpiCard
          title="Inbound Replies"
          value={k.repliesCount ?? 0}
          subtitle={`${k.suppressedCount ?? 0} suppressed addresses`}
          icon={Inbox}
          accent="amber"
        />
        <KpiCard
          title="Pipeline Value"
          value={`$${Number(k.pipelineValue || 0).toLocaleString()}`}
          subtitle={`${k.wonDeals ?? 0} won deals`}
          icon={TrendingUp}
          accent="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Recent Campaigns</h2>
            <Link to="/campaigns" className="text-xs font-medium text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-200">
                  <th className="pb-2 font-medium">Campaign</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Sent</th>
                  <th className="pb-2 font-medium">Delivered</th>
                  <th className="pb-2 font-medium">Replies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.recentCampaigns || []).map((c) => (
                  <tr key={c._id}>
                    <td className="py-2.5 font-medium text-slate-800">{c.name}</td>
                    <td className="py-2.5">
                      <StatusBadge value={c.status} />
                    </td>
                    <td className="py-2.5 text-slate-600">{c.stats?.sent || 0}</td>
                    <td className="py-2.5 text-slate-600">{c.stats?.delivered || 0}</td>
                    <td className="py-2.5 text-slate-600">{c.stats?.replied || 0}</td>
                  </tr>
                ))}
                {(data?.recentCampaigns || []).length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400">
                      No campaigns yet. Create one in Campaigns.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Globe2 className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">Leads by Country</h2>
          </div>
          <div className="space-y-2.5">
            {(data?.countryBreakdown || []).map((item) => (
              <div key={item.country} className="flex items-center justify-between text-sm">
                <span className="text-slate-700 font-medium">{item.country}</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                  {item.count}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 p-3 rounded-lg bg-blue-50 border border-blue-100 text-xs text-blue-900 flex gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 text-blue-600 mt-0.5" />
            <div>
              Compliance active: Unknown-consent CSV leads are excluded from bulk sends until consent or legitimate interest is verified.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
