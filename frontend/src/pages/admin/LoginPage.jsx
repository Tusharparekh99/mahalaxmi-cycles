import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogoSvg, ThemeIconSvg } from '../../components/SvgArt';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { usePageSeo } from '../../utils/seo';

export default function LoginPage() {
  const { publicData, login, toast, toggleTheme, openModal } = useApp();
  usePageSeo({ title: 'Admin Login — MahaLaxmi Cycles', path: '/admin/login', noindex: true });
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast('Enter Admin mobile/email and password.', 'danger');
      return;
    }
    setSubmitting(true);
    try {
      const auth = await login(username.trim(), password, remember);
      toast(`Welcome back, ${auth.name}!`, 'success');
      navigate('/admin');
    } catch (err) {
      toast(err.message || 'Invalid Admin credentials.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const openForgotModal = () => {
    openModal('Password Recovery (Brevo Email)', (close) => {
      let step = 'request';
      const ModalBody = () => {
        const [u, setU] = useState(username || '9537272718');
        const [code, setCode] = useState('');
        const [newPw, setNewPw] = useState('');
        const [sent, setSent] = useState(false);
        const [busy, setBusy] = useState(false);

        const reqReset = async (ev) => {
          ev.preventDefault();
          setBusy(true);
          try {
            await api.forgotPassword(u);
            setSent(true);
            toast('Reset code sent via Brevo Email (if configured).', 'success');
          } catch (err) {
            toast(err.message, 'danger');
          } finally {
            setBusy(false);
          }
        };

        const confirmReset = async (ev) => {
          ev.preventDefault();
          setBusy(true);
          try {
            await api.resetPassword({ username: u, code, newPassword: newPw });
            toast('Password updated! You can sign in now.', 'success');
            close();
          } catch (err) {
            toast(err.message, 'danger');
          } finally {
            setBusy(false);
          }
        };

        return !sent ? (
          <form onSubmit={reqReset}>
            <p className="muted" style={{ fontSize: 13 }}>Enter your Admin mobile or email to receive a 6-digit password reset code via Brevo.</p>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label className="form-label">Admin Username / Mobile / Email *</label>
              <input className="input" value={u} onChange={(e) => setU(e.target.value)} required />
            </div>
            <button type="submit" disabled={busy} className="btn btn-primary">{busy ? 'Sending...' : 'Send Reset Code'}</button>
          </form>
        ) : (
          <form onSubmit={confirmReset}>
            <div className="form-group" style={{ marginBottom: 10 }}>
              <label className="form-label">6-Digit Reset Code *</label>
              <input className="input" value={code} onChange={(e) => setCode(e.target.value)} required />
            </div>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label className="form-label">New Password (min 6 chars) *</label>
              <input className="input" type="password" minLength={6} value={newPw} onChange={(e) => setNewPw(e.target.value)} required />
            </div>
            <button type="submit" disabled={busy} className="btn btn-primary">{busy ? 'Resetting...' : 'Reset Password'}</button>
          </form>
        );
      };
      return <ModalBody />;
    });
  };

  return (
    <div className="login-page">
      <div className="card login-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <Link to="/" className="btn btn-ghost btn-sm">← Public Site</Link>
          <button type="button" className="theme-icon-btn" onClick={toggleTheme} aria-label="Toggle Theme" title="Dark / Light Mode">
            <ThemeIconSvg />
          </button>
        </div>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div data-brand-target="logo" style={{ width: 152, height: 80, margin: '0 auto 12px', color: 'var(--text-primary)' }}>
            <BrandLogoSvg lightOnDark="auto" />
          </div>
          <h1 style={{ margin: 0, fontSize: 'clamp(25px, 5.5vw, 30px)', fontWeight: 800, letterSpacing: '-0.02em' }}>{publicData.settings.shopName} Admin</h1>
          <p className="muted" style={{ margin: '6px 0 0', fontSize: 13.5 }}>Admin-Only Retail &amp; Workshop Login</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: 12 }}>
            <label className="form-label">Admin Mobile / Email</label>
            <input
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="9537272718 or 9998597798"
              autoComplete="username"
            />
          </div>
          <div className="form-group" style={{ marginBottom: 12 }}>
            <label className="form-label">Password</label>
            <div className="password-wrap">
              <input
                className="input"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter password"
                autoComplete="current-password"
                style={{ paddingRight: 64 }}
              />
              <button type="button" className="password-toggle" onClick={() => setShowPw((p) => !p)}>
                {showPw ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, fontSize: 13 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me
            </label>
            <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '2px 6px' }} onClick={openForgotModal}>
              Forgot Password?
            </button>
          </div>
          <button type="submit" disabled={submitting} className="btn btn-primary btn-lg" style={{ width: '100%' }}>
            {submitting ? 'Signing In...' : 'Sign In as Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
