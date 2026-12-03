import React, { useState, useEffect } from 'react';

const BrowseEvents = ({ onBookingSuccess }) => {
  const [events, setEvents] = useState([]);
  const [bookedEventIds, setBookedEventIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [bookingId, setBookingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const token = localStorage.getItem('token');

  const formatDateTime = (isoString) => {
    if (!isoString) return 'TBA';
    const d = new Date(isoString);
    return isNaN(d.getTime())
      ? isoString
      : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  };

  const fetchEventsAndBookings = async () => {
    setLoading(true);
    try {
      // 4. GET All Events
      const eventsRes = await fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/events`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (eventsRes.ok) {
        const eventsData = await eventsRes.json();
        setEvents(eventsData);
      }

      // API 2: GET My Booking History
      const bookingsRes = await fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/bookings/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (bookingsRes.ok) {
        const bookingsData = await bookingsRes.json();
        const activeIds = bookingsData
          .filter((b) => b.status !== 'CANCELLED')
          .map((b) => b.event?.id || b.eventId);
        setBookedEventIds(activeIds);
      }
    } catch (error) {
      setStatusMsg({ type: 'error', text: 'Failed to load events from server.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventsAndBookings();
  }, []);

  // API 1: POST /api/bookings/events/{eventId} (No Body)
  const handleRegisterEvent = async (eventId) => {
    setBookingId(eventId);
    setStatusMsg({ type: '', text: '' });

    try {
      const response = await fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/bookings/events/${eventId}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setStatusMsg({ type: 'success', text: 'Event booked successfully!' });
        fetchEventsAndBookings();
        if (onBookingSuccess) onBookingSuccess();
      } else {
        setStatusMsg({
          type: 'error',
          text: data.message || 'Could not register (Duplicate booking or Housefull).',
        });
      }
    } catch (error) {
      setStatusMsg({ type: 'error', text: 'Server error while booking event.' });
    } finally {
      setBookingId(null);
    }
  };

  const filteredEvents = events.filter(
    (ev) =>
      ev.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const styles = {
    topBar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '20px',
    },
    heading: {
      margin: 0,
      fontSize: '20px',
      fontWeight: '700',
      color: '#1e293b',
    },
    searchInput: {
      padding: '10px 14px',
      borderRadius: '8px',
      border: '1px solid #cbd5e1',
      width: '260px',
      fontSize: '14px',
      outline: 'none',
    },
    alert: (type) => ({
      padding: '10px 14px',
      borderRadius: '8px',
      marginBottom: '16px',
      fontSize: '13.5px',
      fontWeight: '500',
      backgroundColor: type === 'success' ? '#dcfce7' : '#fee2e2',
      color: type === 'success' ? '#166534' : '#991b1b',
      border: `1px solid ${type === 'success' ? '#86efac' : '#fca5a5'}`,
    }),
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
      gap: '20px',
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)',
      border: '1px solid #e2e8f0',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    },
    badgeRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '10px',
    },
    statusBadge: {
      backgroundColor: '#eff6ff',
      color: '#3b66f5',
      padding: '4px 10px',
      borderRadius: '999px',
      fontSize: '11.5px',
      fontWeight: '600',
    },
    seatBadge: (seatsLeft) => ({
      backgroundColor: seatsLeft > 5 ? '#ecfdf5' : seatsLeft > 0 ? '#fef3c7' : '#fee2e2',
      color: seatsLeft > 5 ? '#059669' : seatsLeft > 0 ? '#d97706' : '#dc2626',
      padding: '4px 10px',
      borderRadius: '999px',
      fontSize: '11.5px',
      fontWeight: '600',
    }),
    title: {
      margin: '0 0 8px',
      fontSize: '18px',
      fontWeight: '700',
      color: '#0f172a',
    },
    desc: {
      margin: '0 0 14px',
      fontSize: '13.5px',
      color: '#475569',
      lineHeight: '1.45',
    },
    meta: {
      fontSize: '12.5px',
      color: '#64748b',
      marginBottom: '6px',
    },
    btn: (disabled, isBooked) => ({
      width: '100%',
      padding: '10px',
      marginTop: '14px',
      borderRadius: '8px',
      border: 'none',
      fontWeight: '600',
      fontSize: '14px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      backgroundColor: isBooked ? '#10b981' : disabled ? '#cbd5e1' : '#3b66f5',
      color: '#ffffff',
      transition: 'background 0.2s',
    }),
  };

  if (loading) {
    return <p style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>Loading events...</p>;
  }

  return (
    <div>
      <div style={styles.topBar}>
        <h3 style={styles.heading}>Available Events ({filteredEvents.length})</h3>
        <input
          type="text"
          placeholder="Search by event name or city..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {statusMsg.text && <div style={styles.alert(statusMsg.type)}>{statusMsg.text}</div>}

      {filteredEvents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#fff', borderRadius: '12px' }}>
          <p style={{ color: '#64748b', margin: 0 }}>No events available right now.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {filteredEvents.map((ev) => {
            const totalCapacity = ev.capacity || 0;
            const bookedCount = ev.bookedCount || 0;
            const seatsLeft =
              ev.availableSeats !== undefined ? ev.availableSeats : totalCapacity - bookedCount;
            const isAlreadyBooked = bookedEventIds.includes(ev.id);
            const isSoldOut = totalCapacity > 0 && seatsLeft <= 0;

            return (
              <div key={ev.id} style={styles.card}>
                <div>
                  <div style={styles.badgeRow}>
                    <span style={styles.statusBadge}>{ev.status || 'PUBLISHED'}</span>
                    <span style={styles.seatBadge(seatsLeft)}>
                      {isSoldOut ? 'Housefull (0 left)' : `${seatsLeft} / ${totalCapacity} seats left`}
                    </span>
                  </div>

                  <h4 style={styles.title}>{ev.title}</h4>
                  <p style={styles.desc}>{ev.description || 'Join us for this session!'}</p>

                  <div style={styles.meta}>
                    <strong>Date & Time:</strong> {formatDateTime(ev.eventDate)}
                  </div>
                  <div style={styles.meta}>
                    <strong>Location:</strong> {ev.location || 'TBA'}
                  </div>
                </div>

                <button
                  disabled={isAlreadyBooked || isSoldOut || bookingId === ev.id}
                  onClick={() => handleRegisterEvent(ev.id)}
                  style={styles.btn(isAlreadyBooked || isSoldOut, isAlreadyBooked)}
                >
                  {bookingId === ev.id
                    ? 'Booking...'
                    : isAlreadyBooked
                    ? 'Registered ✓'
                    : isSoldOut
                    ? 'Sold Out'
                    : 'Register Now'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BrowseEvents;