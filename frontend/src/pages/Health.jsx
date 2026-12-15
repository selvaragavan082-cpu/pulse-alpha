import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Sparkles,
  HeartPulse,
  Droplets,
  Utensils,
  Calendar,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Plus,
  Activity,
  Mic,
  MicOff,
  Bell,
  BellRing,
  Clock,
  Volume2,
  AlarmClock,
  StopCircle,
  RotateCcw,
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDateKey } from '../utils/dateHelpers';

const RENDER_BACKEND_URL = 'https://pulse-alpha-z67o.onrender.com';
const ALARMS_STORAGE_KEY = 'pulse_health_alarms_v2';

const HEALTH_TEXT = {
  en: {
    back: 'Back',
    pageTitle: 'Health, Diet AI & Food Alarm',
    pageSub: 'Speak with Mic or type — AI & manual alarms remind you exactly when and what to eat',
    dateLabel: 'Date',
    issueLabel: 'Health Note / Goal (Type or Tap Mic to Speak)',
    issuePlaceholder: 'e.g., "kalaila tired ah iruku", "kachal", "night coding"...',
    askAiBtn: 'Ask AI',
    askingAiBtn: 'AI Thinking...',
    micStart: 'Mic',
    micStop: 'Listening...',
    dietLabel: 'Diet Plan',
    dietPlaceholder: 'Morning, lunch & dinner plan (auto-filled by AI)...',
    waterLabel: 'Water Target (Liters)',
    saveBtn: 'Save Health Log',
    savingBtn: 'Saving...',
    aiTipsTitle: 'AI Wellness & Food Guide',
    doLabel: 'Recommended Foods & Habits',
    avoidLabel: 'Things to Avoid',
    aiDisclaimer: 'General diet & wellness guidance only — consult a doctor for medical issues.',
    alarmSectionTitle: 'Meal & Medicine Alarm Setter',
    alarmSectionSub: 'Set Date, Hour, Minute & AM/PM — rings alarm & shows what to eat on time',
    notifOn: 'Notifications ON',
    notifTurnOn: 'Turn ON Notifications',
    notifBlocked: 'Notifications Blocked',
    testAlarmBtn: 'Test Alarm Screen',
    alarmWhatLabel: 'What to Eat / Drink / Do (Type or Speak)',
    alarmWhatPlaceholder: 'e.g., Idli & Sambar sapdanum, Drink 1 glass warm water...',
    alarmDateLabel: 'Date / Day',
    alarmHourLabel: 'Hour',
    alarmMinLabel: 'Min',
    alarmAmPmLabel: 'AM / PM',
    addAlarmBtn: 'Set Alarm',
    noAlarmsMsg: 'No alarms set yet. Set one above or click Ask AI to auto-schedule!',
    alarmRingingBadge: 'ALARM RINGING NOW',
    alarmTimeNowLabel: 'Current Time',
    alarmEatPrompt: 'இப்போ இந்த டைம் ஆகுது — நீங்க இதை சாப்பிடணும் / செய்யணும்:',
    stopAlarmBtn: 'Stop Alarm',
    snoozeAlarmBtn: 'Snooze 5 Mins',
    weeklyTitle: '7-Day AI Health & Sleep Coach',
    weeklySub: 'Get personalized insights from your recent health & sleep logs',
    weeklyBtn: 'Analyze Last 7 Days',
    weeklyLoading: 'Analyzing...',
    historyTitle: 'Saved Health Logs',
    emptyMsg: 'No health logs yet. Speak or type above and try Ask AI!',
    deleteTitle: 'Delete',
  },
  ta: {
    back: 'பின்செல்',
    pageTitle: 'ஹெல்த், டயட் AI & உணவு அலாரம்',
    pageSub: 'டைப் பண்ண முடியலன்னா மைக்ல பேசுங்க — சரியான நேரத்துக்கு அலாரம் அடிச்சு என்ன சாப்பிடணும்னு காட்டும்',
    dateLabel: 'தேதி',
    issueLabel: 'உடல்நிலை குறிப்பு (டைப் அல்லது மைக் அழுத்தி பேசுங்க)',
    issuePlaceholder: 'உதா: "kalaila tired ah iruku", "காய்ச்சல்", "சளி இருமல்"...',
    askAiBtn: 'Ask AI',
    askingAiBtn: 'AI யோசிக்கிறது...',
    micStart: 'மைக் (Mic)',
    micStop: 'கேட்கிறது...',
    dietLabel: 'டயட் பிளான் (Diet Plan)',
    dietPlaceholder: 'காலை, மதியம், இரவு உணவுத் திட்டம் (AI தானாக நிரப்பும்)...',
    waterLabel: 'தண்ணீர் இலக்கு (லிட்டர்)',
    saveBtn: 'ஹெல்த் பதிவை சேமி',
    savingBtn: 'சேமிக்கிறது...',
    aiTipsTitle: 'AI உணவு & ஆரோக்கிய வழிகாட்டி',
    doLabel: 'சாப்பிட வேண்டியவை & பழக்கங்கள்',
    avoidLabel: 'தவிர்க்க வேண்டியவை',
    aiDisclaimer: 'இது பொதுவான உணவு மற்றும் ஆரோக்கிய திட்டமிடலுக்கு மட்டுமே — உடல்நலப் பிரச்சனைகளுக்கு மருத்துவரை அணுகவும்.',
    alarmSectionTitle: 'உணவு & தண்ணீர் அலாரம் (Alarm)',
    alarmSectionSub: 'Date, Hour, Minute & AM/PM செட் பண்ணுங்க — அந்த டைமுக்கு அலாரம் அடிக்கும்',
    notifOn: 'Notifications ON',
    notifTurnOn: 'Turn ON Notifications',
    notifBlocked: 'Notifications Blocked',
    testAlarmBtn: 'Test Alarm',
    alarmWhatLabel: 'என்ன சாப்பிடணும் / குடிக்கணும் (டைப் அல்லது மைக்)',
    alarmWhatPlaceholder: 'உதா: காலை டிபன் இட்லி சாப்பிடணும், வெந்நீர் குடிக்கணும்...',
    alarmDateLabel: 'தேதி / நாள்',
    alarmHourLabel: 'மணி (Hour)',
    alarmMinLabel: 'நிமிடம் (Min)',
    alarmAmPmLabel: 'AM / PM',
    addAlarmBtn: 'அலாரம் செட் செய்',
    noAlarmsMsg: 'இன்னும் அலாரம் எதுவும் செட் பண்ணல. மேல செட் பண்ணுங்க அல்லது Ask AI அழுத்துங்க!',
    alarmRingingBadge: 'அலாரம் அடிக்கிறது!',
    alarmTimeNowLabel: 'இப்போது நேரம்',
    alarmEatPrompt: 'இப்போ இந்த டைம் ஆகுது — நீங்க இதை சாப்பிடணும்:',
    stopAlarmBtn: 'அலாரம் நிறுத்து (Stop)',
    snoozeAlarmBtn: '5 நிமிடம் கழித்து (Snooze)',
    weeklyTitle: '7-நாள் AI ஹெல்த் & தூக்க ரிப்போர்ட்',
    weeklySub: 'உங்க சமீபத்திய Health & Sleep பதிவுகளை AI ஆய்வு செய்யும்',
    weeklyBtn: '7 நாட்களை ஆய்வு செய்',
    weeklyLoading: 'ஆய்வு செய்கிறது...',
    historyTitle: 'சேமித்த ஹெல்த் பதிவுகள்',
    emptyMsg: 'இன்னும் ஹெல்த் பதிவு எதுவும் இல்லை. மேல பேசி அல்லது டைப் பண்ணி Ask AI ட்ரை பண்ணுங்க!',
    deleteTitle: 'நீக்கு',
  },
  hi: {
    back: 'वापस',
    pageTitle: 'हेल्थ, डाइट AI और फ़ूड अलार्म',
    pageSub: 'बोलें या लिखें — सही समय पर अलार्म बजेगा और बताएगा कि क्या खाना है',
    dateLabel: 'तारीख',
    issueLabel: 'स्वास्थ्य नोट (लिखें या माइक से बोलें)',
    issuePlaceholder: 'जैसे: "thakan lag rahi hai", "bukhar", "cold"...',
    askAiBtn: 'Ask AI',
    askingAiBtn: 'AI सोच रहा है...',
    micStart: 'माइक',
    micStop: 'सुन रहा है...',
    dietLabel: 'डाइट प्लान',
    dietPlaceholder: 'सुबह, दोपहर और रात का भोजन प्लान...',
    waterLabel: 'पानी का लक्ष्य (लीटर)',
    saveBtn: 'हेल्थ लॉग सेव करें',
    savingBtn: 'सेव हो रहा है...',
    aiTipsTitle: 'AI वेलनेस और भोजन गाइड',
    doLabel: 'क्या खाएं और करें',
    avoidLabel: 'किन चीजों से बचें',
    aiDisclaimer: 'केवल सामान्य वेलनेस योजना के लिए — चिकित्सा सलाह के लिए डॉक्टर से मिलें।',
    alarmSectionTitle: 'भोजन और पानी अलार्म सेट करें',
    alarmSectionSub: 'Date, Hour, Minute और AM/PM चुनें — समय पर अलार्म बजेगा',
    notifOn: 'Notifications ON',
    notifTurnOn: 'Turn ON Notifications',
    notifBlocked: 'Notifications Blocked',
    testAlarmBtn: 'Test Alarm',
    alarmWhatLabel: 'क्या खाना / पीना है (लिखें या माइक दबाएं)',
    alarmWhatPlaceholder: 'जैसे: नाश्ते में इडली खाएं, गर्म पानी पिएं...',
    alarmDateLabel: 'तारीख / दिन',
    alarmHourLabel: 'घंटा (Hour)',
    alarmMinLabel: 'मिनट (Min)',
    alarmAmPmLabel: 'AM / PM',
    addAlarmBtn: 'अलार्म सेट करें',
    noAlarmsMsg: 'अभी कोई अलार्म सेट नहीं है। ऊपर सेट करें या Ask AI दबाएं!',
    alarmRingingBadge: 'अलार्म बज रहा है!',
    alarmTimeNowLabel: 'अभी का समय',
    alarmEatPrompt: 'अभी यह समय हो गया है — आपको यह खाना / करना है:',
    stopAlarmBtn: 'अलार्म बंद करें (Stop)',
    snoozeAlarmBtn: '5 मिनट बाद (Snooze)',
    weeklyTitle: '7-दिन AI हेल्थ और नींद कोच',
    weeklySub: 'अपने हाल के हेल्थ और नींद के लॉग से सुझाव पाएं',
    weeklyBtn: 'पिछले 7 दिनों का विश्लेषण करें',
    weeklyLoading: 'विश्लेषण हो रहा है...',
    historyTitle: 'सेव किए गए हेल्थ लॉग',
    emptyMsg: 'अभी तक कोई हेल्थ लॉग नहीं है। ऊपर बोलें या लिखें और Ask AI आज़माएं!',
    deleteTitle: 'हटाएं',
  },
};

const HOURS_12 = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const MINUTES_60 = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

function getBackendOrigin() {
  const raw =
    RENDER_BACKEND_URL ||
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    '';
  return raw.replace(/\/api\/?$/, '').replace(/\/$/, '');
}

function safeTodayKey() {
  if (typeof formatDateKey === 'function') return formatDateKey(new Date());
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function getDayName(dateStr, lang = 'en') {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return '';
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  if (Number.isNaN(dt.getTime())) return '';
  const locale = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-US';
  return dt.toLocaleDateString(locale, { weekday: 'long' });
}

function to24Hour(hour12, minute, ampm) {
  let h = parseInt(hour12, 10);
  if (Number.isNaN(h)) h = 12;
  if (ampm === 'PM' && h !== 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function from24Hour(hhmm) {
  const [hStr, mStr] = String(hhmm || '09:00').split(':');
  let h = parseInt(hStr, 10);
  if (Number.isNaN(h)) h = 9;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return {
    hour: String(h12).padStart(2, '0'),
    minute: String(parseInt(mStr, 10) || 0).padStart(2, '0'),
    ampm,
  };
}

function getCurrentClockParts() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const { hour, minute, ampm } = from24Hour(`${hh}:${mm}`);
  return {
    dateKey: safeTodayKey(),
    hhmm24: `${hh}:${mm}`,
    display12: `${hour}:${minute} ${ampm}`,
    displayWithSec: `${hour}:${minute}:${ss} ${ampm}`,
  };
}

// Plays one burst of an unmistakable alarm ringtone
function playAlarmRingBurst() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const pattern = [
      { freq: 880, delay: 0.0, dur: 0.14 },
      { freq: 1108.73, delay: 0.16, dur: 0.14 },
      { freq: 880, delay: 0.32, dur: 0.14 },
      { freq: 1108.73, delay: 0.48, dur: 0.24 },
    ];
    pattern.forEach(({ freq, delay, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + dur + 0.03);
    });
  } catch {
    // Ignore autoplay restriction before user interaction
  }
}

function speakAlarmAnnouncement(timeStr, message) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `Time is ${timeStr}. ${message}`
    );
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors
  }
}

async function sendSystemAlarmNotification(title, body) {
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
          vibrate: [300, 150, 300, 150, 300],
          requireInteraction: true,
        });
        return;
      }
    }
    new Notification(title, { body, icon: '/logo.png' });
  } catch {
    // In-app full-screen modal handles visual alert
  }
}

export default function Health({ onBack }) {
  const lifeData = useLifeData() || {};
  const { healthLogs = [], sleepLogs = [], addHealthLog, deleteHealthLog } = lifeData;
  const { language, preferredLang } = useLanguage();

  const activeLang = language || preferredLang || 'en';
  const copy = HEALTH_TEXT[activeLang] || HEALTH_TEXT.en;

  // Health Log Form States
  const [date, setDate] = useState(() => safeTodayKey());
  const [issueText, setIssueText] = useState('');
  const [dietPlan, setDietPlan] = useState('');
  const [waterTarget, setWaterTarget] = useState('2.5');
  const [saving, setSaving] = useState(false);

  // Voice Mic States ('issue' | 'alarm' | null)
  const [listeningTarget, setListeningTarget] = useState(null);
  const [micLang, setMicLang] = useState('en-IN');
  const recognitionRef = useRef(null);

  // AI States
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiGuide, setAiGuide] = useState(null);

  // Custom Alarm Setter States (Date + Hour + Minute + AM/PM + What to Eat)
  const defaultNextMin = useMemo(() => {
    const d = new Date(Date.now() + 2 * 60 * 1000);
    return from24Hour(
      `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    );
  }, []);

  const [alarmDate, setAlarmDate] = useState(() => safeTodayKey());
  const [alarmHour, setAlarmHour] = useState(defaultNextMin.hour);
  const [alarmMinute, setAlarmMinute] = useState(defaultNextMin.minute);
  const [alarmAmPm, setAlarmAmPm] = useState(defaultNextMin.ampm);
  const [alarmMessage, setAlarmMessage] = useState('');

  // Saved Alarms List
  const [alarms, setAlarms] = useState(() => {
    try {
      const saved = localStorage.getItem(ALARMS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active Ringing Alarm Modal State
  const [ringingAlarm, setRingingAlarm] = useState(null);
  const [liveClock, setLiveClock] = useState(() => getCurrentClockParts());

  const [notifPermission, setNotifPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'default'
  );

  // Weekly Summary States
  const [weeklyLoading, setWeeklyLoading] = useState(false);
  const [weeklySummary, setWeeklySummary] = useState('');

  // Persist alarms to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ALARMS_STORAGE_KEY, JSON.stringify(alarms));
    } catch {
      // Ignore quota errors
    }
  }, [alarms]);

  // Continuous Alarm Ringtone Loop while ringingAlarm modal is open
  useEffect(() => {
    if (!ringingAlarm) return undefined;
    playAlarmRingBurst();
    speakAlarmAnnouncement(ringingAlarm.displayTime, ringingAlarm.title);

    const ringInterval = setInterval(() => {
      playAlarmRingBurst();
    }, 2200);

    return () => {
      clearInterval(ringInterval);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [ringingAlarm]);

  // Live 1-second Clock & Alarm Trigger Engine
  useEffect(() => {
    const tick = () => {
      const nowParts = getCurrentClockParts();
      setLiveClock(nowParts);

      setAlarms((prev) => {
        let changed = false;
        const updated = prev.map((al) => {
          const targetDate = al.date || nowParts.dateKey;
          const target24 = to24Hour(al.hour, al.minute, al.ampm);
          const triggerKey = `${nowParts.dateKey}_${nowParts.hhmm24}`;

          if (
            al.enabled &&
            targetDate === nowParts.dateKey &&
            target24 === nowParts.hhmm24 &&
            al.lastTriggeredKey !== triggerKey
          ) {
            changed = true;
            const displayTime = `${al.hour}:${al.minute} ${al.ampm}`;
            sendSystemAlarmNotification(
              `⏰ PulseAlpha Alarm (${displayTime})`,
              al.title
            );
            setRingingAlarm({
              id: al.id,
              date: targetDate,
              dayName: getDayName(targetDate, activeLang),
              displayTime,
              title: al.title,
            });
            return { ...al, lastTriggeredKey: triggerKey };
          }
          return al;
        });
        return changed ? updated : prev;
      });
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [activeLang]);

  const sortedLogs = useMemo(() => {
    return [...(Array.isArray(healthLogs) ? healthLogs : [])].sort((a, b) =>
      (b.date || '').localeCompare(a.date || '')
    );
  }, [healthLogs]);

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Notifications are not supported in this browser.');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      sendSystemAlarmNotification(
        'PulseAlpha Alarm Notifications ON 🔔',
        'Your meal & medicine alarms will ring and notify you right on time!'
      );
    }
  };

  // Start / Stop Voice Mic for either 'issue' or 'alarm'
  const startVoiceMic = (target) => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setAiError('Voice input is not supported in this browser. Please use Chrome.');
      return;
    }

    if (listeningTarget && recognitionRef.current) {
      recognitionRef.current.stop();
      setListeningTarget(null);
      if (listeningTarget === target) return;
    }

    setAiError('');
    const recognition = new SpeechRecognition();
    recognition.lang = micLang;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalTranscript = '';

    recognition.onstart = () => {
      setListeningTarget(target);
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += piece;
        } else {
          interim += piece;
        }
      }
      const text = (finalTranscript || interim).trim();
      if (!text) return;

      if (target === 'issue') {
        setIssueText(text);
      } else {
        setAlarmMessage(text);
      }
    };

    recognition.onerror = (event) => {
      setListeningTarget(null);
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setAiError(`Mic error: ${event.error}. Please allow microphone access.`);
      }
    };

    recognition.onend = () => {
      setListeningTarget(null);
      const spoken = finalTranscript.trim();
      if (!spoken) return;

      if (target === 'issue') {
        setIssueText(spoken);
        handleAskAI(spoken);
      } else {
        setAlarmMessage(spoken);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleAskAI = async (overrideText) => {
    const cleanIssue = String(overrideText ?? issueText).trim();
    if (!cleanIssue || aiLoading) return;

    setAiLoading(true);
    setAiError('');
    try {
      const token =
        localStorage.getItem('token') ||
        localStorage.getItem('authToken') ||
        localStorage.getItem('pulse_token');

      const res = await fetch(`${getBackendOrigin()}/api/ai/health/suggest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          issueText: cleanIssue,
          currentDiet: dietPlan.trim(),
          language: activeLang,
          currentTime: liveClock.hhmm24,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'AI request failed');
      }

      if (data.dietPlan) setDietPlan(data.dietPlan);
      if (data.waterTarget) setWaterTarget(String(data.waterTarget));
      setAiGuide({
        careTips: data.careTips || [],
        avoidTips: data.avoidTips || [],
      });

      // Convert AI reminders into Date + Hour + Minute + AM/PM alarms
      if (Array.isArray(data.reminders) && data.reminders.length > 0) {
        const aiAlarms = data.reminders.map((rem, idx) => {
          const { hour, minute, ampm } = from24Hour(rem.time);
          return {
            id: `ai-alarm-${Date.now()}-${idx}`,
            date: date || safeTodayKey(),
            hour,
            minute,
            ampm,
            title: rem.title,
            enabled: true,
            source: 'AI',
            lastTriggeredKey: '',
          };
        });
        setAlarms((prev) => [...aiAlarms, ...prev.filter((a) => a.source !== 'AI')]);
      }
    } catch (err) {
      setAiError(err.message || 'Could not reach AI service.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddManualAlarm = (e) => {
    e.preventDefault();
    const cleanMsg = alarmMessage.trim();
    if (!cleanMsg) return;

    const newAlarm = {
      id: `manual-alarm-${Date.now()}`,
      date: alarmDate || safeTodayKey(),
      hour: alarmHour,
      minute: alarmMinute,
      ampm: alarmAmPm,
      title: cleanMsg,
      enabled: true,
      source: 'Manual',
      lastTriggeredKey: '',
    };

    setAlarms((prev) => [newAlarm, ...prev]);
    setAlarmMessage('');
  };

  const handleSnoozeAlarm = () => {
    if (!ringingAlarm) return;
    const snoozeDt = new Date(Date.now() + 5 * 60 * 1000);
    const { hour, minute, ampm } = from24Hour(
      `${String(snoozeDt.getHours()).padStart(2, '0')}:${String(
        snoozeDt.getMinutes()
      ).padStart(2, '0')}`
    );
    const snoozeDate = safeTodayKey();

    setAlarms((prev) => [
      {
        id: `snooze-${Date.now()}`,
        date: snoozeDate,
        hour,
        minute,
        ampm,
        title: `${ringingAlarm.title} (Snoozed)`,
        enabled: true,
        source: 'Snooze',
        lastTriggeredKey: '',
      },
      ...prev,
    ]);
    setRingingAlarm(null);
  };

  const toggleAlarmEnabled = (id) => {
    setAlarms((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, enabled: !a.enabled, lastTriggeredKey: '' } : a
      )
    );
  };

  const deleteAlarm = (id) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
  };

  const handleWeeklyAnalysis = async () => {
    if (weeklyLoading) return;
    setWeeklyLoading(true);
    try {
      const token =
        localStorage.getItem('token') ||
        localStorage.getItem('authToken') ||
        localStorage.getItem('pulse_token');

      const res = await fetch(`${getBackendOrigin()}/api/ai/health/weekly-summary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          healthLogs: sortedLogs.slice(0, 7),
          sleepLogs: (Array.isArray(sleepLogs) ? sleepLogs : []).slice(0, 7),
          language: activeLang,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Weekly analysis failed');
      }
      setWeeklySummary(data.summary || '');
    } catch (err) {
      setWeeklySummary(err.message || 'Unable to generate weekly summary right now.');
    } finally {
      setWeeklyLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving || (!issueText.trim() && !dietPlan.trim())) return;

    setSaving(true);
    try {
      await addHealthLog({
        date: date || safeTodayKey(),
        issueText: issueText.trim() || 'Daily Wellness',
        dietPlan: dietPlan.trim(),
        waterTarget: waterTarget || '2.5',
        voiceUrl: '',
      });
      setIssueText('');
      setDietPlan('');
      setWaterTarget('2.5');
      setAiGuide(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="health-ai-page">
      <style>{`
        .health-ai-page {
          width: 100%;
          max-width: 920px;
          margin: 0 auto;
          padding-bottom: 40px;
          box-sizing: border-box;
        }

        .health-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .health-title-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .health-heading {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
        }

        .health-sub {
          margin: 2px 0 0 0;
          font-size: 13px;
          opacity: 0.78;
        }

        /* Form Card */
        .health-form-card {
          padding: 16px;
          border-radius: 16px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          margin-bottom: 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .health-grid-two {
          display: grid;
          grid-template-columns: 155px minmax(0, 1fr);
          gap: 12px;
        }

        .health-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .health-label {
          font-size: 12.5px;
          font-weight: 700;
          opacity: 0.85;
        }

        .health-input,
        .health-textarea,
        .health-select {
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

        .health-select option {
          background-color: #1e293b;
          color: #f8fafc;
        }

        .health-input:focus,
        .health-textarea:focus,
        .health-select:focus {
          border-color: #10b981;
        }

        .health-issue-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .health-issue-row .health-input {
          flex: 1 1 200px;
        }

        .health-mic-group {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .health-mic-lang {
          padding: 9px 7px;
          border-radius: 10px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.12));
          color: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .health-mic-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 10px 13px;
          border-radius: 11px;
          border: 1px solid rgba(59, 130, 246, 0.55);
          background: rgba(59, 130, 246, 0.16);
          color: #3b82f6;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }

        .health-mic-btn.listening {
          background: #ef4444;
          border-color: #ef4444;
          color: #ffffff;
          animation: micPulse 1.1s infinite;
        }

        @keyframes micPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.55); }
          50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
        }

        .health-ai-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 16px;
          border-radius: 11px;
          border: none;
          background: linear-gradient(135deg, #7c3aed, #ec4899);
          color: #ffffff;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          box-shadow: 0 4px 14px rgba(124, 58, 237, 0.32);
        }

        .health-ai-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        /* AI Guidance Box */
        .health-ai-box {
          padding: 14px;
          border-radius: 14px;
          border: 1px solid rgba(168, 85, 247, 0.45);
          background: rgba(168, 85, 247, 0.08);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .health-ai-box-title {
          margin: 0;
          font-size: 13.5px;
          font-weight: 800;
          color: #a855f7;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .health-ai-cols {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .health-ai-subcard {
          padding: 10px 12px;
          border-radius: 10px;
          background: rgba(148, 163, 184, 0.1);
          border: 1px solid rgba(148, 163, 184, 0.22);
        }

        .health-ai-subcard h4 {
          margin: 0 0 6px 0;
          font-size: 12px;
          font-weight: 700;
        }

        .health-ai-subcard ul {
          margin: 0;
          padding-left: 16px;
          font-size: 12.5px;
          line-height: 1.45;
        }

        .health-ai-disclaimer {
          margin: 0;
          font-size: 11px;
          opacity: 0.72;
        }

        .health-bottom-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        .health-save-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 11px 20px;
          border-radius: 12px;
          border: none;
          background: #10b981;
          color: #ffffff;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .health-save-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        /* =========================================================
           Dedicated Meal & Health Alarm Setter Card
           ========================================================= */
        .health-alarm-card {
          padding: 16px;
          border-radius: 16px;
          border: 1.5px solid rgba(245, 158, 11, 0.45);
          background: rgba(245, 158, 11, 0.07);
          margin-bottom: 18px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .health-alarm-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }

        .health-live-clock-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 11px;
          border-radius: 999px;
          background: rgba(245, 158, 11, 0.18);
          border: 1px solid rgba(245, 158, 11, 0.45);
          font-size: 12.5px;
          font-weight: 800;
        }

        .health-notif-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .health-notif-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 10px;
          border: none;
          background: #f59e0b;
          color: #0f172a;
          font-size: 12.5px;
          font-weight: 800;
          cursor: pointer;
        }

        .health-notif-btn.granted {
          background: #16a34a;
          color: #ffffff;
        }

        .health-test-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 8px 12px;
          border-radius: 10px;
          border: 1px solid rgba(245, 158, 11, 0.5);
          background: rgba(245, 158, 11, 0.14);
          color: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        /* Manual Alarm Creator Grid: Date + Hour + Min + AM/PM */
        .alarm-setter-form {
          padding: 12px;
          border-radius: 12px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .alarm-time-grid {
          display: grid;
          grid-template-columns: 1.5fr 0.85fr 0.85fr 0.85fr;
          gap: 8px;
        }

        .alarm-msg-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .alarm-msg-row .health-input {
          flex: 1 1 220px;
        }

        .alarm-add-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 16px;
          border-radius: 11px;
          border: none;
          background: #f59e0b;
          color: #0f172a;
          font-size: 13.5px;
          font-weight: 800;
          cursor: pointer;
          white-space: nowrap;
        }

        .alarm-add-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Saved Alarms List */
        .alarms-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .alarm-row-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.05));
          flex-wrap: wrap;
        }

        .alarm-row-item.disabled {
          opacity: 0.5;
        }

        .alarm-row-left {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
          min-width: 210px;
        }

        .alarm-time-badge-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
        }

        .alarm-big-time {
          font-size: 16px;
          font-weight: 900;
          color: #f59e0b;
          letter-spacing: 0.3px;
        }

        .alarm-day-chip {
          font-size: 11px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.18);
        }

        .alarm-food-text {
          font-size: 13.5px;
          font-weight: 600;
        }

        .alarm-row-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        /* =========================================================
           Full-Screen Alarm Ringing Interface Modal
           ========================================================= */
        .alarm-ring-backdrop {
          position: fixed;
          inset: 0;
          z-index: 99999;
          background: rgba(2, 6, 23, 0.88);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }

        .alarm-ring-modal {
          width: 100%;
          max-width: 440px;
          border-radius: 24px;
          padding: 26px 22px;
          background: linear-gradient(160deg, #1e1b4b 0%, #0f172a 60%, #1f122b 100%);
          color: #f8fafc;
          border: 2px solid #f59e0b;
          box-shadow: 0 0 50px rgba(245, 158, 11, 0.45);
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
        }

        .alarm-ring-bell-circle {
          width: 74px;
          height: 74px;
          border-radius: 50%;
          background: rgba(245, 158, 11, 0.2);
          border: 2px solid #f59e0b;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: bellShake 0.6s infinite alternate;
        }

        @keyframes bellShake {
          0% { transform: rotate(-14deg) scale(1); }
          100% { transform: rotate(14deg) scale(1.08); }
        }

        .alarm-ring-status {
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1.2px;
          padding: 4px 12px;
          border-radius: 999px;
          background: #ef4444;
          color: #ffffff;
        }

        .alarm-ring-clock {
          font-size: 38px;
          font-weight: 900;
          color: #fbbf24;
          line-height: 1.1;
          margin: 0;
        }

        .alarm-ring-day {
          font-size: 13px;
          opacity: 0.82;
          margin: -6px 0 0 0;
        }

        .alarm-ring-food-box {
          width: 100%;
          padding: 16px 14px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(251, 191, 36, 0.4);
          box-sizing: border-box;
        }

        .alarm-ring-prompt {
          font-size: 12.5px;
          font-weight: 700;
          color: #fde68a;
          margin: 0 0 6px 0;
        }

        .alarm-ring-food-title {
          font-size: 18px;
          font-weight: 800;
          color: #ffffff;
          margin: 0;
          line-height: 1.4;
        }

        .alarm-ring-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          width: 100%;
          margin-top: 4px;
        }

        .alarm-stop-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 13px 14px;
          border-radius: 14px;
          border: none;
          background: #ef4444;
          color: #ffffff;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
        }

        .alarm-snooze-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 13px 14px;
          border-radius: 14px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          background: rgba(255, 255, 255, 0.12);
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
        }

        /* Weekly AI Summary Card */
        .health-weekly-card {
          padding: 14px 16px;
          border-radius: 16px;
          border: 1px solid rgba(59, 130, 246, 0.35);
          background: rgba(59, 130, 246, 0.07);
          margin-bottom: 18px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .health-weekly-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }

        .health-weekly-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 10px;
          border: 1px solid rgba(59, 130, 246, 0.5);
          background: rgba(59, 130, 246, 0.16);
          color: #3b82f6;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }

        .health-weekly-result {
          margin: 0;
          font-size: 13px;
          line-height: 1.55;
          white-space: pre-line;
          padding: 10px 12px;
          border-radius: 10px;
          background: rgba(148, 163, 184, 0.1);
        }

        /* Logs History */
        .health-logs-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .health-log-item {
          padding: 14px;
          border-radius: 14px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }

        .health-log-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .health-log-badges {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
        }

        .health-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 700;
          background: rgba(148, 163, 184, 0.16);
        }

        .health-badge.water {
          background: rgba(14, 165, 233, 0.18);
          color: #0284c7;
        }

        .health-log-issue {
          margin: 0;
          font-size: 15px;
          font-weight: 700;
        }

        .health-log-diet {
          margin: 0;
          font-size: 13px;
          opacity: 0.85;
          line-height: 1.45;
          white-space: pre-line;
        }

        .health-del-btn {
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

        @media (max-width: 640px) {
          .health-grid-two,
          .health-ai-cols {
            grid-template-columns: 1fr;
          }

          .alarm-time-grid {
            grid-template-columns: 1fr 1fr;
          }

          .health-save-btn,
          .alarm-add-btn {
            width: 100%;
          }

          .alarm-ring-actions {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Top Header */}
      <div className="health-top-bar">
        <div className="health-title-wrap">
          {onBack && (
            <button type="button" className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} />
              <span>{copy.back}</span>
            </button>
          )}
          <div>
            <h1 className="health-heading">{copy.pageTitle}</h1>
            <p className="health-sub">{copy.pageSub}</p>
          </div>
        </div>
      </div>

      {/* 1. Health Note + Mic + Ask AI Form */}
      <form className="health-form-card" onSubmit={handleSave}>
        <div className="health-grid-two">
          <div className="health-field">
            <label className="health-label">{copy.dateLabel}</label>
            <input
              type="date"
              className="health-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="health-field">
            <label className="health-label">{copy.issueLabel}</label>
            <div className="health-issue-row">
              <input
                type="text"
                className="health-input"
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
                placeholder={copy.issuePlaceholder}
              />

              {/* Voice Mic + Tanglish/Tamil Selector */}
              <div className="health-mic-group">
                <select
                  className="health-mic-lang"
                  value={micLang}
                  onChange={(e) => setMicLang(e.target.value)}
                  title="Voice Language"
                >
                  <option value="en-IN">Tanglish/EN</option>
                  <option value="ta-IN">தமிழ்</option>
                </select>

                <button
                  type="button"
                  className={`health-mic-btn ${listeningTarget === 'issue' ? 'listening' : ''}`}
                  onClick={() => startVoiceMic('issue')}
                >
                  {listeningTarget === 'issue' ? <MicOff size={15} /> : <Mic size={15} />}
                  <span>{listeningTarget === 'issue' ? copy.micStop : copy.micStart}</span>
                </button>
              </div>

              <button
                type="button"
                className="health-ai-btn"
                disabled={!issueText.trim() || aiLoading}
                onClick={() => handleAskAI()}
              >
                <Sparkles size={15} />
                <span>{aiLoading ? copy.askingAiBtn : copy.askAiBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {aiError && (
          <p style={{ margin: 0, fontSize: 12.5, color: '#ef4444', fontWeight: 600 }}>
            {aiError}
          </p>
        )}

        {/* AI Generated Food & Care Guide */}
        {aiGuide && (
          <div className="health-ai-box">
            <h3 className="health-ai-box-title">
              <Sparkles size={15} />
              <span>{copy.aiTipsTitle}</span>
            </h3>

            <div className="health-ai-cols">
              {aiGuide.careTips?.length > 0 && (
                <div className="health-ai-subcard">
                  <h4 style={{ color: '#16a34a' }}>
                    <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {copy.doLabel}
                  </h4>
                  <ul>
                    {aiGuide.careTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {aiGuide.avoidTips?.length > 0 && (
                <div className="health-ai-subcard">
                  <h4 style={{ color: '#dc2626' }}>
                    <AlertCircle size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {copy.avoidLabel}
                  </h4>
                  <ul>
                    {aiGuide.avoidTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <p className="health-ai-disclaimer">{copy.aiDisclaimer}</p>
          </div>
        )}

        <div className="health-field">
          <label className="health-label">{copy.dietLabel}</label>
          <textarea
            rows={3}
            className="health-textarea"
            value={dietPlan}
            onChange={(e) => setDietPlan(e.target.value)}
            placeholder={copy.dietPlaceholder}
          />
        </div>

        <div className="health-bottom-row">
          <div className="health-field" style={{ minWidth: 160 }}>
            <label className="health-label">{copy.waterLabel}</label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="10"
              className="health-input"
              value={waterTarget}
              onChange={(e) => setWaterTarget(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="health-save-btn"
            disabled={saving || (!issueText.trim() && !dietPlan.trim())}
          >
            <Plus size={16} />
            <span>{saving ? copy.savingBtn : copy.saveBtn}</span>
          </button>
        </div>
      </form>

      {/* 2. Meal & Health Alarm Setter (Date + Day + Hour + Minute + AM/PM + Mic) */}
      <div className="health-alarm-card">
        <div className="health-alarm-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 15 }}>
                <AlarmClock color="#f59e0b" size={18} />
                <span>{copy.alarmSectionTitle}</span>
              </span>
              <span className="health-live-clock-pill">
                <Clock size={13} color="#f59e0b" />
                <span>
                  {liveClock.displayWithSec} ({getDayName(liveClock.dateKey, activeLang)})
                </span>
              </span>
            </div>
            <p style={{ margin: '3px 0 0 0', fontSize: 12.5, opacity: 0.8 }}>
              {copy.alarmSectionSub}
            </p>
          </div>

          <div className="health-notif-actions">
            <button
              type="button"
              className={`health-notif-btn ${notifPermission === 'granted' ? 'granted' : ''}`}
              onClick={handleEnableNotifications}
            >
              {notifPermission === 'granted' ? <BellRing size={15} /> : <Bell size={15} />}
              <span>
                {notifPermission === 'granted'
                  ? copy.notifOn
                  : notifPermission === 'denied'
                  ? copy.notifBlocked
                  : copy.notifTurnOn}
              </span>
            </button>

            <button
              type="button"
              className="health-test-btn"
              onClick={() => {
                sendSystemAlarmNotification(
                  `⏰ PulseAlpha Alarm (${liveClock.display12})`,
                  'இட்லி & சூடான வெந்நீர் சாப்பிட வேண்டிய நேரம்!'
                );
                setRingingAlarm({
                  id: 'test-alarm',
                  date: liveClock.dateKey,
                  dayName: getDayName(liveClock.dateKey, activeLang),
                  displayTime: liveClock.display12,
                  title: dietPlan.trim() || 'இட்லி & சூடான வெந்நீர் சாப்பிட வேண்டிய நேரம்!',
                });
              }}
            >
              <Volume2 size={14} />
              <span>{copy.testAlarmBtn}</span>
            </button>
          </div>
        </div>

        {/* Manual Alarm Creator with Date + Hour + Minute + AM/PM + Voice Mic */}
        <form className="alarm-setter-form" onSubmit={handleAddManualAlarm}>
          <div className="alarm-time-grid">
            <div className="health-field">
              <label className="health-label">
                {copy.alarmDateLabel} ({getDayName(alarmDate, activeLang)})
              </label>
              <input
                type="date"
                className="health-input"
                value={alarmDate}
                onChange={(e) => setAlarmDate(e.target.value)}
              />
            </div>

            <div className="health-field">
              <label className="health-label">{copy.alarmHourLabel}</label>
              <select
                className="health-select"
                value={alarmHour}
                onChange={(e) => setAlarmHour(e.target.value)}
              >
                {HOURS_12.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div className="health-field">
              <label className="health-label">{copy.alarmMinLabel}</label>
              <select
                className="health-select"
                value={alarmMinute}
                onChange={(e) => setAlarmMinute(e.target.value)}
              >
                {MINUTES_60.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="health-field">
              <label className="health-label">{copy.alarmAmPmLabel}</label>
              <select
                className="health-select"
                value={alarmAmPm}
                onChange={(e) => setAlarmAmPm(e.target.value)}
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>

          <div className="alarm-msg-row">
            <input
              type="text"
              className="health-input"
              value={alarmMessage}
              onChange={(e) => setAlarmMessage(e.target.value)}
              placeholder={copy.alarmWhatPlaceholder}
            />

            <button
              type="button"
              className={`health-mic-btn ${listeningTarget === 'alarm' ? 'listening' : ''}`}
              onClick={() => startVoiceMic('alarm')}
              title="Speak what to eat"
            >
              {listeningTarget === 'alarm' ? <MicOff size={15} /> : <Mic size={15} />}
              <span>{listeningTarget === 'alarm' ? copy.micStop : copy.micStart}</span>
            </button>

            <button
              type="submit"
              className="alarm-add-btn"
              disabled={!alarmMessage.trim()}
            >
              <AlarmClock size={15} />
              <span>{copy.addAlarmBtn}</span>
            </button>
          </div>
        </form>

        {/* Active & Scheduled Alarms List */}
        {alarms.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, opacity: 0.78 }}>{copy.noAlarmsMsg}</p>
        ) : (
          <div className="alarms-list">
            {alarms.map((al) => (
              <div
                key={al.id}
                className={`alarm-row-item ${al.enabled ? '' : 'disabled'}`}
              >
                <div className="alarm-row-left">
                  <div className="alarm-time-badge-row">
                    <span className="alarm-big-time">
                      {al.hour}:{al.minute} {al.ampm}
                    </span>
                    <span className="alarm-day-chip">
                      {al.date} • {getDayName(al.date, activeLang)}
                    </span>
                    {al.source && (
                      <span
                        className="alarm-day-chip"
                        style={{
                          background:
                            al.source === 'AI'
                              ? 'rgba(168, 85, 247, 0.22)'
                              : 'rgba(245, 158, 11, 0.22)',
                        }}
                      >
                        {al.source}
                      </span>
                    )}
                  </div>
                  <span className="alarm-food-text">{al.title}</span>
                </div>

                <div className="alarm-row-right">
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(al.enabled)}
                      onChange={() => toggleAlarmEnabled(al.id)}
                    />
                    <span>{al.enabled ? 'ON' : 'OFF'}</span>
                  </label>

                  <button
                    type="button"
                    className="health-del-btn"
                    onClick={() => deleteAlarm(al.id)}
                    title={copy.deleteTitle}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Weekly AI Health + Sleep Coach */}
      <div className="health-weekly-card">
        <div className="health-weekly-top">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 14.5 }}>
              <Activity color="#3b82f6" size={16} />
              <span>{copy.weeklyTitle}</span>
            </div>
            <p style={{ margin: '2px 0 0 0', fontSize: 12.5, opacity: 0.78 }}>{copy.weeklySub}</p>
          </div>

          <button
            type="button"
            className="health-weekly-btn"
            disabled={weeklyLoading}
            onClick={handleWeeklyAnalysis}
          >
            <Sparkles size={14} />
            <span>{weeklyLoading ? copy.weeklyLoading : copy.weeklyBtn}</span>
          </button>
        </div>

        {weeklySummary && <p className="health-weekly-result">{weeklySummary}</p>}
      </div>

      {/* 4. Saved Health Logs */}
      <h3 style={{ margin: '0 0 10px 0', fontSize: 15, fontWeight: 800 }}>{copy.historyTitle}</h3>

      {sortedLogs.length === 0 ? (
        <p style={{ textAlign: 'center', opacity: 0.75, padding: '24px 12px' }}>{copy.emptyMsg}</p>
      ) : (
        <div className="health-logs-list">
          {sortedLogs.map((log) => (
            <div key={log.id} className="health-log-item">
              <div className="health-log-main">
                <div className="health-log-badges">
                  <span className="health-badge">
                    <Calendar size={12} />
                    <span>{log.date}</span>
                  </span>
                  {log.waterTarget && (
                    <span className="health-badge water">
                      <Droplets size={12} />
                      <span>{log.waterTarget}L Water</span>
                    </span>
                  )}
                </div>

                <h4 className="health-log-issue">
                  <HeartPulse
                    size={15}
                    color="#10b981"
                    style={{ verticalAlign: 'middle', marginRight: 6 }}
                  />
                  {log.issueText}
                </h4>

                {log.dietPlan && (
                  <p className="health-log-diet">
                    <Utensils
                      size={13}
                      style={{ verticalAlign: 'middle', marginRight: 6, opacity: 0.75 }}
                    />
                    {log.dietPlan}
                  </p>
                )}
              </div>

              <button
                type="button"
                className="health-del-btn"
                onClick={() => deleteHealthLog(log.id)}
                title={copy.deleteTitle}
                aria-label={copy.deleteTitle}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* =========================================================
          FULL-SCREEN RINGING ALARM INTERFACE MODAL
          ========================================================= */}
      {ringingAlarm && (
        <div className="alarm-ring-backdrop">
          <div className="alarm-ring-modal" role="alertdialog" aria-modal="true">
            <span className="alarm-ring-status">{copy.alarmRingingBadge}</span>

            <div className="alarm-ring-bell-circle">
              <AlarmClock size={38} color="#fbbf24" />
            </div>

            <p className="alarm-ring-clock">{ringingAlarm.displayTime}</p>
            <p className="alarm-ring-day">
              {ringingAlarm.date} • {ringingAlarm.dayName}
            </p>

            <div className="alarm-ring-food-box">
              <p className="alarm-ring-prompt">{copy.alarmEatPrompt}</p>
              <p className="alarm-ring-food-title">{ringingAlarm.title}</p>
            </div>

            <div className="alarm-ring-actions">
              <button
                type="button"
                className="alarm-snooze-btn"
                onClick={handleSnoozeAlarm}
              >
                <RotateCcw size={16} />
                <span>{copy.snoozeAlarmBtn}</span>
              </button>

              <button
                type="button"
                className="alarm-stop-btn"
                onClick={() => setRingingAlarm(null)}
              >
                <StopCircle size={17} />
                <span>{copy.stopAlarmBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}