import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  Moon,
  Bell,
  BellRing,
  Clock,
  Plus,
  Trash2,
  Calendar,
  Volume2,
  CheckCircle2,
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { formatDateKey } from '../utils/dateHelpers';
import {
  loadSleepSettings,
  saveSleepSettings,
  fireSleepNotification,
} from '../components/SleepReminderWatcher';

const LOCAL_SLEEP_LOGS_KEY = 'pulse_sleep_logs_v1';

function safeTodayKey() {
  if (typeof formatDateKey === 'function') return formatDateKey(new Date());
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export default function Sleep({ onBack }) {
  const lifeData = useLifeData() || {};
  const { sleepLogs, addSleepLog, deleteSleepLog } = lifeData;

  const [settings, setSettings] = useState(() => loadSleepSettings());
  const [savedToast, setSavedToast] = useState(false);

  const [localLogs, setLocalLogs] = useState(() => {
    try {
      const raw = localStorage.getItem(LOCAL_SLEEP_LOGS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_SLEEP_LOGS_KEY, JSON.stringify(localLogs));
    } catch {
      // Ignore storage errors
    }
  }, [localLogs]);

  const [notifPermission, setNotifPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'default'
  );

  // Daily Sleep Log Form States
  const [logDate, setLogDate] = useState(() => safeTodayKey());
  const [hoursSlept, setHoursSlept] = useState('7.5');
  const [quality, setQuality] = useState('Good');
  const [notes, setNotes] = useState('');
  const [savingLog, setSavingLog] = useState(false);

  const combinedLogs = useMemo(() => {
    const sourceList =
      Array.isArray(sleepLogs) && sleepLogs.length > 0 ? sleepLogs : localLogs;
    return [...sourceList].sort((a, b) =>
      (b.date || '').localeCompare(a.date || '')
    );
  }, [sleepLogs, localLogs]);

  const handleUpdateSetting = (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSleepSettings(next);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Notifications are not supported in this browser.');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      fireSleepNotification(
        'Sleep Notifications ON',
        `Bedtime ${settings.bedtime} ku aprm every ${settings.intervalMinutes} mins ku notification varum!`
      );
    }
  };

  const handleAddLog = async (e) => {
    e.preventDefault();
    if (savingLog) return;
    setSavingLog(true);
    try {
      const entry = {
        id: `sleep-${Date.now()}`,
        date: logDate || safeTodayKey(),
        hours: Number(hoursSlept) || 7,
        hoursSlept: Number(hoursSlept) || 7,
        quality,
        notes: notes.trim(),
      };

      if (typeof addSleepLog === 'function') {
        await addSleepLog(entry);
      } else {
        setLocalLogs((prev) => [entry, ...prev]);
      }
      setNotes('');
    } finally {
      setSavingLog(false);
    }
  };

  const handleDeleteLog = async (id) => {
    if (typeof deleteSleepLog === 'function') {
      await deleteSleepLog(id);
    }
    setLocalLogs((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="sleep-tracker-page">
      <style>{`
        .sleep-tracker-page {
          width: 100%;
          max-width: 880px;
          margin: 0 auto;
          padding-bottom: 40px;
          box-sizing: border-box;
        }

        .sleep-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .sleep-title-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .sleep-heading {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
        }

        .sleep-sub {
          margin: 2px 0 0 0;
          font-size: 13px;
          opacity: 0.78;
        }

        .sleep-card {
          padding: 16px;
          border-radius: 16px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          margin-bottom: 18px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sleep-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }

        .sleep-card-title {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 15.5px;
          font-weight: 800;
        }

        .sleep-actions-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .sleep-notif-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 10px;
          border: none;
          background: var(--accent-primary, #2563eb);
          color: #ffffff;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }

        .sleep-notif-btn.granted {
          background: #16a34a;
        }

        .sleep-test-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 13px;
          border-radius: 10px;
          border: 1px solid rgba(59, 130, 246, 0.5);
          background: rgba(59, 130, 246, 0.16);
          color: #3b82f6;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }

        .sleep-settings-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
        }

        .sleep-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .sleep-label {
          font-size: 12.5px;
          font-weight: 700;
          opacity: 0.85;
        }

        .sleep-input,
        .sleep-select {
          width: 100%;
          padding: 10px 12px;
          border-radius: 11px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          color: var(--text-primary, inherit);
          font-size: 13.5px;
          box-sizing: border-box;
          outline: none;
          font-family: inherit;
        }

        .sleep-select option {
          background-color: #1e293b;
          color: #f8fafc;
        }

        .sleep-toggle-box {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 11px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          font-size: 13.5px;
          font-weight: 800;
          cursor: pointer;
        }

        .sleep-saved-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          font-weight: 700;
          color: #16a34a;
        }

        .sleep-log-grid {
          display: grid;
          grid-template-columns: 155px 120px 140px minmax(0, 1fr);
          gap: 10px;
        }

        .sleep-save-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 18px;
          border-radius: 11px;
          border: none;
          background: #2563eb;
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          align-self: flex-start;
        }

        .sleep-logs-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .sleep-log-row {
          padding: 13px 14px;
          border-radius: 14px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .sleep-log-badges {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }

        .sleep-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          background: rgba(148, 163, 184, 0.16);
        }

        .sleep-chip-hours {
          background: rgba(59, 130, 246, 0.18);
          color: #3b82f6;
        }

        .sleep-del-btn {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          border: 1px solid rgba(239, 68, 68, 0.3);
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
        }

        @media (max-width: 720px) {
          .sleep-settings-grid,
          .sleep-log-grid {
            grid-template-columns: 1fr 1fr;
          }

          .sleep-save-btn {
            width: 100%;
          }
        }
      `}</style>

      <div className="sleep-top-bar">
        <div className="sleep-title-wrap">
          {onBack && (
            <button type="button" className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
          )}
          <div>
            <h1 className="sleep-heading">Sleep Reminders & Tracker</h1>
            <p className="sleep-sub">
              Screen lock illama, bedtime start aanadhum every 5 or 10 mins ku thoonga solli notification varum
            </p>
          </div>
        </div>
      </div>

      {/* 1. Repeating Bedtime Notification Settings */}
      <div className="sleep-card">
        <div className="sleep-card-header">
          <span className="sleep-card-title">
            <Moon size={17} color="#3b82f6" />
            <span>Repeating Bedtime Notification</span>
            {savedToast && (
              <span className="sleep-saved-pill">
                <CheckCircle2 size={14} />
                <span>Saved</span>
              </span>
            )}
          </span>

          <div className="sleep-actions-row">
            <button
              type="button"
              className={`sleep-notif-btn ${notifPermission === 'granted' ? 'granted' : ''}`}
              onClick={handleEnableNotifications}
            >
              {notifPermission === 'granted' ? <BellRing size={15} /> : <Bell size={15} />}
              <span>
                {notifPermission === 'granted'
                  ? 'Notifications ON'
                  : 'Turn ON Notifications'}
              </span>
            </button>

            <button
              type="button"
              className="sleep-test-btn"
              onClick={() =>
                fireSleepNotification(
                  'Sleep Reminder Test',
                  settings.reminderText
                )
              }
            >
              <Volume2 size={14} />
              <span>Test Notification</span>
            </button>
          </div>
        </div>

        <div className="sleep-settings-grid">
          <div className="sleep-field">
            <label className="sleep-label">Bedtime (Start)</label>
            <input
              type="time"
              className="sleep-input"
              value={settings.bedtime}
              onChange={(e) => handleUpdateSetting({ bedtime: e.target.value })}
            />
          </div>

          <div className="sleep-field">
            <label className="sleep-label">Wake-Up Time (End)</label>
            <input
              type="time"
              className="sleep-input"
              value={settings.wakeTime}
              onChange={(e) => handleUpdateSetting({ wakeTime: e.target.value })}
            />
          </div>

          <div className="sleep-field">
            <label className="sleep-label">Repeat Every</label>
            <select
              className="sleep-select"
              value={settings.intervalMinutes}
              onChange={(e) =>
                handleUpdateSetting({ intervalMinutes: Number(e.target.value) })
              }
            >
              <option value={5}>Every 5 mins</option>
              <option value={10}>Every 10 mins</option>
            </select>
          </div>

          <div className="sleep-field">
            <label className="sleep-label">Reminder Status</label>
            <label className="sleep-toggle-box">
              <input
                type="checkbox"
                checked={Boolean(settings.enabled)}
                onChange={(e) =>
                  handleUpdateSetting({ enabled: e.target.checked })
                }
              />
              <span>{settings.enabled ? 'ON' : 'OFF'}</span>
            </label>
          </div>
        </div>

        <div className="sleep-field">
          <label className="sleep-label">Notification Message</label>
          <input
            type="text"
            className="sleep-input"
            value={settings.reminderText}
            onChange={(e) =>
              handleUpdateSetting({ reminderText: e.target.value })
            }
            placeholder="Time to sleep! Thoonga ponga..."
          />
        </div>
      </div>

      {/* 2. Daily Sleep Log Form */}
      <form className="sleep-card" onSubmit={handleAddLog}>
        <span className="sleep-card-title">
          <Clock size={16} color="#3b82f6" />
          <span>Log Your Sleep</span>
        </span>

        <div className="sleep-log-grid">
          <div className="sleep-field">
            <label className="sleep-label">Date</label>
            <input
              type="date"
              className="sleep-input"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
            />
          </div>

          <div className="sleep-field">
            <label className="sleep-label">Hours Slept</label>
            <input
              type="number"
              step="0.5"
              min="1"
              max="16"
              className="sleep-input"
              value={hoursSlept}
              onChange={(e) => setHoursSlept(e.target.value)}
            />
          </div>

          <div className="sleep-field">
            <label className="sleep-label">Quality</label>
            <select
              className="sleep-select"
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
            >
              <option value="Deep & Fresh">Deep & Fresh</option>
              <option value="Good">Good</option>
              <option value="Average">Average</option>
              <option value="Disturbed">Disturbed</option>
            </select>
          </div>

          <div className="sleep-field">
            <label className="sleep-label">Notes (Optional)</label>
            <input
              type="text"
              className="sleep-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Slept at 11 PM, woke up fresh..."
            />
          </div>
        </div>

        <button type="submit" className="sleep-save-btn" disabled={savingLog}>
          <Plus size={16} />
          <span>{savingLog ? 'Saving...' : 'Save Sleep Log'}</span>
        </button>
      </form>

      {/* 3. Saved Sleep History */}
      <div className="sleep-logs-list">
        {combinedLogs.length === 0 ? (
          <p style={{ textAlign: 'center', opacity: 0.75, padding: '20px 10px' }}>
            No sleep logs yet. Log your sleep above!
          </p>
        ) : (
          combinedLogs.map((item) => (
            <div key={item.id} className="sleep-log-row">
              <div>
                <div className="sleep-log-badges">
                  <span className="sleep-chip">
                    <Calendar size={12} />
                    <span>{item.date}</span>
                  </span>
                  <span className="sleep-chip sleep-chip-hours">
                    <Moon size={12} />
                    <span>{item.hours || item.hoursSlept || 7} hrs</span>
                  </span>
                  {item.quality && <span className="sleep-chip">{item.quality}</span>}
                </div>
                {item.notes && (
                  <p style={{ margin: '6px 0 0 0', fontSize: 13, opacity: 0.82 }}>
                    {item.notes}
                  </p>
                )}
              </div>

              <button
                type="button"
                className="sleep-del-btn"
                onClick={() => handleDeleteLog(item.id)}
                title="Delete"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}