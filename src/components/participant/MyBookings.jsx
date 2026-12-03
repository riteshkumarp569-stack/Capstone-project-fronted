import React, { useState, useEffect } from 'react';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const token = localStorage.getItem('token');

  const formatDateTime = (isoString) => {
    if (!isoString) return 'TBA';
    const d = new Date(isoString);
    return isNaN(d.getTime())
      ? isoString
      : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  };

  // API 2: GET /api/bookings/my
  const fetchMyBookings = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/bookings/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setBookings(data);
      }
    } catch (error) {
      setStatusMsg({ type: 'error', text: 'Failed to load your bookings.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBookings();
  }, []);

  // API 3: PATCH /api/bookings/{bookingId}/cancel (No Body)
  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    setCancellingId(bookingId);
    setStatusMsg({ type: '', text: '' });

    try {
      const response = await fetch(`${process.env.VITE_APP_BACKEND_URL}/api/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setStatusMsg({ type: 'success', text: 'Booking cancelled and seat released.' });
        fetchMyBookings();
      } else {
        const data = await response.json().catch(() => ({}));
        setStatusMsg({ type: 'error', text: data.message || 'Failed to cancel booking.' });
      }
    } catch (error) {
      setStatusMsg({ type: 'error', text: 'Server error while cancelling booking.' });
    } finally {
      setCancellingId(null);
    }
  };

  const styles = {
    heading: {
      margin: '0 0 18px',
      fontSize: '20px',
      fontWeight: '700',
      color: '#1e293b',
    },
    alert: (type) => ({
      padding: '10px 14px',
      borderRadius: '8px',
      marginBottom: '16px',
      fontSize: '13.5px',
      fontWeight: '500',
      backgroundColor: type === 'success' ? '#dcfce7' : '#fee2e2',
      color: type === 'success' ? '#166534' : '#991b1b',
    }),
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
    statusBadge: (status) => ({
      padding: '4px 10px',
      borderRadius: '999px',
      fontSize: '11.5px',
      fontWeight: '600',
      backgroundColor: status === 'CANCELLED' ? '#fee2e2' : '#dcfce7',
      color: status === 'CANCELLED' ? '#dc2626' : '#16a34a',
    }),
    cancelBtn: {
      padding: '6px 12px',
      backgroundColor: '#ef4444',
      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '12.5px',
      fontWeight: '600',
      cursor: 'pointer',
    },
  };

  if (loading) {
    return <p style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>Loading booking history...</p>;
  }

  return (
    <div>
      <h3 style={styles.heading}>My Booking History ({bookings.length})</h3>

      {statusMsg.text && <div style={styles.alert(statusMsg.type)}>{statusMsg.text}</div>}

      {bookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#fff', borderRadius: '12px' }}>
          <p style={{ color: '#64748b', margin: 0 }}>You haven't registered for any events yet.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Booking ID</th>
                <th style={styles.th}>Event Title</th>
                <th style={styles.th}>Date & Location</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => {
                const isCancelled = booking.status === 'CANCELLED';
                const evDate = booking.event?.eventDate || booking.eventDate;
                const evLoc = booking.event?.location || booking.location || '';

                return (
                  <tr key={booking.id}>
                    <td style={styles.td}>#{booking.id}</td>
                    <td style={{ ...styles.td, fontWeight: '600' }}>
                      {booking.event?.title || booking.eventTitle || 'Event'}
                    </td>
                    <td style={styles.td}>
                      <div>{formatDateTime(evDate)}</div>
                      <small style={{ color: '#64748b' }}>{evLoc}</small>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.statusBadge(booking.status)}>
                        {booking.status || 'CONFIRMED'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {!isCancelled ? (
                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          disabled={cancellingId === booking.id}
                          style={styles.cancelBtn}
                        >
                          {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                        </button>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '12.5px' }}>Cancelled</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyBookings;