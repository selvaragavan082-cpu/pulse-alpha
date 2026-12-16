import React, { useState, useEffect, useRef } from 'react';
import { Moon, BellRing, X, CheckCircle2 } from 'lucide-react';

export const SLEEP_SETTINGS_KEY = 'pulse_sleep_reminder_settings_v1';
const SLEEP_LAST_SLOT_KEY = 'pulse_sleep_last_notified_slot_v1';
const SLEEP_STOPPED_NIGHT_KEY = 'pulse_sleep_stopped_night_v1';

export const DEFAULT_SLEEP_SETTINGS = {
  enabled: true,
  bedtime: '22:30',
  wakeTime: '06:30',
  intervalMinutes: 5, // 5 or 10
  reminderText: 'Time to sleep! Bedtime aagiduchu, phone/laptop vachitu thoonga ponga.',
};

export function loadSleepSettings() {
  try {
    const raw = localStorage.getItem(SLEEP_SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SLEEP_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore storage read errors
  }
  return { ...DEFAULT_SLEEP_SETTINGS };
}

export function saveSleepSettings(settings) {
  try {
    localStorage.setItem(SLEEP_SETTINGS_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event('pulse-sleep-settings-updated'));
  } catch {
    // Ignore storage write errors
  }
}

function parseMinutes(hhmm, fallbackMins) {
  const parts = String(hhmm || '').split(':').map(Number);
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return fallbackMins;
  }
  return parts[0] * 60 + parts[1];
}

