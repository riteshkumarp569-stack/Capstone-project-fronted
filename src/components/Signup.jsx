import React, { useState } from 'react';

const Signup = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'PARTICIPANT',
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setMessage({ type: 'error', text: 'Please accept all terms & conditions.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Account created! Redirecting to login...' });
        setFormData({ name: '', email: '', password: '', role: 'PARTICIPANT' });
        setAcceptedTerms(false);
        setTimeout(() => onSwitchToLogin(), 1500);
      } else {
        setMessage({ type: 'error', text: data.message || 'Registration failed!' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Backend server error .' });
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    card: {
      position: 'relative',
      width: '360px',
      height: '520px',
      backgroundColor: '#3b66f5',
      borderRadius: '12px',
      boxShadow: '0 15px 35px rgba(59, 102, 245, 0.25)',
      overflow: 'hidden',
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      boxSizing: 'border-box',
    },
    header: {
      padding: '28px 0 12px',
      textAlign: 'center',
    },
    title: {
      margin: 0,
      fontSize: '26px',
      fontWeight: '600',
      color: '#ffffff',
      letterSpacing: '0.5px',
    },
    roleWrapper: {
      marginTop: '10px',
      display: 'inline-flex',
      backgroundColor: '#2b52d9',
      padding: '4px',
      borderRadius: '999px',
    },
    roleBtn: (isActive) => ({
      border: 'none',
      backgroundColor: isActive ? '#ffffff' : 'transparent',
      color: isActive ? '#3b66f5' : '#dbeafe',
      padding: '4px 14px',
      fontSize: '11.5px',
      fontWeight: '600',
      borderRadius: '999px',
      cursor: 'pointer',
      boxShadow: isActive ? '0 2px 4px rgba(0,0,0,0.12)' : 'none',
      transition: 'all 0.2s ease',
    }),
    alert: (type) => ({
      margin: '0 28px 10px',
      padding: '6px 10px',
      borderRadius: '6px',
      fontSize: '11.5px',
      textAlign: 'center',
      color: '#ffffff',
      backgroundColor: type === 'success' ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)',
      border: `1px solid ${type === 'success' ? '#6ee7b7' : '#fca5a5'}`,
    }),
    form: {
      padding: '0 28px',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
      marginTop: '6px',
    },
    input: {
      width: '100%',
      height: '44px',
      padding: '0 16px',
      borderRadius: '6px',
      border: 'none',
      backgroundColor: '#ffffff',
      color: '#333333',
      fontSize: '14px',
      outline: 'none',
      boxSizing: 'border-box',
      boxShadow: '0 2px 5px rgba(0,0,0,0.06)',
    },
    checkboxRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      paddingTop: '2px',
    },
    checkbox: {
      width: '15px',
      height: '15px',
      cursor: 'pointer',
      accentColor: '#ffffff',
    },
    checkboxLabel: {
      fontSize: '12.5px',
      color: 'rgba(255, 255, 255, 0.92)',
      cursor: 'pointer',
    },
    submitBtn: {
      width: '100%',
      height: '44px',
      marginTop: '4px',
      backgroundColor: '#ffffff',
      color: '#333333',
      fontSize: '15px',
      fontWeight: '600',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
    },
    bottomCurve: {
      position: 'absolute',
      bottom: '-55px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '135%',
      height: '125px',
      backgroundColor: '#ffffff',
      borderTopLeftRadius: '100%',
      borderTopRightRadius: '100%',
      display: 'flex',
      justifyContent: 'center',
      paddingTop: '20px',
      cursor: 'pointer',
      boxShadow: '0 -4px 15px rgba(0,0,0,0.05)',
    },
    bottomText: {
      color: '#6b7280',
      fontSize: '21px',
      fontWeight: '600',
    },
  };

  return (
    <div style={styles.card}>
      {/* Header + Role Switcher */}
      <div style={styles.header}>
        <h2 style={styles.title}>Signup</h2>
        <div style={styles.roleWrapper}>
          <button
            type="button"
            style={styles.roleBtn(formData.role === 'PARTICIPANT')}
            onClick={() => setFormData({ ...formData, role: 'PARTICIPANT' })}
          >
            Participant
          </button>
          <button
            type="button"
            style={styles.roleBtn(formData.role === 'ORGANISER')}
            onClick={() => setFormData({ ...formData, role: 'ORGANISER' })}
          >
            Organiser
          </button>
        </div>
      </div>

      {/* Status Message */}
      {message.text && <div style={styles.alert(message.type)}>{message.text}</div>}

      {/* Form */}
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          name="name"
          placeholder="Full name"
          value={formData.name}
          onChange={handleChange}
          required
          style={styles.input}
        />
        <input
          type="email"
          name="email"
          placeholder="Email address"
          value={formData.email}
          onChange={handleChange}
          required
          style={styles.input}
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <div style={styles.checkboxRow}>
          <input
            type="checkbox"
            id="terms"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            style={styles.checkbox}
          />
          <label htmlFor="terms" style={styles.checkboxLabel}>
            I accept all terms & conditions
          </label>
        </div>

        <button type="submit" disabled={loading} style={styles.submitBtn}>
          {loading ? 'Please wait...' : 'Signup'}
        </button>
      </form>

      {/* Bottom White Curved Switch */}
      <div onClick={onSwitchToLogin} style={styles.bottomCurve}>
        <span style={styles.bottomText}>Login</span>
      </div>
    </div>
  );
};

export default Signup;