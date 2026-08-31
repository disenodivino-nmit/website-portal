import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../../hooks/useAuth';

export default function PortalLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { getFirstLogin } = useAuth();

  // Redirect to change-password if first login
  useEffect(() => {
    if (getFirstLogin()) {
      navigate('/change-password', { replace: true });
    }
  }, [getFirstLogin, navigate]);

  // Show access denied toast from state
  useEffect(() => {
    if (location.state?.accessDenied) {
      // Clear the state to prevent repeat
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      {/* Main content — offset for sidebar */}
      <main
        className="lg:ml-64 min-h-screen"
        id="main-content"
        tabIndex={-1}
      >
        {/* Mobile top padding */}
        <div className="lg:pt-0 pt-16">
          <div className="px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
