import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/LoginPage';
import UnsubscribePage from './pages/UnsubscribePage';
import DashboardPage from './pages/DashboardPage';
import LeadsPage from './pages/LeadsPage';
import ImportLeadsPage from './pages/ImportLeadsPage';
import { LeadListsPage, CompaniesPage } from './pages/ListsCompaniesPage';
import { TemplatesPage, CampaignsPage } from './pages/TemplatesCampaignsPage';
import { AutomationPage, EmailLogsPage } from './pages/AutomationLogsPage';
import { InboxPage, PipelinePage } from './pages/InboxPipelinePage';
import { AnalyticsPage, SettingsPage } from './pages/AnalyticsSettingsPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unsubscribe" element={<UnsubscribePage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="leads" element={<LeadsPage />} />
            <Route path="import" element={<ImportLeadsPage />} />
            <Route path="lists" element={<LeadListsPage />} />
            <Route path="companies" element={<CompaniesPage />} />
            <Route path="campaigns" element={<CampaignsPage />} />
            <Route path="templates" element={<TemplatesPage />} />
            <Route path="automation" element={<AutomationPage />} />
            <Route path="logs" element={<EmailLogsPage />} />
            <Route path="inbox" element={<InboxPage />} />
            <Route path="pipeline" element={<PipelinePage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
