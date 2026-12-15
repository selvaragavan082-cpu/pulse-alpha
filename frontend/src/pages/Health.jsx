import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDateKey } from '../utils/dateHelpers';

const RENDER_BACKEND_URL = 'https://pulse-alpha-z67o.onrender.com';

const HEALTH_TEXT = {
  en: {
    back: 'Back',
    pageTitle: 'Health & Diet AI',
    pageSub: 'Log daily wellness, auto-generate meal & water plans with Gemini AI',
    dateLabel: 'Date',
    issueLabel: 'Health Note / Goal',
    issuePlaceholder: 'e.g., Late night coding tiredness, Mild cold, Weight gain, Healthy day...',
    askAiBtn: 'Ask AI (Auto-Fill Diet & Water)',
    askingAiBtn: 'AI Thinking...',
    dietLabel: 'Diet Plan',
    dietPlaceholder: 'Morning, lunch & dinner plan (or click Ask AI above)...',
    waterLabel: 'Water Target (Liters)',
    saveBtn: 'Save Health Log',
    savingBtn: 'Saving...',
    aiTipsTitle: 'AI Wellness & Food Guide',
    doLabel: 'Recommended Habits & Foods',
    avoidLabel: 'Things to Avoid',
    aiDisclaimer: 'For general diet & daily wellness planning only — consult a doctor for medical issues.',
    weeklyTitle: '7-Day AI Health & Sleep Coach',
    weeklySub: 'Get personalized insights from your recent health & sleep logs',
    weeklyBtn: 'Analyze Last 7 Days',
    weeklyLoading: 'Analyzing...',
    historyTitle: 'Saved Health Logs',
    emptyMsg: 'No health logs yet. Enter your note above and try Ask AI!',
    deleteTitle: 'Delete log',
  },
  ta: {
    back: 'பின்செல்',
    pageTitle: 'ஹெல்த் & டயட் AI',
    pageSub: 'தினசரி ஆரோக்கியம், டயட் பிளான் & தண்ணீர் அளவை AI மூலம் திட்டமிடுங்கள்',
    dateLabel: 'தேதி',
    issueLabel: 'உடல்நிலை குறிப்பு / இலக்கு',
    issuePlaceholder: 'உதா: Late night coding tiredness, சளி, Weight gain, Normal healthy day...',
    askAiBtn: 'Ask AI (டயட் & தண்ணி அளவு)',
    askingAiBtn: 'AI யோசிக்கிறது...',
    dietLabel: 'டயட் பிளான் (Diet Plan)',
    dietPlaceholder: 'காலை, மதியம், இரவு உணவுத் திட்டம் (அல்லது மேல Ask AI அழுத்துங்க)...',
    waterLabel: 'தண்ணீர் இலக்கு (லிட்டர்)',
    saveBtn: 'ஹெல்த் பதிவை சேமி',
    savingBtn: 'சேமிக்கிறது...',
    aiTipsTitle: 'AI உணவு & ஆரோக்கிய வழிகாட்டி',
    doLabel: 'செய்ய வேண்டியவை & உணவுகள்',
    avoidLabel: 'தவிர்க்க வேண்டியவை',
    aiDisclaimer: 'இது பொதுவான உணவு மற்றும் ஆரோக்கிய திட்டமிடலுக்கு மட்டுமே — உடல்நலப் பிரச்சனைகளுக்கு மருத்துவரை அணுகவும்.',
    weeklyTitle: '7-நாள் AI ஹெல்த் & தூக்க ரிப்போர்ட்',
    weeklySub: 'உங்க சமீபத்திய Health & Sleep பதிவுகளை AI ஆய்வு செய்யும்',
    weeklyBtn: '7 நாட்களை ஆய்வு செய்',
    weeklyLoading: 'ஆய்வு செய்கிறது...',
    historyTitle: 'சேமித்த ஹெல்த் பதிவுகள்',
    emptyMsg: 'இன்னும் ஹெல்த் பதிவு எதுவும் இல்லை. மேல டைப் பண்ணி Ask AI ட்ரை பண்ணுங்க!',
    deleteTitle: 'நீக்கு',
  },
  hi: {
    back: 'वापस',
    pageTitle: 'हेल्थ और डाइट AI',
    pageSub: 'दैनिक स्वास्थ्य लॉग करें और Gemini AI से डाइट व पानी का प्लान बनाएं',
    dateLabel: 'तारीख',
    issueLabel: 'स्वास्थ्य नोट / लक्ष्य',
    issuePlaceholder: 'जैसे: थकान, हल्का जुकाम, वजन बढ़ाना, सामान्य स्वस्थ दिन...',
    askAiBtn: 'Ask AI (डाइट और पानी भरें)',
    askingAiBtn: 'AI सोच रहा है...',
    dietLabel: 'डाइट प्लान',
    dietPlaceholder: 'सुबह, दोपहर और रात का भोजन प्लान...',
    waterLabel: 'पानी का लक्ष्य (लीटर)',
    saveBtn: 'हेल्थ लॉग सेव करें',
    savingBtn: 'सेव हो रहा है...',
    aiTipsTitle: 'AI वेलनेस और भोजन गाइड',
    doLabel: 'क्या करें और खाएं',
    avoidLabel: 'किन चीजों से बचें',
    aiDisclaimer: 'यह केवल सामान्य डाइट और वेलनेस योजना के लिए है — चिकित्सा सलाह के लिए डॉक्टर से मिलें।',
    weeklyTitle: '7-दिन AI हेल्थ और नींद कोच',
    weeklySub: 'अपने हाल के हेल्थ और नींद के लॉग से सुझाव पाएं',
    weeklyBtn: 'पिछले 7 दिनों का विश्लेषण करें',
    weeklyLoading: 'विश्लेषण हो रहा है...',
    historyTitle: 'सेव किए गए हेल्थ लॉग',
    emptyMsg: 'अभी तक कोई हेल्थ लॉग नहीं है। ऊपर लिखें और Ask AI आज़माएं!',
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

  // AI States
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiGuide, setAiGuide] = useState(null);

  const [weeklyLoading, setWeeklyLoading] = useState(false);
  const [weeklySummary, setWeeklySummary] = useState('');

  const sortedLogs = useMemo(() => {
    return [...(Array.isArray(healthLogs) ? healthLogs : [])].sort((a, b) =>
      (b.date || '').localeCompare(a.date || '')
    );
  }, [healthLogs]);

  const handleAskAI = async () => {
    const cleanIssue = issueText.trim();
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
    } catch (err) {
      setAiError(err.message || 'Could not reach AI service.');
    } finally {
      setAiLoading(false);
    }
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
          grid-template-columns: 160px minmax(0, 1fr);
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
          flex: 1 1 220px;
        }

        .health-ai-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 15px;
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
          color: #c084fc;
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
          background: rgba(15, 23, 42, 0.25);
          border: 1px solid rgba(148, 163, 184, 0.2);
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
          background: rgba(15, 23, 42, 0.22);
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
          color: #38bdf8;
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
          width: 34px;
          height: 34px;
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

          .health-ai-btn,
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

      {/* Add Health Log + Ask AI Form */}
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
              <button
                type="button"
                className="health-ai-btn"
                disabled={!issueText.trim() || aiLoading}
                onClick={handleAskAI}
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
                  <h4 style={{ color: '#4ade80' }}>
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
                  <h4 style={{ color: '#f87171' }}>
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

      {/* Weekly AI Health + Sleep Coach */}
      <div className="health-weekly-card">
        <div className="health-weekly-top">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 14.5 }}>
              <Activity size={16} color="#3b82f6" />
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
    </div>
  );
}