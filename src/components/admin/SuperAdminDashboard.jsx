import React, { useState, useEffect } from 'react';
import EventFormModal from '../organiser/EventFormModal';
import EventRegistrations from '../organiser/EventRegistrations';

const SuperAdminDashboard = ({ user, onLogout }) => {
  const [reportStats, setReportStats] = useState({
    totalUsers: 0,
    totalOrganisers: 0,
    totalParticipants: 0,
    totalEvents: 0,
    publishedEvents: 0,
    confirmedBookings: 0,
  });
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('events'); // 'events' | 'bookings'
  const [selectedEventForAudit, setSelectedEventForAudit] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  const token = localStorage.getItem('token');

  const formatDateTime = (isoString) => {
    if (!isoString) return 'TBA';
    const d = new Date(isoString);
    return isNaN(d.getTime())
      ? isoString
      : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  };

  // Fetch both /api/reports/dashboard AND /api/events/organiser/mine
  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [reportRes, eventsRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/reports/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/events/organiser/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (reportRes.ok) {
        const statsData = await reportRes.json();
        setReportStats({
          totalUsers: statsData.totalUsers ?? 0,
          totalOrganisers: statsData.totalOrganisers ?? 0,
          totalParticipants: statsData.totalParticipants ?? 0,
          totalEvents: statsData.totalEvents ?? 0,
          publishedEvents: statsData.publishedEvents ?? 0,
          confirmedBookings: statsData.confirmedBookings ?? 0,
        });
      }

      if (eventsRes.ok) {
        const eventsData = await eventsRes.json();
        setEvents(Array.isArray(eventsData) ? eventsData : []);
      } else {
        setAlertMsg({ type: 'error', text: `Failed to load events (${eventsRes.status}).` });
      }
    } catch (err) {
      setAlertMsg({ type: 'error', text: 'Cannot connect to backend server .' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // PATCH /api/events/{id}/publish
  const handlePublishEvent = async (eventId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/events/${eventId}/publish`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setAlertMsg({ type: 'success', text: `Event #${eventId} published successfully!` });
        fetchAdminData();
      } else {
        setAlertMsg({ type: 'error', text: 'Failed to publish event.' });
      }
    } catch (err) {
      setAlertMsg({ type: 'error', text: 'Server error while publishing event.' });
    }
  };

  // DELETE /api/events/{id}
  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm(`Admin Confirmation: Permanently delete Event #${eventId}?`)) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/events/${eventId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setAlertMsg({ type: 'success', text: `Event #${eventId} deleted.` });
        fetchAdminData();
      } else {
        setAlertMsg({ type: 'error', text: 'Failed to delete event.' });
      }
    } catch (err) {
      setAlertMsg({ type: 'error', text: 'Server error while deleting event.' });
    }
  };

  // Export Executive System Report (Includes User/Booking KPIs + All Events)
  const handleExportSystemReport = () => {
    const summarySection = [
      'XYZ EVENTS - EXECUTIVE SYSTEM REPORT',
      `Total Users,${reportStats.totalUsers}`,
      `Total Organisers,${reportStats.totalOrganisers}`,
      `Total Participants,${reportStats.totalParticipants}`,
      `Total Events,${reportStats.totalEvents}`,
      `Published Events,${reportStats.publishedEvents}`,
      `Confirmed Bookings,${reportStats.confirmedBookings}`,
      '',
      'EVENT DETAILS',
      'Event ID,Title,Location,Event Date,Capacity,Status',
    ];

    const eventRows = events.map((ev) => [
      ev.id,
      `"${(ev.title || '').replace(/"/g, '""')}"`,
      `"${(ev.location || '').replace(/"/g, '""')}"`,
      ev.eventDate || 'TBA',
      ev.capacity || 0,
      ev.status || 'DRAFT',
    ].join(','));

    const csvContent = 'data:text/csv;charset=utf-8,' + [...summarySection, ...eventRows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'XYZ_Events_Executive_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredEvents = events.filter((ev) => {
    const matchesSearch =
      (ev.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ev.location || '').toLowerCase().includes(searchQuery.toLowerCase());
    const evStatus = (ev.status || 'DRAFT').toUpperCase();
    const matchesStatus = statusFilter === 'ALL' || evStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const styles = {
    page: {
      minHeight: '100vh',
      backgroundColor: '#f3f7ff',
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    },
    navbar: {
      backgroundColor: '#1e3a8a',
      color: '#ffffff',
      padding: '14px 32px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 4px 12px rgba(30, 58, 138, 0.25)',
    },
    brand: {
      fontSize: '20px',
      fontWeight: '700',
    },
    roleBadge: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      padding: '4px 12px',
      borderRadius: '999px',
      fontSize: '12px',
      fontWeight: '600',
    },
    logoutBtn: {
      backgroundColor: '#ffffff',
      color: '#1e3a8a',
      border: 'none',
      padding: '7px 16px',
      borderRadius: '6px',
      fontWeight: '600',
      fontSize: '13px',
      cursor: 'pointer',
    },
    container: {
      maxWidth: '1160px',
      margin: '0 auto',
      padding: '28px 20px',
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
      gap: '14px',
      marginBottom: '26px',
    },
    statCard: {
      backgroundColor: '#ffffff',
      padding: '16px 18px',
      borderRadius: '12px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.04)',
      border: '1px solid #e2e8f0',
    },
    statLabel: {
      fontSize: '11.5px',
      color: '#64748b',
      fontWeight: '700',
      marginBottom: '6px',
      letterSpacing: '0.3px',
    },
    statValue: {
      fontSize: '25px',
      fontWeight: '700',
      margin: 0,
      color: '#1e293b',
    },
    tabBar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '22px',
      borderBottom: '2px solid #e2e8f0',
      paddingBottom: '12px',
    },
    tabBtn: (active) => ({
      padding: '10px 20px',
      borderRadius: '8px',
      border: 'none',
      fontWeight: '600',
      fontSize: '14px',
      cursor: 'pointer',
      backgroundColor: active ? '#3b66f5' : '#ffffff',
      color: active ? '#ffffff' : '#475569',
      boxShadow: active ? '0 4px 10px rgba(59, 102, 245, 0.25)' : '0 1px 3px rgba(0,0,0,0.05)',
    }),
    filterBar: {
      display: 'flex',
      gap: '12px',
      marginBottom: '18px',
      flexWrap: 'wrap',
      alignItems: 'center',
    },
    input: {
      padding: '9px 14px',
      borderRadius: '8px',
      border: '1px solid #cbd5e1',
      fontSize: '13.5px',
      backgroundColor: '#ffffff',
      outline: 'none',
    },
    tableWrapper: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)',
      border: '1px solid #e2e8f0',
      overflowX: 'auto',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      textAlign: 'left',
      fontSize: '13.5px',
    },
    th: {
      padding: '14px 16px',
      backgroundColor: '#f8fafc',
      color: '#475569',
      fontWeight: '700',
      borderBottom: '1px solid #e2e8f0',
    },
    td: {
      padding: '14px 16px',
      borderBottom: '1px solid #f1f5f9',
      color: '#1e293b',
    },
    actionBtn: (bg, color) => ({
      padding: '6px 10px',
      marginRight: '6px',
      borderRadius: '6px',
      border: 'none',
      backgroundColor: bg,
      color: color,
      fontSize: '12px',
      fontWeight: '600',
      cursor: 'pointer',
    }),
  };

  return (
    <div style={styles.page}>
      {/* Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.brand}>XYZ Events • Super Admin Console</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px' }}>
            Admin: <strong>{user?.name || 'Super Admin'}</strong>
          </span>
          <span style={styles.roleBadge}>SUPER_ADMIN</span>
          <button onClick={onLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </nav>

      <div style={styles.container}>
        {alertMsg.text && (
          <div
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              marginBottom: '18px',
              fontSize: '13.5px',
              fontWeight: '500',
              backgroundColor: alertMsg.type === 'success' ? '#dcfce7' : '#fee2e2',
              color: alertMsg.type === 'success' ? '#166534' : '#991b1b',
            }}
          >
            {alertMsg.text}
          </div>
        )}

        {/* 6 Live Metrics from GET /api/reports/dashboard */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>TOTAL USERS</div>
            <p style={styles.statValue}>{reportStats.totalUsers}</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>ORGANISERS</div>
            <p style={{ ...styles.statValue, color: '#6366f1' }}>{reportStats.totalOrganisers}</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>PARTICIPANTS</div>
            <p style={{ ...styles.statValue, color: '#0ea5e9' }}>{reportStats.totalParticipants}</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>TOTAL EVENTS</div>
            <p style={styles.statValue}>{reportStats.totalEvents}</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>PUBLISHED EVENTS</div>
            <p style={{ ...styles.statValue, color: '#10b981' }}>{reportStats.publishedEvents}</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>CONFIRMED BOOKINGS</div>
            <p style={{ ...styles.statValue, color: '#3b66f5' }}>{reportStats.confirmedBookings}</p>
          </div>
        </div>

        {/* Navigation Tabs + Global Actions */}
        <div style={styles.tabBar}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button style={styles.tabBtn(activeTab === 'events')} onClick={() => setActiveTab('events')}>
              All Events Management
            </button>
            <button style={styles.tabBtn(activeTab === 'bookings')} onClick={() => setActiveTab('bookings')}>
              Event Bookings & Participant Audit
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => {
                setEditingEvent(null);
                setIsModalOpen(true);
              }}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#3b66f5',
                color: '#ffffff',
                fontWeight: '600',
                fontSize: '13.5px',
                cursor: 'pointer',
              }}
            >
              + Create Event
            </button>
            <button
              onClick={handleExportSystemReport}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#10b981',
                color: '#ffffff',
                fontWeight: '600',
                fontSize: '13.5px',
                cursor: 'pointer',
              }}
            >
              ↓ Export Executive Report (CSV)
            </button>
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>
            Loading system reports & events...
          </p>
        ) : activeTab === 'events' ? (
          <>
            <div style={styles.filterBar}>
              <input
                type="text"
                placeholder="Search events by title or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ ...styles.input, width: '280px' }}
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={styles.input}
              >
                <option value="ALL">All Statuses</option>
                <option value="PUBLISHED">Published Only</option>
                <option value="DRAFT">Drafts Only</option>
              </select>
            </div>

            {filteredEvents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#fff', borderRadius: '12px' }}>
                <p style={{ color: '#64748b', margin: 0 }}>No events found.</p>
              </div>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>ID</th>
                      <th style={styles.th}>Event Title</th>
                      <th style={styles.th}>Location</th>
                      <th style={styles.th}>Date & Time</th>
                      <th style={styles.th}>Capacity</th>
                      <th style={styles.th}>Status</th>
                      <th style={styles.th}>Admin Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEvents.map((ev) => {
                      const cap = ev.capacity || 0;
                      const booked =
                        ev.bookedCount ??
                        (ev.availableSeats !== undefined ? cap - ev.availableSeats : 0);
                      const isPublished = (ev.status || '').toUpperCase() === 'PUBLISHED';

                      return (
                        <tr key={ev.id}>
                          <td style={styles.td}>#{ev.id}</td>
                          <td style={{ ...styles.td, fontWeight: '600' }}>{ev.title}</td>
                          <td style={styles.td}>{ev.location}</td>
                          <td style={styles.td}>{formatDateTime(ev.eventDate)}</td>
                          <td style={styles.td}>
                            <strong>{booked}</strong> / {cap}
                          </td>
                          <td style={styles.td}>
                            <span
                              style={{
                                padding: '4px 10px',
                                borderRadius: '999px',
                                fontSize: '11px',
                                fontWeight: '700',
                                backgroundColor: isPublished ? '#dcfce7' : '#fef3c7',
                                color: isPublished ? '#15803d' : '#b45309',
                              }}
                            >
                              {ev.status || 'DRAFT'}
                            </span>
                          </td>
                          <td style={styles.td}>
                            {!isPublished && (
                              <button
                                onClick={() => handlePublishEvent(ev.id)}
                                style={styles.actionBtn('#10b981', '#ffffff')}
                              >
                                Publish
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSelectedEventForAudit(ev);
                                setActiveTab('bookings');
                              }}
                              style={styles.actionBtn('#eff6ff', '#3b66f5')}
                            >
                              Bookings
                            </button>
                            <button
                              onClick={() => {
                                setEditingEvent(ev);
                                setIsModalOpen(true);
                              }}
                              style={styles.actionBtn('#f1f5f9', '#334155')}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteEvent(ev.id)}
                              style={styles.actionBtn('#fee2e2', '#dc2626')}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <EventRegistrations events={events} preselectedEvent={selectedEventForAudit} />
        )}
      </div>

      {isModalOpen && (
        <EventFormModal
          eventToEdit={editingEvent}
          onClose={() => setIsModalOpen(false)}
          onSaved={() => {
            setAlertMsg({
              type: 'success',
              text: editingEvent ? 'Event updated by Admin!' : 'Event created by Admin!',
            });
            fetchAdminData();
          }}
        />
      )}
    </div>
  );
};

export default SuperAdminDashboard;