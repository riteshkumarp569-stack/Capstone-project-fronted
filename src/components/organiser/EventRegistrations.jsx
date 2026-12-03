import React, { useState, useEffect } from 'react';

const EventRegistrations = ({ events, preselectedEvent }) => {
  const [selectedEventId, setSelectedEventId] = useState(
    preselectedEvent?.id || (events[0]?.id ?? '')
  );
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (preselectedEvent?.id) {
      setSelectedEventId(preselectedEvent.id);
    } else if (!selectedEventId && events.length > 0) {
      setSelectedEventId(events[0].id);
    }
  }, [preselectedEvent, events]);

  // API 4: GET /api/bookings/events/{eventId}
  useEffect(() => {
    if (!selectedEventId) return;

    const fetchParticipants = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${import.meta.env.VITE_APP_BACKEND_URL}/api/bookings/events/${selectedEventId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (response.ok) {
          const data = await response.json();
          setRegistrations(data);
        } else {
          setRegistrations([]);
        }
      } catch (err) {
        setRegistrations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchParticipants();
  }, [selectedEventId]);

  const handleExportCSV = () => {
    if (registrations.length === 0) return;

    const selectedEvent = events.find((e) => String(e.id) === String(selectedEventId));
    const eventTitle = selectedEvent ? selectedEvent.title.replace(/\s+/g, '_') : 'Event';

    const headers = ['Booking ID', 'Participant Name', 'Email', 'Status'];
    const rows = registrations.map((r) => [
      r.id,
      r.user?.name || r.participantName || r.userName || 'N/A',
      r.user?.email || r.participantEmail || r.userEmail || 'N/A',
      r.status || 'CONFIRMED',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${eventTitle}_Participants_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const styles = {
    topControls: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '20px',
    },
    select: {
      padding: '10px 14px',
      borderRadius: '8px',
      border: '1px solid #cbd5e1',
      fontSize: '14px',
      minWidth: '260px',
      backgroundColor: '#ffffff',
    },
    exportBtn: {
      padding: '10px 16px',
      borderRadius: '8px',
      border: 'none',
      backgroundColor: registrations.length > 0 ? '#10b981' : '#cbd5e1',
      color: '#ffffff',
      fontWeight: '600',
      fontSize: '13.5px',
      cursor: registrations.length > 0 ? 'pointer' : 'not-allowed',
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
      fontSize: '14px',
    },
    th: {
      padding: '14px 18px',
      backgroundColor: '#f8fafc',
      color: '#475569',
      fontWeight: '600',
      borderBottom: '1px solid #e2e8f0',
    },
    td: {
      padding: '14px 18px',
      borderBottom: '1px solid #f1f5f9',
      color: '#1e293b',
    },
  };

  return (
    <div>
      <div style={styles.topControls}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#475569', marginRight: '10px' }}>
            Select Event:
          </label>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            style={styles.select}
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                #{ev.id} - {ev.title} ({ev.location})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleExportCSV}
          disabled={registrations.length === 0}
          style={styles.exportBtn}
        >
          ↓ Export CSV Report ({registrations.length})
        </button>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#64748b', padding: '30px' }}>Loading bookings...</p>
      ) : registrations.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#fff', borderRadius: '12px' }}>
          <p style={{ color: '#64748b', margin: 0 }}>No bookings found for this event.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Booking ID</th>
                <th style={styles.th}>Participant Name</th>
                <th style={styles.th}>Email Address</th>
                <th style={styles.th}>Booking Status</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => (
                <tr key={reg.id}>
                  <td style={styles.td}>#{reg.id}</td>
                  <td style={{ ...styles.td, fontWeight: '600' }}>
                    {reg.user?.name || reg.participantName || reg.userName || 'Participant'}
                  </td>
                  <td style={styles.td}>
                    {reg.user?.email || reg.participantEmail || reg.userEmail || 'N/A'}
                  </td>
                  <td style={styles.td}>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '11.5px',
                        fontWeight: '600',
                        backgroundColor: reg.status === 'CANCELLED' ? '#fee2e2' : '#dcfce7',
                        color: reg.status === 'CANCELLED' ? '#dc2626' : '#16a34a',
                      }}
                    >
                      {reg.status || 'CONFIRMED'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EventRegistrations;