import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { AuthGuard, GuestGuard, RoleGuard, FirstLoginGuard } from './components/guards/Guards';
import { PageLoader } from './components/ui/LoadingSpinner';
import { ROLES } from './config/constants';

// ---- Lazy-loaded pages ----
const Apply = lazy(() => import('./pages/public/Apply'));
const Login = lazy(() => import('./pages/auth/Login'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const ChangePassword = lazy(() => import('./pages/auth/ChangePassword'));
const Dashboard = lazy(() => import('./pages/portal/Dashboard'));
const Requests = lazy(() => import('./pages/portal/Requests'));
const Members = lazy(() => import('./pages/portal/Members'));
const Todos = lazy(() => import('./pages/portal/Todos'));
const Events = lazy(() => import('./pages/portal/Events'));
const Notifications = lazy(() => import('./pages/portal/Notifications'));
const Profile = lazy(() => import('./pages/portal/Profile'));

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* ---- Standalone Membership Application ---- */}
            <Route path="/apply" element={<Apply />} />

            {/* ---- Root redirect to login ---- */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* ---- Auth (guest only) ---- */}
            <Route
              path="/login"
              element={
                <GuestGuard>
                  <Login />
                </GuestGuard>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <GuestGuard>
                  <ForgotPassword />
                </GuestGuard>
              }
            />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* ---- First Login Password Change (auth required, blocks portal) ---- */}
            <Route
              path="/change-password"
              element={
                <AuthGuard>
                  <ChangePassword />
                </AuthGuard>
              }
            />

            {/* ---- Portal (auth + non-first-login required) ---- */}
            <Route
              path="/dashboard"
              element={
                <AuthGuard>
                  <FirstLoginGuard>
                    <Dashboard />
                  </FirstLoginGuard>
                </AuthGuard>
              }
            />

            {/* Domains & Requests — President and Domain Heads only */}
            <Route
              path="/dashboard/requests"
              element={
                <AuthGuard>
                  <FirstLoginGuard>
                    <RoleGuard allowedRoles={[ROLES.PRESIDENT, ROLES.DOMAIN_HEAD]}>
                      <Requests />
                    </RoleGuard>
                  </FirstLoginGuard>
                </AuthGuard>
              }
            />

            {/* Members — all authenticated */}
            <Route
              path="/dashboard/members"
              element={
                <AuthGuard>
                  <FirstLoginGuard>
                    <Members />
                  </FirstLoginGuard>
                </AuthGuard>
              }
            />

            {/* To-Do — all authenticated */}
            <Route
              path="/dashboard/todos"
              element={
                <AuthGuard>
                  <FirstLoginGuard>
                    <Todos />
                  </FirstLoginGuard>
                </AuthGuard>
              }
            />

            {/* Events — all authenticated */}
            <Route
              path="/dashboard/events"
              element={
                <AuthGuard>
                  <FirstLoginGuard>
                    <Events />
                  </FirstLoginGuard>
                </AuthGuard>
              }
            />

            {/* Notifications — all authenticated */}
            <Route
              path="/dashboard/notifications"
              element={
                <AuthGuard>
                  <FirstLoginGuard>
                    <Notifications />
                  </FirstLoginGuard>
                </AuthGuard>
              }
            />

            {/* Profile — all authenticated */}
            <Route
              path="/dashboard/profile"
              element={
                <AuthGuard>
                  <FirstLoginGuard>
                    <Profile />
                  </FirstLoginGuard>
                </AuthGuard>
              }
            />

            {/* ---- Fallback ---- */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
