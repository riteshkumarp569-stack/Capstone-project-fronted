import React, { useState, useEffect } from 'react';
import ManageEvents from './ManageEvents';
import EventRegistrations from './EventRegistrations';

const OrganiserDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('events');
  const [events, setEvents] = useState([]);
  const [selectedEventForReport, setSelectedEventForReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const token = localStorage.getItem('token');

  // Exact endpoint from EventController: GET /api/events/organiser/mine
  const fetchOrganiserEvents = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const response = await fetch(`${process.env.VITE_APP_BACKEND_URL}/api/events/organiser/mine`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setEvents(Array.isArray(data) ? data : []);
      } else {
        setFetchError(`Failed to load events (Status: ${response.status}).`);
      }
    } catch (err) {
      setFetchError('Cannot connect to backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganiserEvents();
  }, []);

  const totalEvents = events.length;
  const publishedEvents = events.filter(
    (e) => (e.status || '').toUpperCase() === 'PUBLISHED'
  ).length;
  const totalCapacity = events.reduce((acc, e) => acc + (Number(e.capacity) || 0), 0);
  const totalBooked = events.reduce(
    (acc, e) =>
      acc +
      (e.bookedCount ??
        (e.availableSeats !== undefined ? (Number(e.capacity) || 0) - Number(e.availableSeats) : 0)),
    0
  );

  const handleViewParticipants = (eventObj) => {
    setSelectedEventForReport(eventObj);
    setActiveTab('participants');
  };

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
      maxWidth: '1120px',
      margin: '0 auto',
      padding: '28px 20px',
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
      gap: '16px',
      marginBottom: '26px',
    },
    statCard: {
      backgroundColor: '#ffffff',
      padding: '18px 20px',
      borderRadius: '12px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.04)',
      border: '1px solid #e2e8f0',
    },
    statLabel: {
      fontSize: '12.5px',
      color: '#64748b',
      fontWeight: '600',
      marginBottom: '6px',
    },
    statValue: {
      fontSize: '26px',
      fontWeight: '700',
      color: '#1e293b',
      margin: 0,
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
    }),
  };

  return (
    <div style={styles.page}>
      <nav style={styles.navbar}>
        <div style={styles.brand}>XYZ Events • Organiser Studio</div>
        <div style={styles.userSection}>
          <span style={{ fontSize: '14px' }}>
            Welcome, <strong>{user?.name || 'Organiser'}</strong>
          </span>
          <span style={styles.roleTag}>ORGANISER</span>
          <button onClick={onLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </nav>

      <div style={styles.container}>
        {fetchError && (
          <div
            style={{
              padding: '12px 16px',
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              borderRadius: '8px',
              marginBottom: '18px',
              fontSize: '13.5px',
            }}
          >
            {fetchError}
          </div>
        )}

        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>TOTAL EVENTS</div>
            <p style={styles.statValue}>{totalEvents}</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>PUBLISHED EVENTS</div>
            <p style={{ ...styles.statValue, color: '#10b981' }}>{publishedEvents}</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>TOTAL SEAT CAPACITY</div>
            <p style={styles.statValue}>{totalCapacity}</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>TOTAL REGISTRATIONS</div>
            <p style={{ ...styles.statValue, color: '#3b66f5' }}>{totalBooked}</p>
          </div>
        </div>

        <div style={styles.tabBar}>
          <button
            style={styles.tabBtn(activeTab === 'events')}
            onClick={() => setActiveTab('events')}
          >
            Manage Events
          </button>
          <button
            style={styles.tabBtn(activeTab === 'participants')}
            onClick={() => setActiveTab('participants')}
          >
            Participant Tracking & Reports
          </button>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>
            Loading dashboard...
          </p>
        ) : activeTab === 'events' ? (
          <ManageEvents
            events={events}
            onRefresh={fetchOrganiserEvents}
            onViewParticipants={handleViewParticipants}
          />
        ) : (
          <EventRegistrations
            events={events}
            preselectedEvent={selectedEventForReport}
          />
        )}
      </div>
    </div>
  );
};

export default OrganiserDashboard;