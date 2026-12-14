import React from 'react';
import {
  CalendarDays,
  FileText,
  CalendarHeart,
  HeartPulse,
  TrendingUp,
  CheckSquare,
  Moon,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import '../styles/Navbar.css';

export default function Navbar({ activePage, onNavigate }) {
  const { t } = useLanguage();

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

  return (
    <nav className="quick-nav" aria-label="Module Navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            className={`quick-nav-item ${activePage === item.key ? 'active' : ''}`}
            onClick={() => onNavigate(item.key)}
          >
            <Icon size={15} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}