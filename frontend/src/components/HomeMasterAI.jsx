import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Bot,
  User,
  Trash2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';

const RENDER_BACKEND_URL = 'https://pulse-alpha-z67o.onrender.com';

function getBackendOrigin() {
  const raw =
    RENDER_BACKEND_URL ||
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    '';
  return raw.replace(/\/api\/?$/, '').replace(/\/$/, '');
}

function getTodayYMD() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

const QUICK_PROMPTS = [
  'இன்னைக்கு எனக்கு என்ன வேலை / ஈவென்ட் இருக்கு?',
  'என்னோட Documents எப்போ Expiry ஆகுது?',
  'Document எப்படி சேவ் பண்றது? Tutorial சொல்லு',
  'இந்த App முழுசா எப்படி யூஸ் பண்றது?',
];

export default function HomeMasterAI() {
  const lifeData = useLifeData() || {};
  const { language, preferredLang } = useLanguage() || {};
  const activeLang = language || preferredLang || 'en';

  const [isOpen, setIsOpen] = useState(true);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [micLang, setMicLang] = useState('en-IN');

  const [messages, setMessages] = useState([
    {
      id: 'welcome-msg',
      role: 'ai',
      text: 'வணக்கம்! நான் உங்க PulseAlpha Master AI. Calendar தேதிகள், Documents, To-Do வேலைகள், Career, Health, Sleep பத்தி எது வேணாலும் கேளுங்க — இல்லன்னா App யூஸ் பண்ற Tutorial கேளுங்க!',
    },
  ]);

  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const collectFullAppSnapshot = () => {
    let sleepSettings = null;
    let healthAlarms = [];
    try {
      const rawSleep = localStorage.getItem('pulse_sleep_reminder_settings_v1');
      if (rawSleep) sleepSettings = JSON.parse(rawSleep);
    } catch {
      // Ignore
    }
    try {
      const rawAlarms = localStorage.getItem('pulse_health_alarms_v2');
      if (rawAlarms) healthAlarms = JSON.parse(rawAlarms);
    } catch {
      // Ignore
    }

    return {
      events: lifeData.events || lifeData.calendarEvents || [],
      dates: lifeData.dates || lifeData.importantDates || [],
      documents: lifeData.documents || [],
      todos: lifeData.todos || lifeData.tasks || [],
      career: lifeData.career || lifeData.careerItems || lifeData.careerLogs || [],
      healthLogs: lifeData.healthLogs || [],
      sleepLogs: lifeData.sleepLogs || [],
      sleepSettings,
      healthAlarms,
    };
  };

  const sendQuestion = async (overrideText) => {
    const cleanText = String(overrideText ?? input).trim();
    if (!cleanText || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: cleanText,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const token =
        localStorage.getItem('token') ||
        localStorage.getItem('authToken') ||
        localStorage.getItem('pulse_token');

      const res = await fetch(`${getBackendOrigin()}/api/ai/assistant/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          question: cleanText,
          todayDate: getTodayYMD(),
          language: activeLang,
          appData: collectFullAppSnapshot(),
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'AI response error');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'ai',
          text: data.reply || 'பதில் கிடைக்கவில்லை. மீண்டும் முயற்சிக்கவும்.',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'ai',
          text: `சிறிய பிழை: ${err.message || 'Server connect ஆகல. கொஞ்சம் கழித்து ட்ரை பண்ணுங்க.'}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceMic = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Voice Mic is supported in Google Chrome / Edge.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = micLang;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let spokenFinal = '';

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          spokenFinal += chunk;
        } else {
          interim += chunk;
        }
      }
      setInput((spokenFinal || interim).trim());
    };

    recognition.onerror = () => setListening(false);

    recognition.onend = () => {
      setListening(false);
      const finalClean = spokenFinal.trim();
      if (finalClean) {
        sendQuestion(finalClean);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <div className="home-master-ai-card">
      <style>{`
        .home-master-ai-card {
          width: 100%;
          max-width: 980px;
          margin: 0 auto 18px auto;
          border-radius: 16px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          padding: 14px 16px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .home-ai-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }

        .home-ai-title-box {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .home-ai-icon-badge {
          width: 36px;
          height: 36px;
          border-radius: 11px;
          background: rgba(59, 130, 246, 0.16);
          border: 1px solid rgba(59, 130, 246, 0.4);
          color: #3b82f6;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .home-ai-title {
          margin: 0;
          font-size: 15.5px;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .home-ai-sub {
          margin: 2px 0 0 0;
          font-size: 12px;
          opacity: 0.78;
        }

        .home-ai-header-actions {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .home-ai-icon-btn {
          padding: 6px 10px;
          border-radius: 9px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.32));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          color: inherit;
          font-size: 12px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
        }

        .home-ai-chips {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .home-ai-chip {
          padding: 5px 10px;
          border-radius: 999px;
          border: 1px solid rgba(59, 130, 246, 0.38);
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
          font-size: 11.5px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .home-ai-chip:hover {
          background: rgba(59, 130, 246, 0.2);
        }

        .home-ai-messages {
          max-height: 250px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 10px;
          border-radius: 12px;
          background: var(--bg-secondary, rgba(148, 163, 184, 0.07));
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.2));
        }

        .home-ai-msg-row {
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }

        .home-ai-msg-row.user {
          flex-direction: row-reverse;
        }

        .home-ai-avatar {
          width: 26px;
          height: 26px;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .home-ai-avatar.ai {
          background: rgba(59, 130, 246, 0.2);
          color: #3b82f6;
        }

        .home-ai-avatar.user {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .home-ai-bubble {
          max-width: 84%;
          padding: 9px 12px;
          border-radius: 12px;
          font-size: 13px;
          line-height: 1.5;
          white-space: pre-line;
          word-break: break-word;
        }

        .home-ai-bubble.ai {
          background: var(--bg-card, rgba(255, 255, 255, 0.06));
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.25));
        }

        .home-ai-bubble.user {
          background: #2563eb;
          color: #ffffff;
        }

        .home-ai-form {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .home-ai-input {
          flex: 1 1 220px;
          padding: 10px 12px;
          border-radius: 11px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          color: var(--text-primary, inherit);
          font-size: 13.5px;
          outline: none;
          font-family: inherit;
        }

        .home-ai-input:focus {
          border-color: #3b82f6;
        }

        .home-ai-lang-select {
          padding: 9px 7px;
          border-radius: 10px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.12));
          color: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .home-ai-lang-select option {
          background: #1e293b;
          color: #f8fafc;
        }

        .home-ai-mic-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 10px 12px;
          border-radius: 11px;
          border: 1px solid rgba(59, 130, 246, 0.5);
          background: rgba(59, 130, 246, 0.16);
          color: #3b82f6;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .home-ai-mic-btn.listening {
          background: #ef4444;
          border-color: #ef4444;
          color: #ffffff;
        }

        .home-ai-send-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 16px;
          border-radius: 11px;
          border: none;
          background: #2563eb;
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
        }

        .home-ai-send-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
      `}</style>

      {/* Top Header */}
      <div className="home-ai-header">
        <div className="home-ai-title-box">
          <div className="home-ai-icon-badge">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="home-ai-title">
              <span>PulseAlpha Master AI Assistant</span>
            </h3>
            <p className="home-ai-sub">
              Calendar • Documents • To-Do • Career • Health • Sleep • Full App Tutorial
            </p>
          </div>
        </div>

        <div className="home-ai-header-actions">
          {messages.length > 1 && (
            <button
              type="button"
              className="home-ai-icon-btn"
              onClick={() => setMessages((prev) => [prev[0]])}
              title="Clear Chat"
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          )}

          <button
            type="button"
            className="home-ai-icon-btn"
            onClick={() => setIsOpen((v) => !v)}
          >
            {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            <span>{isOpen ? 'Hide' : 'Open AI'}</span>
          </button>
        </div>
      </div>

      {isOpen && (
        <>
          {/* Quick Suggestion Chips */}
          <div className="home-ai-chips">
            {QUICK_PROMPTS.map((q, idx) => (
              <button
                key={idx}
                type="button"
                className="home-ai-chip"
                onClick={() => sendQuestion(q)}
              >
                <HelpCircle size={12} />
                <span>{q}</span>
              </button>
            ))}
          </div>

          {/* Chat Messages */}
          <div className="home-ai-messages">
            {messages.map((m) => (
              <div key={m.id} className={`home-ai-msg-row ${m.role}`}>
                <div className={`home-ai-avatar ${m.role}`}>
                  {m.role === 'ai' ? <Bot size={15} /> : <User size={15} />}
                </div>
                <div className={`home-ai-bubble ${m.role}`}>{m.text}</div>
              </div>
            ))}

            {loading && (
              <div className="home-ai-msg-row ai">
                <div className="home-ai-avatar ai">
                  <Bot size={15} />
                </div>
                <div className="home-ai-bubble ai">
                  உங்க App டேட்டாவைச் சரிபார்த்து பதில் தயாரிக்கிறது...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input + Voice Mic + Ask Button */}
          <form
            className="home-ai-form"
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion();
            }}
          >
            <input
              type="text"
              className="home-ai-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="எந்த தேதியில என்ன இருக்கு, Document எங்க, இல்ல Tutorial எது வேணாலும் கேளுங்க..."
            />

            <select
              className="home-ai-lang-select"
              value={micLang}
              onChange={(e) => setMicLang(e.target.value)}
              title="Voice Language"
            >
              <option value="en-IN">Tanglish/EN</option>
              <option value="ta-IN">தமிழ்</option>
            </select>

            <button
              type="button"
              className={`home-ai-mic-btn ${listening ? 'listening' : ''}`}
              onClick={toggleVoiceMic}
            >
              {listening ? <MicOff size={15} /> : <Mic size={15} />}
              <span>{listening ? 'Listening...' : 'Mic'}</span>
            </button>

            <button
              type="submit"
              className="home-ai-send-btn"
              disabled={!input.trim() || loading}
            >
              <Send size={14} />
              <span>Ask AI</span>
            </button>
          </form>
        </>
      )}
    </div>
  );
}