import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { loadSheetId, loadState } from './lib/storage';
import { PrayerStoreProvider } from './hooks/usePrayerStore';
import { WelcomeScreen } from './components/Welcome/WelcomeScreen';
import { OnboardingWizard } from './components/Onboarding/OnboardingWizard';
import { DashboardPage } from './components/Dashboard/DashboardPage';
import { HistoryPage } from './components/History/HistoryPage';

function HomeRedirect() {
  const sheetId = loadSheetId();
  const state = loadState();
  if (sheetId && state) {
    return <Navigate to={`/m/${sheetId}`} replace />;
  }
  return <WelcomeScreen />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/setup" element={<OnboardingWizard />} />
      <Route path="/m/:id" element={<DashboardPage />} />
      <Route path="/m/:id/history" element={<HistoryPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <PrayerStoreProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </PrayerStoreProvider>
  );
}
