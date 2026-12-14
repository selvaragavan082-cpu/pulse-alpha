import React, { useState } from 'react';
import { Activity, Globe, Eye, EyeOff, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import '../styles/Auth.css';

export default function Register({ onNavigate }) {
  const { register } = useAuth();
  const { t, resetLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setLoading(true);
      await register(name.trim(), email.trim(), password);
      onNavigate('home');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginBottom: '6px' }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '6px 10px', fontSize: '12px' }}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={14} color="#facc15" /> : <Moon size={14} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '6px 10px', fontSize: '12px' }}
            onClick={resetLanguage}
          >
            <Globe size={14} />
            <span>{t('changeLang')}</span>
          </button>
        </div>

        <div className="auth-header">
          <Activity size={36} color="var(--accent-primary)" />
          <h1 className="auth-title">{t('createAccount')}</h1>
          <p className="auth-sub">{t('createAccSub')}</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <input
          type="text"
          className="form-input"
          placeholder={t('fullNamePlaceholder')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          className="form-input"
          placeholder={t('emailPlaceholder')}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="password-field-wrap">
          <input
            type={showPassword ? 'text' : 'password'}
            className="form-input"
            placeholder={t('passwordPlaceholder')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="password-toggle-btn"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? t('creatingAcc') : t('registerBtn')}
        </button>

        <div className="auth-footer">
          <button type="button" className="auth-link" onClick={() => onNavigate('login')}>
            {t('alreadyHaveAcc')}
          </button>
          <button type="button" className="auth-guest-btn" onClick={() => onNavigate('home')}>
            {t('offlineModeBtn')}
          </button>
        </div>
      </form>
    </div>
  );
}