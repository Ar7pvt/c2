import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AppLayout } from './layouts/AppLayout';
import { HomePage } from './pages/HomePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectRegistrationPage } from './pages/ProjectRegistrationPage';
import { ProjectEditPage } from './pages/ProjectEditPage';
import { ESGReportsPage } from './pages/ESGReportsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AboutPage, AuthPage } from './pages/SimplePages';
import { AdminPanelPage } from './pages/AdminPanelPage';

type UserRole = 'company' | 'project-owner' | 'admin';

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: JSX.Element;
  allowedRoles?: UserRole[];
}) {
  const location = useLocation();
  const token = localStorage.getItem('c6_token');
  const role = localStorage.getItem('c6_role') as UserRole | null;
  if (!token) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  if (allowedRoles && (!role || !allowedRoles.includes(role))) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute allowedRoles={['company', 'project-owner', 'admin']}>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route path="/carbon-calculator" element={<CalculatorPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/project-registration" element={<ProtectedRoute allowedRoles={['project-owner']}><ProjectRegistrationPage /></ProtectedRoute>} />
          <Route path="/projects/:projectId/edit" element={<ProtectedRoute allowedRoles={['project-owner', 'admin']}><ProjectEditPage /></ProtectedRoute>} />
          <Route path="/esg-reports" element={<ProtectedRoute><ESGReportsPage /></ProtectedRoute>} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login-register" element={<AuthPage />} />
          <Route path="/admin-panel" element={<ProtectedRoute allowedRoles={['admin']}><AdminPanelPage /></ProtectedRoute>} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}