function formatDateYMD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function format12Hour(hhmm) {
  const [hStr, mStr] = String(hhmm || '22:30').split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr || '00'} ${suffix}`;
}

function playSoftSleepChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [440, 554.37, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + idx * 0.18 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.18 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.18);
      osc.stop(ctx.currentTime + idx * 0.18 + 0.48);
    });
  } catch {
    // Ignore autoplay restriction
  }
}

export async function fireSleepNotification(title, body) {
  playSoftSleepChime();
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.showNotification) {
        await reg.showNotification(title, {
          body,
          icon: '/logo.png',
          badge: '/logo.png',
          tag: 'pulse-sleep-reminder',
          renotify: true,
          vibrate: [200, 100, 200],
        });
        return;
      }
    }
    new Notification(title, {
      body,
      icon: '/logo.png',
      tag: 'pulse-sleep-reminder',
    });
  } catch {
    // In-app toast still displays
  }
}

export default function SleepReminderWatcher() {
  const [settings, setSettings] = useState(() => loadSleepSettings());
  const [bannerData, setBannerData] = useState(null);
  const lastSlotRef = useRef(localStorage.getItem(SLEEP_LAST_SLOT_KEY) || '');

  useEffect(() => {
    const syncSettings = () => setSettings(loadSleepSettings());
    window.addEventListener('pulse-sleep-settings-updated', syncSettings);
    window.addEventListener('storage', syncSettings);
    return () => {
      window.removeEventListener('pulse-sleep-settings-updated', syncSettings);
      window.removeEventListener('storage', syncSettings);
    };
  }, []);

  useEffect(() => {
    if (!settings.enabled) return undefined;

    const evaluateSleepWindow = () => {
      const now = new Date();
      const nowMins = now.getHours() * 60 + now.getMinutes();
      const bedMins = parseMinutes(settings.bedtime, 22 * 60 + 30);
      const wakeMins = parseMinutes(settings.wakeTime, 6 * 60 + 30);
      const stepMins = Number(settings.intervalMinutes) === 10 ? 10 : 5;

      let inSleepWindow = false;
      let elapsedSinceBed = 0;
      let nightKey = formatDateYMD(now);

      if (bedMins > wakeMins) {
        // Overnight schedule (e.g. 22:30 to 06:30)
        if (nowMins >= bedMins) {
          inSleepWindow = true;
          elapsedSinceBed = nowMins - bedMins;
          nightKey = formatDateYMD(now);
        } else if (nowMins < wakeMins) {
          inSleepWindow = true;
          elapsedSinceBed = 1440 - bedMins + nowMins;
          const yesterday = new Date(now);
          yesterday.setDate(yesterday.getDate() - 1);
          nightKey = formatDateYMD(yesterday);
        }
      } else if (bedMins < wakeMins) {
        // Same-day schedule (e.g. 14:00 to 15:30)
        if (nowMins >= bedMins && nowMins < wakeMins) {
          inSleepWindow = true;
          elapsedSinceBed = nowMins - bedMins;
          nightKey = formatDateYMD(now);
        }
      }

      if (!inSleepWindow) return;

      // Check if user already clicked "Going to Sleep" for tonight
      const stoppedNight = localStorage.getItem(SLEEP_STOPPED_NIGHT_KEY) || '';
      if (stoppedNight === nightKey) return;

      // Trigger at bedtime (elapsed === 0) and every 5 or 10 minutes after
      if (elapsedSinceBed % stepMins === 0) {
        const slotKey = `${nightKey}_min_${elapsedSinceBed}`;
        if (lastSlotRef.current !== slotKey) {
          lastSlotRef.current = slotKey;
          try {
            localStorage.setItem(SLEEP_LAST_SLOT_KEY, slotKey);
          } catch {
            // Ignore storage errors
          }

          const current12 = format12Hour(
            `${String(now.getHours()).padStart(2, '0')}:${String(
              now.getMinutes()
            ).padStart(2, '0')}`
          );
          const msg =
            settings.reminderText?.trim() ||
            DEFAULT_SLEEP_SETTINGS.reminderText;

          fireSleepNotification(
            `Sleep Reminder • ${current12}`,
            `${msg} (Repeats every ${stepMins} mins)`
          );

          setBannerData({
            nightKey,
            time12: current12,
            stepMins,
            message: msg,
          });
        }
      }
    };

    evaluateSleepWindow();
    const timer = setInterval(evaluateSleepWindow, 5000);
    return () => clearInterval(timer);
  }, [settings]);

  const handleStopForTonight = () => {
    if (bannerData?.nightKey) {
      try {
        localStorage.setItem(SLEEP_STOPPED_NIGHT_KEY, bannerData.nightKey);
      } catch {
        // Ignore storage errors
      }
    }
    setBannerData(null);
  };

  if (!bannerData) return null;

  return (
    <div className="sleep-toast-wrap" role="status" aria-live="polite">
      <style>{`
        .sleep-toast-wrap {
          position: fixed;
          bottom: 18px;
          right: 18px;
          z-index: 9999;
          width: calc(100% - 36px);
          max-width: 390px;
          padding: 15px 16px;
          border-radius: 16px;
          background: #0f172a;
          color: #f8fafc;
          border: 1.5px solid #3b82f6;
          box-shadow: 0 16px 38px rgba(2, 6, 23, 0.55);
          display: flex;
          flex-direction: column;
          gap: 10px;
          box-sizing: border-box;
        }

        .sleep-toast-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .sleep-toast-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12.5px;
          font-weight: 800;
          color: #60a5fa;
        }

        .sleep-toast-close {
          border: none;
          background: transparent;
          color: #94a3b8;
          cursor: pointer;
          padding: 2px;
          display: inline-flex;
        }

        .sleep-toast-msg {
          margin: 0;
          font-size: 13.5px;
          line-height: 1.45;
          font-weight: 600;
        }

        .sleep-toast-sub {
          margin: 0;
          font-size: 11.5px;
          opacity: 0.75;
        }

        .sleep-toast-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 2px;
        }

        .sleep-toast-sleep-btn {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 12px;
          border-radius: 10px;
          border: none;
          background: #2563eb;
          color: #ffffff;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }

        .sleep-toast-snooze-btn {
          padding: 8px 12px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.35);
          background: rgba(148, 163, 184, 0.14);
          color: #f8fafc;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }
      `}</style>

      <div className="sleep-toast-top">
        <span className="sleep-toast-badge">
          <Moon size={15} />
          <span>Sleep Reminder • {bannerData.time12}</span>
        </span>
        <button
          type="button"
          className="sleep-toast-close"
          onClick={() => setBannerData(null)}
          aria-label="Dismiss"
        >
          <X size={16} />
        </button>
      </div>

      <p className="sleep-toast-msg">{bannerData.message}</p>
      <p className="sleep-toast-sub">
        Next reminder automatically in {bannerData.stepMins} mins unless you stop for tonight.
      </p>

      <div className="sleep-toast-actions">
        <button
          type="button"
          className="sleep-toast-sleep-btn"
          onClick={handleStopForTonight}
        >
          <CheckCircle2 size={14} />
          <span>Going to Sleep (Stop Tonight)</span>
        </button>

        <button
          type="button"
          className="sleep-toast-snooze-btn"
          onClick={() => setBannerData(null)}
        >
          Remind in {bannerData.stepMins}m
        </button>
      </div>
    </div>
  );
}