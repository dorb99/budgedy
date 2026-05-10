import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import ChoosePersonPage from './pages/ChoosePersonPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ExpensesAnalysisPage from './pages/ExpensesAnalysisPage.jsx';
import FamilySettingsPage from './pages/FamilySettingsPage.jsx';
import CreateFamilyPage from './pages/CreateFamilyPage.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import AppLayout from './components/AppLayout.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/choose-person" element={<ChoosePersonPage />} />
      <Route path="/create-family" element={<CreateFamilyPage />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/expenses" element={<ExpensesAnalysisPage />} />
        <Route path="/settings" element={<FamilySettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
