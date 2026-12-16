import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LifeDataProvider } from './context/LifeDataContext';
import Navbar from './components/Navbar';
import SleepReminderWatcher from './components/SleepReminderWatcher';
import HomeMasterAI from './components/HomeMasterAI';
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

    {activePage === 'home' && (
        <>
          <HomeMasterAI onNavigate={setActivePage} />
          <HomeCalendar onNavigate={setActivePage} />
        </>
      )}

      {activePage === 'documents' && <Documents onBack={() => setActivePage('home')} />}
      {activePage === 'dates' && <ImportantDates onBack={() => setActivePage('home')} />}
      {activePage === 'health' && <Health onBack={() => setActivePage('home')} />}
      {activePage === 'career' && <Career onBack={() => setActivePage('home')} />}
      {activePage === 'todo' && <Todo onBack={() => setActivePage('home')} />}
      {activePage === 'sleep' && <SleepControl onBack={() => setActivePage('home')} />}

      <SleepReminderWatcher />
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
