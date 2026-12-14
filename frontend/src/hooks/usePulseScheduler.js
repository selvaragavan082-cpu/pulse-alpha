import { useState, useEffect, useRef } from 'react';
import { useLifeData } from '../context/LifeDataContext';
import { formatDateKey } from '../utils/dateHelpers';

export const usePulseScheduler = () => {
  const { sleepSettings, getEventsByDate } = useLifeData();
  const [autoSleepLocked, setAutoSleepLocked] = useState(false);

  const dismissedMinuteRef = useRef('');
  const notifiedTodayRef = useRef('');

  // Check current time every 15 seconds for automatic Bedtime Screen-Off
  useEffect(() => {
    const checkBedtime = () => {
      if (!sleepSettings?.screenOffEnabled || !sleepSettings?.bedtime) return;

      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;

      if (currentHHMM === sleepSettings.bedtime && dismissedMinuteRef.current !== currentHHMM) {
        setAutoSleepLocked(true);
      }
    };

    checkBedtime();
    const timer = setInterval(checkBedtime, 15000);
    return () => clearInterval(timer);
  }, [sleepSettings]);

  // Trigger desktop notification once per day if there are urgent (Today / Red) events
  useEffect(() => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const todayKey = formatDateKey(new Date());
    if (notifiedTodayRef.current === todayKey) return;

    const todayEvents = getEventsByDate(todayKey);
    if (todayEvents.length > 0) {
      notifiedTodayRef.current = todayKey;
      new Notification(`PulseAlpha • ${todayEvents.length} Urgent Item(s) Today`, {
        body: todayEvents.map((e) => `${e.category}: ${e.title}`).join(' | '),
      });
    }
  }, [getEventsByDate]);

  const unlockAutoSleep = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    dismissedMinuteRef.current = `${hh}:${mm}`;
    setAutoSleepLocked(false);
  };

  return { autoSleepLocked, unlockAutoSleep };
};