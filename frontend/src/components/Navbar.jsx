import React, { useState, useRef, useEffect } from 'react';
import {
  Activity,
  CalendarDays,
  FileText,
  CalendarHeart,
  HeartPulse,
  TrendingUp,
  CheckSquare,
  Moon,
  Sun,
  LogIn,
  LogOut,
  Globe,
  MoreVertical,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import HomeMasterAI from './HomeMasterAI';
import '../styles/Navbar.css';

export default function Navbar({ activePage, onNavigate }) {
  const { user, logout } = useAuth();
  const { t, resetLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const menuWrapRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  if (activePage === 'login' || activePage === 'register') return null;

  const navItems = [
    { key: 'home', label: t('navCalendar'), icon: CalendarDays },
    { key: 'documents', label: t('navDocuments'), icon: FileText },
    { key: 'dates', label: t('navDates'), icon: CalendarHeart },
    { key: 'health', label: t('navHealth'), icon: HeartPulse },
    { key: 'career', label: t('navCareer'), icon: TrendingUp },
    { key: 'todo', label: t('navTodo'), icon: CheckSquare },
    { key: 'sleep', label: t('navSleep'), icon: Moon },
  ];

  const activeNavObj = navItems.find((item) => item.key === activePage) || navItems[0];
  const ActiveNavIcon = activeNavObj.icon;

  const handleNavClick = (key) => {
    setMobileMenuOpen(false);
    onNavigate(key);
  };

  return (
    <div className="pulse-shell-header-stack">
      <style>{`
        .pulse-shell-header-stack {
          width: 100%;
          max-width: 980px;
          margin: 0 auto 14px auto;
          display: flex;
          flex-direction: column;
          gap: 10px;
          box-sizing: border-box;
        }

        .pulse-top-brand-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          padding: 6px 2px;
        }

        .pulse-brand-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .pulse-brand-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .pulse-ask-ai-pill {
          border-color: rgba(59, 130, 246, 0.55) !important;
          background: rgba(59, 130, 246, 0.14) !important;
          color: #2563eb !important;
          font-weight: 700;
        }

        .pulse-ask-ai-pill.active {
          background: #2563eb !important;
          color: #ffffff !important;
        }

        .pulse-nav-desktop {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .pulse-nav-mobile-wrap {
          display: none;
          position: relative;
        }

        .pulse-mobile-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 9px 13px;
          border-radius: 13px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.32));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
        }

        .pulse-mobile-current {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 13.5px;
          font-weight: 800;
          color: var(--accent-primary, #38bdf8);
        }

        .pulse-three-dot-btn {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.12));
          color: inherit;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .pulse-mobile-dropdown {
          position: absolute;
          top: calc(100% + 6px);
          right: 0;
          width: 220px;
          z-index: 1200;
          border-radius: 14px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-card, #0f172a);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
          padding: 6px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .pulse-mobile-menu-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 9px 12px;
          border-radius: 10px;
          border: none;
          background: transparent;
          color: var(--text-primary, inherit);
          font-size: 13.5px;
          font-weight: 700;
          text-align: left;
          cursor: pointer;
        }

        .pulse-mobile-menu-item:hover {
          background: rgba(59, 130, 246, 0.14);
        }

        .pulse-mobile-menu-item.active {
          background: rgba(59, 130, 246, 0.22);
          color: #38bdf8;
        }

        @media (max-width: 768px) {
          .pulse-nav-desktop {
            display: none !important;
          }

          .pulse-nav-mobile-wrap {
            display: block;
          }
        }
      `}</style>

      {/* 1. TOP BRAND HEADER + DARK/LIGHT | LANGUAGE | ✨ ASK AI | LOGOUT */}
      <header className="home-topbar pulse-top-brand-bar">
        <div className="pulse-brand-left">
          <Activity size={28} color="var(--accent-primary)" />
          <div>
            <h1 className="brand-title">PulseAlpha</h1>
            <p className="brand-subtitle">
              {user ? `${t('cloudSynced')} • ${user.name}` : t('brandSub')}
            </p>
          </div>
        </div>

        <div className="pulse-brand-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={16} color="#facc15" /> : <Moon size={16} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={resetLanguage}
            title={t('changeLang')}
          >
            <Globe size={16} />
            <span>{t('changeLang')}</span>
          </button>

          {/* Compact ✨ Ask AI button placed right between Language and Logout */}
          <button
            type="button"
            className={`btn-secondary pulse-ask-ai-pill ${aiPanelOpen ? 'active' : ''}`}
            onClick={() => setAiPanelOpen((v) => !v)}
            title="Ask PulseAlpha AI"
          >
            <Sparkles size={15} />
            <span>Ask AI</span>
          </button>

          {user ? (
            <button type="button" className="btn-secondary" onClick={logout}>
              <LogOut size={16} />
              <span>{t('logout')}</span>
            </button>
          ) : (
            <button type="button" className="btn-secondary" onClick={() => onNavigate('login')}>
              <LogIn size={16} />
              <span>{t('cloudLogin')}</span>
            </button>
          )}
        </div>
      </header>

      {/* 2. EXPANDABLE MASTER AI CHAT BOX (Opens only when ✨ Ask AI is tapped) */}
      {aiPanelOpen && <HomeMasterAI onClose={() => setAiPanelOpen(false)} />}

      {/* 3. MODULE NAVIGATION BAR (Desktop Full Bar + Mobile Three-Dot Menu) */}
      <nav className="quick-nav pulse-nav-desktop" aria-label="Module Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              className={`quick-nav-item ${activePage === item.key ? 'active' : ''}`}
              onClick={() => handleNavClick(item.key)}
            >
              <Icon size={15} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile / Narrow Screen Three-Dot Menu */}
      <div className="pulse-nav-mobile-wrap" ref={menuWrapRef}>
        <div className="pulse-mobile-bar">
          <span className="pulse-mobile-current">
            <ActiveNavIcon size={16} />
            <span>{activeNavObj.label}</span>
          </span>

          <button
            type="button"
            className="pulse-three-dot-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Open Modules Menu"
            title="Modules Menu"
          >
            {mobileMenuOpen ? <X size={18} /> : <MoreVertical size={18} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="pulse-mobile-dropdown" role="menu">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="menuitem"
                  className={`pulse-mobile-menu-item ${activePage === item.key ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.key)}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}