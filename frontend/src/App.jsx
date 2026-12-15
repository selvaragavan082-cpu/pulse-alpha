import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LifeDataProvider, useLifeData } from './context/LifeDataContext';
import { usePulseScheduler } from './hooks/usePulseScheduler';
import Navbar from './components/Navbar';
import SleepLockOverlay from './components/SleepLockOverlay';
import LanguageSelect from './pages/LanguageSelect';
import HomeCalendar from './pages/HomeCalendar';
import Documents from './pages/Documents';
import ImportantDates from './pages/ImportantDates';
import Health from './pages/Health';
import Career from './pages/Career';
import Todo from './pages/Todo';
import SleepControl from './pages/SleepControl';
import Login from './pages/Login';
import Register from './pages/Register';

function PulseWorkspace() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [activePage, setActivePage] = useState('login');
  const { sleepSettings } = useLifeData();
  const { autoSleepLocked, unlockAutoSleep } = usePulseScheduler();

  if (!language) {
    return (
      <div className="app-shell">
        <LanguageSelect onComplete={() => setActivePage(user ? 'home' : 'login')} />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Navbar activePage={activePage} onNavigate={setActivePage} />

      {activePage === 'login' && <Login onNavigate={setActivePage} />}
      {activePage === 'register' && <Register onNavigate={setActivePage} />}
      {activePage === 'home' && <HomeCalendar onNavigate={setActivePage} />}
      {activePage === 'documents' && <Documents onBack={() => setActivePage('home')} />}
      {activePage === 'dates' && <ImportantDates onBack={() => setActivePage('home')} />}
      {activePage === 'health' && <Health onBack={() => setActivePage('home')} />}
      {activePage === 'career' && <Career onBack={() => setActivePage('home')} />}
      {activePage === 'todo' && <Todo onBack={() => setActivePage('home')} />}
      {activePage === 'sleep' && <SleepControl onBack={() => setActivePage('home')} />}

      <SleepLockOverlay
        visible={autoSleepLocked}
        bedtime={sleepSettings.bedtime}
        wakeTime={sleepSettings.wakeTime}
        onUnlock={unlockAutoSleep}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <LifeDataProvider>
            <PulseWorkspace />
          </LifeDataProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
<img
  src="/logo.png"
  alt="PulseAlpha"
  className="header-brand-logo"
/>