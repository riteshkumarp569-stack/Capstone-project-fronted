import React, { useState } from 'react';

const Login = ({ onSwitchToSignup, onLoginSuccess }) => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`${import.meta.env.VITE_APP_BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role || 'PARTICIPANT');
        localStorage.setItem('userName', data.name || credentials.email.split('@')[0]);
        setMessage({ type: 'success', text: 'Login successful!' });

        setTimeout(() => {
          onLoginSuccess({
            token: data.token,
            role: data.role || 'PARTICIPANT',
            name: data.name || credentials.email.split('@')[0],
          });
        }, 600);
      } else {
        setMessage({ type: 'error', text: data.message || 'Invalid credentials!' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Backend server error.' });
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    card: {
      position: 'relative',
      width: '360px',
      height: '520px',
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 15px 35px rgba(0, 0, 0, 0.08)',
      overflow: 'hidden',
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      boxSizing: 'border-box',
    },
    topBlue: {
      position: 'relative',
      height: '105px',
      backgroundColor: '#3b66f5',
      display: 'flex',
      justifyContent: 'center',
      paddingTop: '24px',
      cursor: 'pointer',
    },
    topSignupText: {
      fontSize: '23px',
      fontWeight: '600',
      color: 'rgba(255, 255, 255, 0.8)',
    },
    whiteCurve: {
      position: 'absolute',
      bottom: '-42px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '135%',
      height: '70px',
      backgroundColor: '#ffffff',
      borderTopLeftRadius: '100%',
      borderTopRightRadius: '100%',
    },
    titleBox: {
      position: 'relative',
      zIndex: 10,
      textAlign: 'center',
      padding: '10px 0 24px',
    },
    title: {
      margin: 0,
      fontSize: '26px',
      fontWeight: '700',
      color: '#222222',
    },
    alert: (type) => ({
      margin: '0 28px 12px',
      padding: '6px 10px',
      borderRadius: '6px',
      fontSize: '11.5px',
      textAlign: 'center',
      color: type === 'success' ? '#065f46' : '#991b1b',
      backgroundColor: type === 'success' ? '#d1fae5' : '#fee2e2',
      border: `1px solid ${type === 'success' ? '#6ee7b7' : '#fca5a5'}`,
    }),
    form: {
      padding: '0 28px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
    },
    input: {
      width: '100%',
      height: '44px',
      padding: '0 16px',
      borderRadius: '6px',
      border: '1px solid #e5e7eb',
      backgroundColor: '#ffffff',
      color: '#333333',
      fontSize: '14px',
      outline: 'none',
      boxSizing: 'border-box',
    },
    forgotLink: {
      fontSize: '13px',
      color: '#6b7280',
      textDecoration: 'none',
      marginTop: '-4px',
    },
    submitBtn: {
      width: '100%',
      height: '44px',
      marginTop: '6px',
      backgroundColor: '#3b66f5',
      color: '#ffffff',
      fontSize: '15px',
      fontWeight: '600',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      boxShadow: '0 4px 12px rgba(59, 102, 245, 0.3)',
    },
  };

  return (
    <div style={styles.card}>
      <div onClick={onSwitchToSignup} style={styles.topBlue}>
        <span style={styles.topSignupText}>Signup</span>
        <div style={styles.whiteCurve}></div>
      </div>

      <div style={styles.titleBox}>
        <h2 style={styles.title}>Login</h2>
      </div>

      {message.text && <div style={styles.alert(message.type)}>{message.text}</div>}

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="email"
          name="email"
          placeholder="Email address"
          value={credentials.email}
          onChange={handleChange}
          required
          style={styles.input}
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={credentials.password}
          onChange={handleChange}
          required
          style={styles.input}
        />
        <a href="#forgot" style={styles.forgotLink}>
          Forgot password?
        </a>
        <button type="submit" disabled={loading} style={styles.submitBtn}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};

export default Login;