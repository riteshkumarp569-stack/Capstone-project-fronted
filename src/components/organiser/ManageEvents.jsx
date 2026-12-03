import React, { useState } from 'react';
import EventFormModal from './EventFormModal';

const ManageEvents = ({ events, onRefresh, onViewParticipants }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [actionMsg, setActionMsg] = useState({ type: '', text: '' });

  const token = localStorage.getItem('token');

  const formatDateTime = (isoString) => {
    if (!isoString) return 'TBA';
    const d = new Date(isoString);
    return isNaN(d.getTime())
      ? isoString
      : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  };

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ev) => {
    setEditingEvent(ev);
    setIsModalOpen(true);
  };

  // Exact endpoint from EventController: PATCH /api/events/{id}/publish (No Body)
  const handlePublishEvent = async (eventId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/events/${eventId}/publish`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setActionMsg({ type: 'success', text: 'Event published successfully! Now visible to participants.' });
        onRefresh();
      } else {
        setActionMsg({ type: 'error', text: 'Failed to publish event.' });
      }
    } catch (err) {
      setActionMsg({ type: 'error', text: 'Server error while publishing event.' });
    }
  };

  // DELETE /api/events/{id}
  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/events/${eventId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setActionMsg({ type: 'success', text: 'Event deleted successfully.' });
        onRefresh();
      } else {
        setActionMsg({ type: 'error', text: 'Could not delete event.' });
      }
    } catch (err) {
      setActionMsg({ type: 'error', text: 'Server error while deleting event.' });
    }
  };

  const styles = {
    headerRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
    },
    heading: {
      margin: 0,
      fontSize: '20px',
      fontWeight: '700',
      color: '#1e293b',
    },
    createBtn: {
      backgroundColor: '#3b66f5',
      color: '#ffffff',
      border: 'none',
      padding: '10px 18px',
      borderRadius: '8px',
      fontWeight: '600',
      fontSize: '14px',
      cursor: 'pointer',
      boxShadow: '0 4px 10px rgba(59, 102, 245, 0.25)',
    },
    alert: (type) => ({
      padding: '10px 14px',
      borderRadius: '8px',
      marginBottom: '16px',
      fontSize: '13.5px',
      backgroundColor: type === 'success' ? '#dcfce7' : '#fee2e2',
      color: type === 'success' ? '#166534' : '#991b1b',
    }),
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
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
    statusBadge: (status) => ({
      padding: '4px 10px',
      borderRadius: '999px',
      fontSize: '11px',
      fontWeight: '700',
      backgroundColor: status === 'PUBLISHED' ? '#dcfce7' : '#fef3c7',
      color: status === 'PUBLISHED' ? '#15803d' : '#b45309',
    }),
    progressTrack: {
      width: '100%',
      height: '8px',
      backgroundColor: '#e2e8f0',
      borderRadius: '999px',
      overflow: 'hidden',
      marginTop: '6px',
    },
    progressFill: (percent) => ({
      width: `${Math.min(percent, 100)}%`,
      height: '100%',
      backgroundColor: percent >= 90 ? '#ef4444' : '#3b66f5',
    }),
    actionBar: {
      display: 'flex',
      gap: '8px',
      marginTop: '16px',
      paddingTop: '12px',
      borderTop: '1px solid #f1f5f9',
      flexWrap: 'wrap',
    },
    smallBtn: (bg, color) => ({
      padding: '6px 11px',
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
    <div>
      <div style={styles.headerRow}>
        <h3 style={styles.heading}>Managed Events ({events.length})</h3>
        <button onClick={handleOpenCreate} style={styles.createBtn}>
          + Create Event
        </button>
      </div>

      {actionMsg.text && <div style={styles.alert(actionMsg.type)}>{actionMsg.text}</div>}

      {events.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '45px', backgroundColor: '#fff', borderRadius: '12px' }}>
          <p style={{ color: '#64748b', marginBottom: '14px' }}>No events created yet.</p>
          <button onClick={handleOpenCreate} style={styles.createBtn}>
            Create Your First Event
          </button>
        </div>
      ) : (
        <div style={styles.grid}>
          {events.map((ev) => {
            const capacity = ev.capacity || 100;
            const booked =
              ev.bookedCount ??
              (ev.availableSeats !== undefined ? capacity - ev.availableSeats : 0);
            const fillPercent = Math.round((booked / capacity) * 100);
            const isPublished = (ev.status || '').toUpperCase() === 'PUBLISHED';

            return (
              <div key={ev.id} style={styles.card}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#3b66f5' }}>
                      Event #{ev.id}
                    </span>
                    <span style={styles.statusBadge(ev.status || 'DRAFT')}>
                      {ev.status || 'DRAFT'}
                    </span>
                  </div>

                  <h4 style={{ margin: '0 0 6px', fontSize: '18px', color: '#0f172a' }}>{ev.title}</h4>
                  <p style={{ margin: '0 0 10px', fontSize: '13px', color: '#475569' }}>
                    {ev.description}
                  </p>
                  <p style={{ margin: '0 0 12px', fontSize: '12.5px', color: '#64748b' }}>
                    {formatDateTime(ev.eventDate)} • {ev.location}
                  </p>

                  <div style={{ marginTop: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#475569' }}>
                      <span>Seat Capacity</span>
                      <strong>{booked} / {capacity} ({fillPercent}%)</strong>
                    </div>
                    <div style={styles.progressTrack}>
                      <div style={styles.progressFill(fillPercent)}></div>
                    </div>
                  </div>
                </div>

                <div style={styles.actionBar}>
                  {!isPublished && (
                    <button
                      onClick={() => handlePublishEvent(ev.id)}
                      style={styles.smallBtn('#10b981', '#ffffff')}
                    >
                      Publish Now
                    </button>
                  )}
                  <button
                    onClick={() => onViewParticipants(ev)}
                    style={styles.smallBtn('#eff6ff', '#3b66f5')}
                  >
                    Bookings
                  </button>
                  <button
                    onClick={() => handleOpenEdit(ev)}
                    style={styles.smallBtn('#f1f5f9', '#334155')}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteEvent(ev.id)}
                    style={styles.smallBtn('#fee2e2', '#dc2626')}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <EventFormModal
          eventToEdit={editingEvent}
          onClose={() => setIsModalOpen(false)}
          onSaved={() => {
            setActionMsg({
              type: 'success',
              text: editingEvent ? 'Event updated successfully!' : 'Event created as DRAFT! Click "Publish Now" to make it live.',
            });
            onRefresh();
          }}
        />
      )}
    </div>
  );
};

export default ManageEvents;