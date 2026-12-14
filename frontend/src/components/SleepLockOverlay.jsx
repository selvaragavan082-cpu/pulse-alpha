import React from 'react';
import { Lock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import '../styles/SleepControl.css';

export default function SleepLockOverlay({ visible, bedtime, wakeTime, onUnlock }) {
  const { t } = useLanguage();
  if (!visible) return null;

  return (
    <div className="sleep-blackout">
      <Lock size={52} color="var(--text-muted)" />
      <h2 className="sleep-blackout-title">{t('sleepModeActive')}</h2>
      <p className="sleep-blackout-sub">
        {t('bedtimeLabel')}: {bedtime} • {t('wakeTimeLabel')}: {wakeTime}
      </p>
      <p className="sleep-blackout-sub">{t('screenLockedSub')}</p>

      <button className="sleep-unlock-btn" onClick={onUnlock}>
        {t('unlockScreenBtn')}
      </button>
    </div>
  );
}