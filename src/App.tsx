/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { CarbonProvider, useCarbon } from './context/CarbonContext';
import { AppLayout } from './components/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { AboutMethodologyPage } from './pages/AboutMethodologyPage';
import { AuthSetupPage } from './pages/AuthSetupPage';
import { DashboardPage } from './pages/DashboardPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { HistoryPage } from './pages/HistoryPage';
import { ComparePage } from './pages/ComparePage';
import { ReportsPage } from './pages/ReportsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ErrorBoundary } from './components/ErrorBoundary';

const HomeEntryRoute: React.FC = () => {
  const { isAuthenticated } = useCarbon();
  return isAuthenticated ? <DashboardPage /> : <AuthSetupPage />;
};

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <CarbonProvider>
          <BrowserRouter>
            <AppLayout>
              <Routes>
                <Route path="/" element={<HomeEntryRoute />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/welcome" element={<LandingPage />} />
                <Route path="/about" element={<AboutMethodologyPage />} />
                <Route path="/login" element={<AuthSetupPage />} />
                <Route path="/register" element={<AuthSetupPage />} />
                <Route path="/verify-email" element={<AuthSetupPage />} />
                <Route path="/verify-phone" element={<AuthSetupPage />} />
                <Route path="/forgot-password" element={<AuthSetupPage />} />
                <Route path="/reset-password" element={<AuthSetupPage />} />
                <Route path="/calculator" element={<CalculatorPage />} />
                <Route path="/recommendations" element={<RecommendationsPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppLayout>
          </BrowserRouter>
        </CarbonProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
