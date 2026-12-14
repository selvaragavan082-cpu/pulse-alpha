import React, { useState } from 'react';
import { ArrowLeft, Moon, Lock } from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import '../styles/SleepControl.css';

export default function SleepControl({ onBack }) {
  const { sleepSettings, updateSleepSettings } = useLifeData();
  const { t } = useLanguage();

  const [bedtime, setBedtime] = useState(sleepSettings.bedtime);
  const [wakeTime, setWakeTime] = useState(sleepSettings.wakeTime);
  const [sleepLockActive, setSleepLockActive] = useState(false);

  const handleToggleControl = () => {
    if (!sleepSettings.screenOffEnabled) {
      const allowed = window.confirm(`${t('autoScreenOff')}?\n\n${t('autoScreenOffSub')}`);
      if (allowed) {
        updateSleepSettings({ screenOffEnabled: true });
      }
    } else {
      updateSleepSettings({ screenOffEnabled: false });
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateSleepSettings({ bedtime, wakeTime });
    alert(`${t('bedtimeLabel')}: ${bedtime} • ${t('wakeTimeLabel')}: ${wakeTime}`);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <button className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={18} />
          </button>
          <h1 className="page-title">{t('sleepTitle')}</h1>
        </div>
      </div>

      <div className="sleep-card">
        <div className="sleep-toggle-row">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>{t('autoScreenOff')}</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              {t('autoScreenOffSub')}
            </p>
          </div>
          <div
            className={`sleep-switch ${sleepSettings.screenOffEnabled ? 'active' : ''}`}
            onClick={handleToggleControl}
          >
            <div className="sleep-switch-knob" />
          </div>
        </div>
      </div>

      <form className="sleep-card" onSubmit={handleSave}>
        <label className="sleep-label">{t('bedtimeLabel')}</label>
        <input
          type="time"
          className="form-input"
          value={bedtime}
          onChange={(e) => setBedtime(e.target.value)}
        />

        <label className="sleep-label">{t('wakeTimeLabel')}</label>
        <input
          type="time"
          className="form-input"
          value={wakeTime}
          onChange={(e) => setWakeTime(e.target.value)}
        />

        <button type="submit" className="btn-primary" style={{ width: '100%' }}>
          {t('saveSleepBtn')}
        </button>
      </form>

      <button
        className="btn-secondary"
        style={{ width: '100%', padding: '14px' }}
        onClick={() => setSleepLockActive(true)}
      >
        <Moon size={18} />
        <span>{t('activateSleepNow')}</span>
      </button>

      {sleepLockActive && (
        <div className="sleep-blackout">
          <Lock size={52} color="var(--text-muted)" />
          <h2 className="sleep-blackout-title">{t('sleepModeActive')}</h2>
          <p className="sleep-blackout-sub">
            {t('bedtimeLabel')}: {bedtime} • {t('wakeTimeLabel')}: {wakeTime}
          </p>
          <p className="sleep-blackout-sub">{t('screenLockedSub')}</p>

          <button className="sleep-unlock-btn" onClick={() => setSleepLockActive(false)}>
            {t('unlockScreenBtn')}
          </button>
        </div>
      )}
    </div>
  );
}