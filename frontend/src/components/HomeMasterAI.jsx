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

const UI_COPY_BY_LANG = {
  en: {
    subtitle: 'Connected to all modules • Ask anything or request a step-by-step tutorial',
    welcome:
      'Hello! I am your PulseAlpha Master AI. Ask me anything about your Calendar, Documents, Expiry Dates, To-Do tasks, Career, Health, Sleep, or ask for an app tutorial. (You can also ask me to reply in Tanglish, Tenglish, Hinglish, or any language!)',
    placeholder: 'Ask about any date, document, task, or app tutorial...',
    thinking: 'Checking your app data and preparing your answer...',
    clear: 'Clear',
    hide: 'Hide',
    open: 'Open AI',
    askBtn: 'Ask AI',
    micBtn: 'Mic',
    listening: 'Listening...',
  },
  ta: {
    subtitle: 'அனைத்து மாடியூல்களும் இணைக்கப்பட்டுள்ளன • எது வேணாலும் கேளுங்கள் அல்லது Tutorial கேளுங்கள்',
    welcome:
      'வணக்கம்! நான் உங்கள் PulseAlpha Master AI. Calendar தேதிகள், Documents, Expiry Dates, To-Do வேலைகள், Career, Health, Sleep அல்லது App Tutorial பற்றி எது வேண்டுமானாலும் கேளுங்கள்!',
    placeholder: 'எந்த தேதியில் என்ன இருக்கு, Document எங்க, அல்லது Tutorial கேளுங்கள்...',
    thinking: 'உங்கள் App டேட்டாவைச் சரிபார்த்து பதில் தயாரிக்கிறது...',
    clear: 'Clear',
    hide: 'Hide',
    open: 'Open AI',
    askBtn: 'Ask AI',
    micBtn: 'Mic',
    listening: 'கேட்கிறது...',
  },
  hi: {
    subtitle: 'सभी मॉड्यूल जुड़े हुए हैं • कुछ भी पूछें या ऐप ट्यूटोरियल मांगें',
    welcome:
      'नमस्ते! मैं आपका PulseAlpha Master AI हूँ। अपने Calendar, Documents, Expiry Dates, To-Do, Career, Health, Sleep या ऐप ट्यूटोरियल के बारे में कुछ भी पूछें!',
    placeholder: 'किसी भी तारीख, दस्तावेज़, कार्य या ट्यूटोरियल के बारे में पूछें...',
    thinking: 'आपके ऐप डेटा की जाँच की जा रही है...',
    clear: 'Clear',
    hide: 'Hide',
    open: 'Open AI',
    askBtn: 'Ask AI',
    micBtn: 'Mic',
    listening: 'सुन रहा है...',
  },
  te: {
    subtitle: 'అన్ని మాడ్యూల్స్ కనెక్ట్ అయ్యాయి • ఏదైనా అడగండి లేదా యాప్ ట్యుటోరియల్ అడగండి',
    welcome:
      'నమస్కారం! నేను మీ PulseAlpha Master AI. మీ Calendar తేదీలు, Documents, Expiry Dates, To-Do పనులు, Career, Health, Sleep లేదా యాప్ ట్యుటోరియల్ గురించి ఏదైనా అడగండి!',
    placeholder: 'ఏదైనా తేదీ, డాక్యుమెంట్, పని లేదా ట్యుటోరియల్ గురించి అడగండి...',
    thinking: 'మీ యాప్ డేటాను పరిశీలించి సమాధానం సిద్ధం చేస్తోంది...',
    clear: 'Clear',
    hide: 'Hide',
    open: 'Open AI',
    askBtn: 'Ask AI',
    micBtn: 'Mic',
    listening: 'వింటోంది...',
  },
  ml: {
    subtitle: 'എല്ലാ മൊഡ്യൂളുകളും ബന്ധിപ്പിച്ചിരിക്കുന്നു • എന്തും ചോദിക്കൂ അല്ലെങ്കിൽ ട്യൂട്ടോറിയൽ ചോദിക്കൂ',
    welcome:
      'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ PulseAlpha Master AI. നിങ്ങളുടെ Calendar തീയതികൾ, Documents, Expiry Dates, To-Do, Career, Health, Sleep അല്ലെങ്കിൽ ആപ്പ് ട്യൂട്ടോറിയൽ എന്നിവയെക്കുറിച്ച് എന്തും ചോദിക്കൂ!',
    placeholder: 'ഏതെങ്കിലും തീയതി, ഡോക്യുമെന്റ്, ടാസ്ക് അല്ലെങ്കിൽ ട്യൂട്ടോറിയൽ ചോദിക്കൂ...',
    thinking: 'നിങ്ങളുടെ ആപ്പ് ഡാറ്റ പരിശോധിക്കുന്നു...',
    clear: 'Clear',
    hide: 'Hide',
    open: 'Open AI',
    askBtn: 'Ask AI',
    micBtn: 'Mic',
    listening: 'കേൾക്കുന്നു...',
  },
  kn: {
    subtitle: 'ಎಲ್ಲಾ ಮಾಡ್ಯೂಲ್‌ಗಳು ಸಂಪರ್ಕಗೊಂಡಿವೆ • ಏನನ್ನಾದರೂ ಕೇಳಿ ಅಥವಾ ಟ್ಯುಟೋರಿಯಲ್ ಕೇಳಿ',
    welcome:
      'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ PulseAlpha Master AI. ನಿಮ್ಮ Calendar ದಿನಾಂಕಗಳು, Documents, Expiry Dates, To-Do, Career, Health, Sleep ಅಥವಾ ಆಪ್ ಟ್ಯುಟೋರಿಯಲ್ ಬಗ್ಗೆ ಏನನ್ನಾದರೂ ಕೇಳಿ!',
    placeholder: 'ಯಾವುದೇ ದಿನಾಂಕ, ಡಾಕ್ಯುಮೆಂಟ್, ಕೆಲಸ ಅಥವಾ ಟ್ಯುಟೋರಿಯಲ್ ಬಗ್ಗೆ ಕೇಳಿ...',
    thinking: 'ನಿಮ್ಮ ಆಪ್ ಡೇಟಾವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    clear: 'Clear',
    hide: 'Hide',
    open: 'Open AI',
    askBtn: 'Ask AI',
    micBtn: 'Mic',
    listening: 'ಕೇಳುತ್ತಿದೆ...',
  },
};

const DEFAULT_MIC_BY_LANG = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  kn: 'kn-IN',
};

export default function HomeMasterAI() {
  const lifeData = useLifeData() || {};
  const { language, preferredLang } = useLanguage() || {};
  const activeLang = String(language || preferredLang || 'en').toLowerCase();
  const uiCopy = UI_COPY_BY_LANG[activeLang] || UI_COPY_BY_LANG.en;

  const [isOpen, setIsOpen] = useState(true);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [micLang, setMicLang] = useState(() => DEFAULT_MIC_BY_LANG[activeLang] || 'en-IN');

  const [messages, setMessages] = useState([
    {
      id: 'welcome-msg',
      role: 'ai',
      text: uiCopy.welcome,
    },
  ]);

  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  // Sync welcome message & default mic language whenever the user changes App Language
  useEffect(() => {
    const nextCopy = UI_COPY_BY_LANG[activeLang] || UI_COPY_BY_LANG.en;
    setMicLang(DEFAULT_MIC_BY_LANG[activeLang] || 'en-IN');
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome-msg') {
        return [{ id: 'welcome-msg', role: 'ai', text: nextCopy.welcome }];
      }
      return prev;
    });
  }, [activeLang]);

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
          text: data.reply || 'No response received. Please try again.',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'ai',
          text: `Error: ${err.message || 'Unable to connect to server. Please try again.'}`,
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
          margin: 14px auto 18px auto;
          border-radius: 16px;
          border: 1.5px solid rgba(59, 130, 246, 0.45);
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

        .home-ai-messages {
          max-height: 240px;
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
          max-width: 85%;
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

      <div className="home-ai-header">
        <div className="home-ai-title-box">
          <div className="home-ai-icon-badge">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="home-ai-title">PulseAlpha Master AI Assistant</h3>
            <p className="home-ai-sub">{uiCopy.subtitle}</p>
          </div>
        </div>

        <div className="home-ai-header-actions">
          {messages.length > 1 && (
            <button
              type="button"
              className="home-ai-icon-btn"
              onClick={() => setMessages([{ id: 'welcome-msg', role: 'ai', text: uiCopy.welcome }])}
              title="Clear Chat"
            >
              <Trash2 size={13} />
              <span>{uiCopy.clear}</span>
            </button>
          )}

          <button
            type="button"
            className="home-ai-icon-btn"
            onClick={() => setIsOpen((v) => !v)}
          >
            {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            <span>{isOpen ? uiCopy.hide : uiCopy.open}</span>
          </button>
        </div>
      </div>

      {isOpen && (
        <>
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
                <div className="home-ai-bubble ai">{uiCopy.thinking}</div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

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
              placeholder={uiCopy.placeholder}
            />

            <select
              className="home-ai-lang-select"
              value={micLang}
              onChange={(e) => setMicLang(e.target.value)}
              title="Voice Mic Language"
            >
              <option value="en-IN">English / Mixed</option>
              <option value="ta-IN">தமிழ்</option>
              <option value="te-IN">తెలుగు</option>
              <option value="hi-IN">हिन्दी</option>
              <option value="ml-IN">മലയാളം</option>
              <option value="kn-IN">ಕನ್ನಡ</option>
            </select>

            <button
              type="button"
              className={`home-ai-mic-btn ${listening ? 'listening' : ''}`}
              onClick={toggleVoiceMic}
            >
              {listening ? <MicOff size={15} /> : <Mic size={15} />}
              <span>{listening ? uiCopy.listening : uiCopy.micBtn}</span>
            </button>

            <button
              type="submit"
              className="home-ai-send-btn"
              disabled={!input.trim() || loading}
            >
              <Send size={14} />
              <span>{uiCopy.askBtn}</span>
            </button>
          </form>
        </>
      )}
    </div>
  );
}