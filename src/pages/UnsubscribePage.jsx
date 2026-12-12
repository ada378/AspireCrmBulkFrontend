import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function UnsubscribePage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [status, setStatus] = useState('loading');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }
    api
      .get(`/unsubscribe/${encodeURIComponent(token)}`)
      .then((res) => {
        setEmail(res.data.email || '');
        setStatus('done');
      })
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
        {status === 'loading' && <p className="text-sm text-slate-600">Processing unsubscribe request...</p>}
        {status === 'done' && (
          <>
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
            <h1 className="text-lg font-bold text-slate-900">Unsubscribed Successfully</h1>
            <p className="text-sm text-slate-600 mt-2">
              {email ? <strong>{email}</strong> : 'Your email'} has been added to our global suppression list and will no longer receive outreach campaigns.
            </p>
          </>
        )}
        {status === 'error' && (
          <>
            <AlertCircle className="w-12 h-12 text-rose-600 mx-auto mb-3" />
            <h1 className="text-lg font-bold text-slate-900">Invalid Unsubscribe Link</h1>
            <p className="text-sm text-slate-600 mt-2">This unsubscribe token is invalid or expired.</p>
          </>
        )}
      </div>
    </div>
  );
}
