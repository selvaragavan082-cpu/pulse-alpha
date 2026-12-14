import React, { useState } from 'react';
import {
  Activity,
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import SmartCalendar from '../components/SmartCalendar';
import DayDetailsModal from '../components/DayDetailsModal';
import '../styles/HomeCalendar.css';

const SHORT_LIGHTS = {
  en: [
    { color: '#22c55e', label: 'Green : 8–60 Days Left' },
    { color: '#facc15', label: 'Yellow : 1–7 Days Left' },
    { color: '#ef4444', label: 'Red : Today (Urgent)' },
    { color: '#6b7280', label: 'Grey : Done / Past' },
  ],
  ta: [
    { color: '#22c55e', label: 'பச்சை : 8–60 நாட்கள் உள்ளன' },
    { color: '#facc15', label: 'மஞ்சள் : 1–7 நாட்கள் உள்ளன' },
    { color: '#ef4444', label: 'சிவப்பு : இன்று (அவசரம்)' },
    { color: '#6b7280', label: 'சாம்பல் : முடிந்தது / கடந்த தேதி' },
  ],
  hi: [
    { color: '#22c55e', label: 'हरा : 8–60 दिन बाकी' },
    { color: '#facc15', label: 'पीला : 1–7 दिन बाकी' },
    { color: '#ef4444', label: 'लाल : आज (जरूरी)' },
    { color: '#6b7280', label: 'ग्रे : पूरा / बीता हुआ' },
  ],
  te: [
    { color: '#22c55e', label: 'ఆకుపచ్చ : 8–60 రోజులు' },
    { color: '#facc15', label: 'పసుపు : 1–7 రోజులు' },
    { color: '#ef4444', label: 'ఎరుపు : ఈరోజు (అత్యవసరం)' },
    { color: '#6b7280', label: 'గ్రే : పూర్తయింది / గడిచినది' },
  ],
  kn: [
    { color: '#22c55e', label: 'ಹಸಿರು : 8–60 ದಿನಗಳು ಬಾಕಿ' },
    { color: '#facc15', label: 'ಹಳದಿ : 1–7 ದಿನಗಳು ಬಾಕಿ' },
    { color: '#ef4444', label: 'ಕೆಂಪು : ಇಂದು (ತುರ್ತು)' },
    { color: '#6b7280', label: 'ಬೂದು : ಮುಗಿದಿದೆ / ಕಳೆದ ದಿನ' },
  ],
  ml: [
    { color: '#22c55e', label: 'പച്ച : 8–60 ദിവസം ബാക്കി' },
    { color: '#facc15', label: 'മഞ്ഞ : 1–7 ദിവസം ബാക്കി' },
    { color: '#ef4444', label: 'ചുവപ്പ് : ഇന്ന് (അടിയന്തരം)' },
    { color: '#6b7280', label: 'ചാരനിറം : പൂർത്തിയായി / കഴിഞ്ഞത്' },
  ],
};

export default function HomeCalendar({ onNavigate }) {
  const { user, logout } = useAuth();
  const { t, resetLanguage, language, preferredLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const {
    documents,
    importantDates,
    healthLogs,
    careerGoals,
    todos,
    sleepSettings,
    dateMarkers,
    getEventsByDate,
  } = useLifeData();

  const [selectedDate, setSelectedDate] = useState(null);

  const activeLang = language || preferredLang || 'en';
  const lightsList = SHORT_LIGHTS[activeLang] || SHORT_LIGHTS.en;

  const modules = [
    {
      key: 'documents',
      title: t('navDocuments'),
      subtitle: `${documents.length} ${t('savedCount')}`,
      icon: FileText,
      color: '#38bdf8',
    },
    {
      key: 'dates',
      title: t('impTitle'),
      subtitle: `${importantDates.length} ${t('eventsCount')}`,
      icon: CalendarHeart,
      color: '#f472b6',
    },
    {
      key: 'health',
      title: t('healthTitle'),
      subtitle: `${healthLogs.length} ${t('logsCount')}`,
      icon: HeartPulse,
      color: '#34d399',
    },
    {
      key: 'career',
      title: t('careerTitle'),
      subtitle: `${careerGoals.length} ${t('targetsCount')}`,
      icon: TrendingUp,
      color: '#a78bfa',
    },
    {
      key: 'todo',
      title: t('todoTitle'),
      subtitle: `${todos.filter((item) => !item.completed).length} ${t('pendingCount')}`,
      icon: CheckSquare,
      color: '#fbbf24',
    },
    {
      key: 'sleep',
      title: t('navSleep'),
      subtitle: sleepSettings.screenOffEnabled ? `ON (${sleepSettings.bedtime})` : 'OFF',
      icon: Moon,
      color: '#818cf8',
    },
  ];

  return (
    <div>
      <header className="home-topbar" style={{ flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Activity size={28} color="var(--accent-primary)" />
          <div>
            <h1 className="brand-title">PulseAlpha</h1>
            <p className="brand-subtitle">
              {user ? `${t('cloudSynced')} • ${user.name}` : t('brandSub')}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={16} color="#facc15" /> : <Moon size={16} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <button className="btn-secondary" onClick={resetLanguage} title={t('changeLang')}>
            <Globe size={16} />
            <span>{t('changeLang')}</span>
          </button>

          {user ? (
            <button className="btn-secondary" onClick={logout}>
              <LogOut size={16} />
              <span>{t('logout')}</span>
            </button>
          ) : (
            <button className="btn-secondary" onClick={() => onNavigate('login')}>
              <LogIn size={16} />
              <span>{t('cloudLogin')}</span>
            </button>
          )}
        </div>
      </header>

      {/* Short 4 Signal Lights Meaning */}
      <div className="short-light-guide">
        {lightsList.map((item) => (
          <div key={item.color} className="short-light-item">
            <span
              className="short-light-dot"
              style={{ backgroundColor: item.color, boxShadow: `0 0 7px ${item.color}` }}
            />
            <span className="short-light-text">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Calendar with Month, Year & Module Search Dropdowns */}
      <SmartCalendar
        dateMarkers={dateMarkers}
        tasks={todos}
        documents={documents}
        importantDates={importantDates}
        careerGoals={careerGoals}
        healthLogs={healthLogs}
        onSelectDate={(dateKey) => setSelectedDate(dateKey)}
      />

      <h2 className="modules-heading">{t('lifeModules')}</h2>
      <div className="modules-grid">
        {modules.map((mod) => {
          const IconComponent = mod.icon;
          return (
            <button key={mod.key} className="module-card" onClick={() => onNavigate(mod.key)}>
              <div className="module-icon-wrap" style={{ backgroundColor: `${mod.color}20` }}>
                <IconComponent size={22} color={mod.color} />
              </div>
              <div className="module-title">{mod.title}</div>
              <div className="module-sub">{mod.subtitle}</div>
            </button>
          );
        })}
      </div>

      <DayDetailsModal
        visible={!!selectedDate}
        selectedDate={selectedDate}
        events={selectedDate ? getEventsByDate(selectedDate) : []}
        onClose={() => setSelectedDate(null)}
      />
    </div>
  );
}