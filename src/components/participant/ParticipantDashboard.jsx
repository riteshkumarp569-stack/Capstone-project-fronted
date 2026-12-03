import React, { useState } from 'react';
import BrowseEvents from './BrowseEvents';
import MyBookings from './MyBookings';

const ParticipantDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' | 'bookings'

  const styles = {
    page: {
      minHeight: '100vh',
      backgroundColor: '#f3f7ff',
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    },
    navbar: {
      backgroundColor: '#3b66f5',
      color: '#ffffff',
      padding: '14px 32px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 4px 12px rgba(59, 102, 245, 0.2)',
    },
    brand: {
      fontSize: '20px',
      fontWeight: '700',
      letterSpacing: '0.4px',
    },
    userSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
    },
    roleTag: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      padding: '4px 12px',
      borderRadius: '999px',
      fontSize: '12px',
      fontWeight: '600',
    },
    logoutBtn: {
      backgroundColor: '#ffffff',
      color: '#3b66f5',
      border: 'none',
      padding: '7px 16px',
      borderRadius: '6px',
      fontWeight: '600',
      fontSize: '13px',
      cursor: 'pointer',
    },
    container: {
      maxWidth: '1100px',
      margin: '0 auto',
      padding: '28px 20px',
    },
    tabBar: {
      display: 'flex',
      gap: '12px',
      marginBottom: '24px',
      borderBottom: '2px solid #e2e8f0',
      paddingBottom: '12px',
    },
    tabBtn: (isActive) => ({
      padding: '10px 20px',
      borderRadius: '8px',
      border: 'none',
      fontWeight: '600',
      fontSize: '14px',
      cursor: 'pointer',
      backgroundColor: isActive ? '#3b66f5' : '#ffffff',
      color: isActive ? '#ffffff' : '#475569',
      boxShadow: isActive ? '0 4px 10px rgba(59, 102, 245, 0.25)' : '0 1px 3px rgba(0,0,0,0.05)',
      transition: 'all 0.2s',
    }),
  };

  return (
    <div style={styles.page}>
      {/* Top Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.brand}>XYZ Events • EventHub</div>
        <div style={styles.userSection}>
          <span style={{ fontSize: '14px' }}>Welcome, <strong>{user?.name || 'Participant'}</strong></span>
          <span style={styles.roleTag}>PARTICIPANT</span>
          <button onClick={onLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div style={styles.container}>
        {/* Navigation Tabs */}
        <div style={styles.tabBar}>
          <button
            style={styles.tabBtn(activeTab === 'browse')}
            onClick={() => setActiveTab('browse')}
          >
            Browse Events
          </button>
          <button
            style={styles.tabBtn(activeTab === 'bookings')}
            onClick={() => setActiveTab('bookings')}
          >
            My Bookings
          </button>
        </div>

        {/* Active View */}
        {activeTab === 'browse' ? (
          <BrowseEvents onBookingSuccess={() => setActiveTab('bookings')} />
        ) : (
          <MyBookings />
        )}
      </div>
    </div>
  );
};

export default ParticipantDashboard;