import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { UploadCloud, CheckCircle2, AlertTriangle } from 'lucide-react';
import api from '../services/api';

const TARGET_FIELDS = [
  { key: 'email', label: 'Email *' },
  { key: 'fullName', label: 'Full Name' },
  { key: 'companyName', label: 'Company Name' },
  { key: 'country', label: 'Country' },
  { key: 'industry', label: 'Industry' },
  { key: 'serviceInterest', label: 'Service Interest' },
  { key: 'phone', label: 'Phone' },
  { key: 'designation', label: 'Designation / Title' },
];

export default function ImportLeadsPage() {
  const [file, setFile] = useState(null);
  const [headers, setHeaders] = useState([]);
  const [mapping, setMapping] = useState({});
  const [defaultConsent, setDefaultConsent] = useState('unknown');
  const [listName, setListName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const selected = e.target.files?.[0];
    setReport(null);
    setError('');
    if (!selected) return;
    setFile(selected);
    setListName(selected.name.replace(/\.(csv|xlsx|xls)$/i, ''));

    try {
      const buf = await selected.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
      const cols = (rows[0] || []).map((c) => String(c).trim()).filter(Boolean);
      setHeaders(cols);

      // Auto-guess column mapping (including multi-email & Business Name formats)
      const auto = {};
      const aliases = {
        email: ['emails', 'email', 'work email', 'e-mail'],
        fullName: ['full name', 'name', 'contact name'],
        companyName: ['business name', 'company', 'organization'],
        country: ['country', 'phone country', 'location'],
        industry: ['industry', 'sector'],
        serviceInterest: ['service', 'service interest'],
        phone: ['phone', 'phones', 'mobile'],
        designation: ['title', 'role', 'designation'],
      };
      TARGET_FIELDS.forEach(({ key }) => {
        const list = aliases[key] || [key.toLowerCase()];
        const match = cols.find((h) => list.includes(h.toLowerCase().trim()));
        if (match) auto[key] = match;
      });
      setMapping(auto);
    } catch {
      setError('Could not parse file headers. Ensure it is a valid CSV or XLSX.');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('mapping', JSON.stringify(mapping));
      formData.append('defaultConsent', defaultConsent);
      formData.append('listName', listName);

      const { data } = await api.post('/leads/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setReport(data.importLog);
    } catch (err) {
      setError(err.response?.data?.error || 'Import failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Import Leads (CSV / XLSX)</h1>
        <p className="text-sm text-slate-500">
          Upload foreign lead lists with automatic email normalization, duplicate detection, and formula-injection protection.
        </p>
      </div>

      <form onSubmit={handleUpload} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
        <label className="block border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-8 text-center cursor-pointer transition-colors">
          <UploadCloud className="w-10 h-10 text-blue-600 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-800">
            {file ? file.name : 'Click to choose CSV or Excel (.xlsx) file'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Max 10 MB • UTF-8 CSV or XLSX</div>
          <input type="file" accept=".csv,.xlsx,.xls" onChange={handleFileChange} className="hidden" />
        </label>

        {headers.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Column Mapping</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TARGET_FIELDS.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{field.label}</label>
                  <select
                    value={mapping[field.key] || ''}
                    onChange={(e) => setMapping({ ...mapping, [field.key]: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="">-- Auto / Skip --</option>
                    {headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Save as Lead List</label>
                <input
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                  placeholder="Optional audience list name"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Default Consent Status</label>
                <select
                  value={defaultConsent}
                  onChange={(e) => setDefaultConsent(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="unknown">Unknown (Safe Default — Do Not Auto-Enroll)</option>
                  <option value="legitimate_interest">Legitimate Interest (B2B Verified)</option>
                  <option value="granted">Granted (Explicit Opt-In)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!file || uploading}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50"
          >
            {uploading ? 'Importing...' : 'Run Import & Validation'}
          </button>
        </div>
      </form>

      {report && (
        <div className="bg-white rounded-xl border border-emerald-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            Import Complete — {report.fileName}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
            <div className="p-3 rounded-lg bg-slate-50">
              <div className="text-lg font-bold text-slate-900">{report.totalRows}</div>
              <div className="text-xs text-slate-500">Total Rows</div>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50">
              <div className="text-lg font-bold text-emerald-700">{report.importedCount}</div>
              <div className="text-xs text-emerald-700">Imported</div>
            </div>
            <div className="p-3 rounded-lg bg-amber-50">
              <div className="text-lg font-bold text-amber-700">{report.duplicateCount}</div>
              <div className="text-xs text-amber-700">Duplicates Skipped</div>
            </div>
            <div className="p-3 rounded-lg bg-orange-50">
              <div className="text-lg font-bold text-orange-700">{report.skippedUndeliverableCount || 0}</div>
              <div className="text-xs text-orange-700">Undeliverable Skipped</div>
            </div>
            <div className="p-3 rounded-lg bg-rose-50">
              <div className="text-lg font-bold text-rose-700">{report.invalidCount}</div>
              <div className="text-xs text-rose-700">Invalid Emails</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
