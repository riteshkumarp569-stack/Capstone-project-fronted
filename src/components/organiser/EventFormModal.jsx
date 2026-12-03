import React, { useState, useEffect } from 'react';

const EventFormModal = ({ eventToEdit, onClose, onSaved }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    eventDate: '',
    capacity: 100,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (eventToEdit) {
      // Convert "2027-01-15T10:00:00" -> "2027-01-15T10:00" for datetime-local input
      const formattedInputDate = eventToEdit.eventDate
        ? eventToEdit.eventDate.slice(0, 16)
        : '';

      setFormData({
        title: eventToEdit.title || '',
        description: eventToEdit.description || '',
        location: eventToEdit.location || '',
        eventDate: formattedInputDate,
        capacity: eventToEdit.capacity || 100,
      });
    }
  }, [eventToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'capacity' ? Number(value) : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Ensure exact LocalDateTime format: "YYYY-MM-DDTHH:mm:ss"
    const normalizedEventDate =
      formData.eventDate.length === 16 ? `${formData.eventDate}:00` : formData.eventDate;

    const payload = {
      title: formData.title,
      description: formData.description,
      location: formData.location,
      eventDate: normalizedEventDate,
      capacity: Number(formData.capacity),
    };

    const url = eventToEdit
      ? `${import.meta.env.VITE_APP_BACKEND_URL}/api/events/${eventToEdit.id}`
      : `${import.meta.env.VITE_APP_BACKEND_URL}/api/events`;
    const method = eventToEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        onSaved();
        onClose();
      } else {
        const data = await response.json().catch(() => ({}));
        setError(data.message || 'Failed to save event.');
      }
    } catch (err) {
      setError('Server error while saving event.');
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.55)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '16px',
    },
    modal: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      width: '100%',
      maxWidth: '460px',
      padding: '24px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.18)',
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '18px',
      borderBottom: '1px solid #e2e8f0',
      paddingBottom: '12px',
    },
    title: {
      margin: 0,
      fontSize: '19px',
      fontWeight: '700',
      color: '#1e293b',
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      fontSize: '20px',
      color: '#64748b',
      cursor: 'pointer',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '13px',
    },
    label: {
      fontSize: '12.5px',
      fontWeight: '600',
      color: '#475569',
      marginBottom: '4px',
      display: 'block',
    },
    input: {
      width: '100%',
      padding: '10px 12px',
      borderRadius: '6px',
      border: '1px solid #cbd5e1',
      fontSize: '14px',
      outline: 'none',
      boxSizing: 'border-box',
    },
    row: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '12px',
    },
    footer: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '10px',
      marginTop: '10px',
    },
    cancelBtn: {
      padding: '10px 16px',
      borderRadius: '6px',
      border: '1px solid #cbd5e1',
      backgroundColor: '#ffffff',
      color: '#475569',
      fontWeight: '600',
      cursor: 'pointer',
    },
    saveBtn: {
      padding: '10px 20px',
      borderRadius: '6px',
      border: 'none',
      backgroundColor: '#3b66f5',
      color: '#ffffff',
      fontWeight: '600',
      cursor: 'pointer',
    },
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h3 style={styles.title}>{eventToEdit ? 'Edit Event' : 'Create New Event'}</h3>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        {error && (
          <div style={{ padding: '8px 12px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px', fontSize: '13px', marginBottom: '12px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div>
            <label style={styles.label}>Event Title *</label>
            <input
              type="text"
              name="title"
              placeholder="e.g., Java Workshop"
              value={formData.title}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div>
            <label style={styles.label}>Description *</label>
            <textarea
              name="description"
              rows="3"
              placeholder="e.g., Learn Core Java and Spring Boot"
              value={formData.description}
              onChange={handleChange}
              required
              style={{ ...styles.input, resize: 'vertical' }}
            />
          </div>

          <div style={styles.row}>
            <div>
              <label style={styles.label}>Location *</label>
              <input
                type="text"
                name="location"
                placeholder="e.g., Bhopal"
                value={formData.location}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>
            <div>
              <label style={styles.label}>Seat Capacity *</label>
              <input
                type="number"
                name="capacity"
                min="1"
                value={formData.capacity}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>
          </div>

          <div>
            <label style={styles.label}>Event Date & Time *</label>
            <input
              type="datetime-local"
              name="eventDate"
              value={formData.eventDate}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.footer}>
            <button type="button" onClick={onClose} style={styles.cancelBtn}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={styles.saveBtn}>
              {loading ? 'Saving...' : eventToEdit ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventFormModal;