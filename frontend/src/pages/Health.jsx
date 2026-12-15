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
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDateKey } from '../utils/dateHelpers';

const RENDER_BACKEND_URL = 'https://pulse-alpha-z67o.onrender.com';
const TIMERS_STORAGE_KEY = 'pulse_ai_health_timers_v1';

const HEALTH_TEXT = {
  en: {
    back: 'Back',
    pageTitle: 'Health & Diet AI',
    pageSub: 'Speak or type in English, Tamil, or Tanglish — AI sets your diet & timed reminders',
    dateLabel: 'Date',
    issueLabel: 'Health Note / Goal (Type or Use Mic)',
    issuePlaceholder: 'e.g., "kalaila tired ah iruku", "late night coding", "cold & throat pain"...',
    askAiBtn: 'Ask AI',
    askingAiBtn: 'AI Thinking...',
    micStart: 'Speak',
    micStop: 'Listening...',
    dietLabel: 'Diet Plan',
    dietPlaceholder: 'Morning, lunch & dinner plan (auto-filled by AI)...',
    waterLabel: 'Water Target (Liters)',
    saveBtn: 'Save Health Log',
    savingBtn: 'Saving...',
    aiTipsTitle: 'AI Wellness & Food Guide',
    doLabel: 'Recommended Habits & Foods',
    avoidLabel: 'Things to Avoid',
    aiDisclaimer: 'General wellness & diet planning only — consult a doctor for medical issues.',
    timersTitle: 'AI Auto-Set Timers & Notifications',
    timersSub: 'AI automatically sets reminders for your meals, water & rest',
    notifOn: 'Notifications ON',
    notifTurnOn: 'Turn ON Notifications',
    notifBlocked: 'Notifications Blocked (Enable in Browser)',
    testAlertBtn: 'Test Alert',
    noTimersMsg: 'Ask AI above — it will automatically set timed reminders here!',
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
    pageTitle: 'ஹெல்த் & டயட் AI',
    pageSub: 'Tanglish, தமிழ் அல்லது English-ல் பேசலாம் / டைப் பண்ணலாம் — AI தானாக டைமர் செட் பண்ணும்',
    dateLabel: 'தேதி',
    issueLabel: 'உடல்நிலை குறிப்பு / இலக்கு (டைப் அல்லது மைக்)',
    issuePlaceholder: 'உதா: "kalaila romba tired ah iruku", "night coding", "சளி இருமல்"...',
    askAiBtn: 'Ask AI',
    askingAiBtn: 'AI யோசிக்கிறது...',
    micStart: 'பேசு (Mic)',
    micStop: 'கேட்கிறது...',
    dietLabel: 'டயட் பிளான் (Diet Plan)',
    dietPlaceholder: 'காலை, மதியம், இரவு உணவுத் திட்டம் (AI தானாக நிரப்பும்)...',
    waterLabel: 'தண்ணீர் இலக்கு (லிட்டர்)',
    saveBtn: 'ஹெல்த் பதிவை சேமி',
    savingBtn: 'சேமிக்கிறது...',
    aiTipsTitle: 'AI உணவு & ஆரோக்கிய வழிகாட்டி',
    doLabel: 'செய்ய வேண்டியவை & உணவுகள்',
    avoidLabel: 'தவிர்க்க வேண்டியவை',
    aiDisclaimer: 'இது பொதுவான உணவு மற்றும் ஆரோக்கிய திட்டமிடலுக்கு மட்டுமே — உடல்நலப் பிரச்சனைகளுக்கு மருத்துவரை அணுகவும்.',
    timersTitle: 'AI செட் செய்த டைமர்கள் & நோட்டிபிகேஷன்',
    timersSub: 'உணவு, தண்ணீர் & ஓய்வுக்கான டைமரை AI தானாக செட் பண்ணும்',
    notifOn: 'Notifications ON',
    notifTurnOn: 'Turn ON Notifications',
    notifBlocked: 'Notifications Blocked (Browser Settings-ல் ஆன் செய்யவும்)',
    testAlertBtn: 'Test Alert',
    noTimersMsg: 'மேல Ask AI அழுத்துங்க — உங்களுக்கான டைமர்களை AI தானாக இங்கே செட் பண்ணும்!',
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
    pageTitle: 'हेल्थ और डाइट AI',
    pageSub: 'बोलें या लिखें — AI अपने आप डाइट और टाइमर रिमाइंडर सेट करेगा',
    dateLabel: 'तारीख',
    issueLabel: 'स्वास्थ्य नोट / लक्ष्य (लिखें या बोलें)',
    issuePlaceholder: 'जैसे: "thakan lag rahi hai", "late night coding", "cold"...',
    askAiBtn: 'Ask AI',
    askingAiBtn: 'AI सोच रहा है...',
    micStart: 'बोलें',
    micStop: 'सुन रहा है...',
    dietLabel: 'डाइट प्लान',
    dietPlaceholder: 'सुबह, दोपहर और रात का भोजन प्लान...',
    waterLabel: 'पानी का लक्ष्य (लीटर)',
    saveBtn: 'हेल्थ लॉग सेव करें',
    savingBtn: 'सेव हो रहा है...',
    aiTipsTitle: 'AI वेलनेस और भोजन गाइड',
    doLabel: 'क्या करें और खाएं',
    avoidLabel: 'किन चीजों से बचें',
    aiDisclaimer: 'केवल सामान्य वेलनेस योजना के लिए — चिकित्सा सलाह के लिए डॉक्टर से मिलें।',
    timersTitle: 'AI ऑटो-टाइमर और नोटिफिकेशन',
    timersSub: 'भोजन और पानी के लिए AI द्वारा सेट किए गए रिमाइंडर',
    notifOn: 'Notifications ON',
    notifTurnOn: 'Turn ON Notifications',
    notifBlocked: 'Notifications Blocked',
    testAlertBtn: 'Test Alert',
    noTimersMsg: 'ऊपर Ask AI दबाएं — AI अपने आप टाइमर सेट कर देगा!',
    weeklyTitle: '7-दिन AI हेल्थ और नींद कोच',
    weeklySub: 'अपने हाल के हेल्थ और नींद के लॉग से सुझाव पाएं',
    weeklyBtn: 'पिछले 7 दिनों का विश्लेषण करें',
    weeklyLoading: 'विश्लेषण हो रहा है...',
    historyTitle: 'सेव किए गए हेल्थ लॉग',
    emptyMsg: 'अभी तक कोई हेल्थ लॉग नहीं है। ऊपर बोलें या लिखें और Ask AI आज़माएं!',
    deleteTitle: 'हटाएं',
  },
};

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

function getCurrentHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function format12Hour(hhmm) {
  const [hStr, mStr] = String(hhmm || '09:00').split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr || '00'} ${suffix}`;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.38);
    });
  } catch {
    // Ignore audio autoplay blocks
  }
}

async function triggerSystemNotification(title, body) {
  playGentleChime();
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
          vibrate: [200, 100, 200],
        });
        return;
      }
    }
    new Notification(title, { body, icon: '/logo.png' });
  } catch {
    // Fallback handled by in-app alert banner
  }
}

export default function Health({ onBack }) {
  const lifeData = useLifeData() || {};
  const { healthLogs = [], sleepLogs = [], addHealthLog, deleteHealthLog } = lifeData;
  const { language, preferredLang } = useLanguage();

  const activeLang = language || preferredLang || 'en';
  const copy = HEALTH_TEXT[activeLang] || HEALTH_TEXT.en;

  const [date, setDate] = useState(() => safeTodayKey());
  const [issueText, setIssueText] = useState('');
  const [dietPlan, setDietPlan] = useState('');
  const [waterTarget, setWaterTarget] = useState('2.5');
  const [saving, setSaving] = useState(false);

  // Voice Mic States
  const [isListening, setIsListening] = useState(false);
  const [micLang, setMicLang] = useState('en-IN');
  const recognitionRef = useRef(null);

  // AI States
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiGuide, setAiGuide] = useState(null);

  // Timers & Notifications States
  const [timers, setTimers] = useState(() => {
    try {
      const saved = localStorage.getItem(TIMERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'default'
  );
  const [activeAlertBanner, setActiveAlertBanner] = useState(null);

  // Weekly Summary States
  const [weeklyLoading, setWeeklyLoading] = useState(false);
  const [weeklySummary, setWeeklySummary] = useState('');

  // Persist AI Timers to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(TIMERS_STORAGE_KEY, JSON.stringify(timers));
    } catch {
      // Ignore storage quota errors
    }
  }, [timers]);

  // Background Timer Checker (Runs every 10 seconds to fire notifications on time)
  useEffect(() => {
    const checkTimers = () => {
      const currentHHMM = getCurrentHHMM();
      const todayStr = safeTodayKey();

      setTimers((prevTimers) => {
        let changed = false;
        const updated = prevTimers.map((t) => {
          if (
            t.enabled &&
            t.time === currentHHMM &&
            t.lastTriggeredDate !== todayStr
          ) {
            changed = true;
            triggerSystemNotification(
              `PulseAlpha Reminder • ${format12Hour(t.time)}`,
              t.title
            );
            setActiveAlertBanner({
              time: format12Hour(t.time),
              title: t.title,
            });
            return { ...t, lastTriggeredDate: todayStr };
          }
          return t;
        });
        return changed ? updated : prevTimers;
      });
    };

    checkTimers();
    const interval = setInterval(checkTimers, 10000);
    return () => clearInterval(interval);
  }, []);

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
      triggerSystemNotification(
        'PulseAlpha Notifications ON 🔔',
        'AI health & meal timers will notify you right on time!'
      );
    }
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
          currentTime: getCurrentHHMM(),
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

      if (Array.isArray(data.reminders) && data.reminders.length > 0) {
        setTimers(data.reminders);
      }
    } catch (err) {
      setAiError(err.message || 'Could not reach AI service.');
    } finally {
      setAiLoading(false);
    }
  };

  // Voice Speech-to-Text Mic Handler (Supports Tanglish, Tamil & English)
  const toggleMicListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setAiError('Voice input is not supported in this browser. Try Chrome on Android or Desktop.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    setAiError('');
    const recognition = new SpeechRecognition();
    recognition.lang = micLang;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalTranscript = '';

    recognition.onstart = () => {
      setIsListening(true);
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
      const combined = (finalTranscript || interim).trim();
      if (combined) {
        setIssueText(combined);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setAiError(`Mic error: ${event.error}. Please allow microphone permission.`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      const spoken = finalTranscript.trim();
      if (spoken) {
        setIssueText(spoken);
        handleAskAI(spoken);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const toggleTimerEnabled = (id) => {
    setTimers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t))
    );
  };

  const updateTimerTime = (id, newTime) => {
    setTimers((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, time: newTime, lastTriggeredDate: '' } : t
      )
    );
  };

  const deleteTimer = (id) => {
    setTimers((prev) => prev.filter((t) => t.id !== id));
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
          max-width: 900px;
          margin: 0 auto;
          padding-bottom: 36px;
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

        /* Live In-App Timer Alert Banner */
        .health-live-alert {
          padding: 12px 16px;
          margin-bottom: 14px;
          border-radius: 14px;
          border: 1.5px solid #f59e0b;
          background: rgba(245, 158, 11, 0.16);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        /* Form Card */
        .health-form-card {
          padding: 16px;
          border-radius: 16px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          margin-bottom: 16px;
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
        .health-textarea {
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

        .health-input:focus,
        .health-textarea:focus {
          border-color: #10b981;
        }

        .health-issue-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .health-issue-row .health-input {
          flex: 1 1 210px;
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
          border: 1px solid rgba(59, 130, 246, 0.5);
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
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.5); }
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

        /* AI Auto-Timers & Notifications Card */
        .health-timers-card {
          padding: 16px;
          border-radius: 16px;
          border: 1px solid rgba(245, 158, 11, 0.4);
          background: rgba(245, 158, 11, 0.07);
          margin-bottom: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .health-timers-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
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
          padding: 8px 11px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.4);
          background: transparent;
          color: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .health-timers-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .health-timer-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.05));
          flex-wrap: wrap;
        }

        .health-timer-row.disabled {
          opacity: 0.52;
        }

        .health-timer-left {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          min-width: 200px;
        }

        .health-timer-time-input {
          padding: 5px 8px;
          border-radius: 8px;
          border: 1px solid rgba(245, 158, 11, 0.5);
          background: rgba(245, 158, 11, 0.14);
          color: inherit;
          font-size: 13px;
          font-weight: 800;
        }

        .health-timer-title {
          font-size: 13.5px;
          font-weight: 600;
        }

        .health-timer-controls {
          display: flex;
          align-items: center;
          gap: 8px;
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

          .health-save-btn {
            width: 100%;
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

      {/* Live Timer Alert Banner */}
      {activeAlertBanner && (
        <div className="health-live-alert">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BellRing color="#f59e0b" size={20} />
            <div>
              <strong style={{ fontSize: 13.5 }}>
                Reminder ({activeAlertBanner.time})
              </strong>
              <div style={{ fontSize: 13 }}>{activeAlertBanner.title}</div>
            </div>
          </div>
          <button
            type="button"
            className="health-test-btn"
            onClick={() => setActiveAlertBanner(null)}
          >
            OK
          </button>
        </div>
      )}

      {/* Add Health Log + Mic + Ask AI Form */}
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

              {/* Voice Mic + Language Selector */}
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
                  className={`health-mic-btn ${isListening ? 'listening' : ''}`}
                  onClick={toggleMicListening}
                  title="Speak into Mic"
                >
                  {isListening ? <MicOff size={15} /> : <Mic size={15} />}
                  <span>{isListening ? copy.micStop : copy.micStart}</span>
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

        {/* AI Generated Self-Care & Avoid Tips */}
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

      {/* AI Auto-Set Timers & Notification Toggle Panel */}
      <div className="health-timers-card">
        <div className="health-timers-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 14.5 }}>
              <Clock color="#f59e0b" size={16} />
              <span>{copy.timersTitle}</span>
            </div>
            <p style={{ margin: '2px 0 0 0', fontSize: 12.5, opacity: 0.8 }}>{copy.timersSub}</p>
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
              onClick={() =>
                triggerSystemNotification(
                  'PulseAlpha Test Timer 🔔',
                  'Notification & alert sound working properly!'
                )
              }
            >
              <Volume2 size={14} />
              <span>{copy.testAlertBtn}</span>
            </button>
          </div>
        </div>

        {timers.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, opacity: 0.78 }}>{copy.noTimersMsg}</p>
        ) : (
          <div className="health-timers-list">
            {timers.map((timer) => (
              <div
                key={timer.id}
                className={`health-timer-row ${timer.enabled ? '' : 'disabled'}`}
              >
                <div className="health-timer-left">
                  <input
                    type="time"
                    className="health-timer-time-input"
                    value={timer.time}
                    onChange={(e) => updateTimerTime(timer.id, e.target.value)}
                  />
                  <span className="health-timer-title">{timer.title}</span>
                </div>

                <div className="health-timer-controls">
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(timer.enabled)}
                      onChange={() => toggleTimerEnabled(timer.id)}
                    />
                    <span>{timer.enabled ? 'ON' : 'OFF'}</span>
                  </label>

                  <button
                    type="button"
                    className="health-del-btn"
                    onClick={() => deleteTimer(timer.id)}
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

      {/* Weekly AI Health + Sleep Coach */}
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

      {/* Saved Health Logs */}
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
                  <HeartPulse size={15} color="#10b981" style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {log.issueText}
                </h4>

                {log.dietPlan && (
                  <p className="health-log-diet">
                    <Utensils size={13} style={{ verticalAlign: 'middle', marginRight: 6, opacity: 0.75 }} />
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
    </div>
  );
}