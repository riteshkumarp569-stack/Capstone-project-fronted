import React, { useState, useEffect } from 'react';
import Signup from './Signup';
import Login from './Login';
import ParticipantDashboard from './participant/ParticipantDashboard';
import OrganiserDashboard from './organiser/OrganiserDashboard';
import SuperAdminDashboard from './admin/SuperAdminDashboard';

const AuthContainer = () => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedRole = localStorage.getItem('role');
    const savedName = localStorage.getItem('userName');

    if (savedToken && savedRole) {
      setCurrentUser({ token: savedToken, role: savedRole, name: savedName });
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userName');
    setCurrentUser(null);
    setIsLoginView(true);
  };

  if (currentUser) {
    if (currentUser.role === 'PARTICIPANT') {
      return <ParticipantDashboard user={currentUser} onLogout={handleLogout} />;
    }
    if (currentUser.role === 'ORGANISER') {
      return <OrganiserDashboard user={currentUser} onLogout={handleLogout} />;
    }
    if (currentUser.role === 'SUPER_ADMIN') {
      return <SuperAdminDashboard user={currentUser} onLogout={handleLogout} />;
    }
  }

  const wrapperStyle = {
    minHeight: '100vh',
    width: '100%',
    backgroundColor: '#f3f7ff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    margin: 0,
    boxSizing: 'border-box',
  };

  return (
    <div style={wrapperStyle}>
      {isLoginView ? (
        <Login
          onSwitchToSignup={() => setIsLoginView(false)}
          onLoginSuccess={(userData) => setCurrentUser(userData)}
        />
      ) : (
        <Signup onSwitchToLogin={() => setIsLoginView(true)} />
      )}
    </div>
  );
};

export default AuthContainer;