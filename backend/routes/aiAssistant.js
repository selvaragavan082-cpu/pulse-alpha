const express = require('express');

const router = express.Router();

const PREFERRED_MODELS = [
  'gemini-2.5-flash',
  'gemini-3-flash-preview',
  'gemini-2.5-flash-lite',
];

async function discoverFlashModel(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const models = Array.isArray(data?.models) ? data.models : [];

    const validFlash = models.find((m) => {
      const name = String(m.name || '').toLowerCase();
      const methods = Array.isArray(m.supportedGenerationMethods)
        ? m.supportedGenerationMethods
        : [];
      return (
        methods.includes('generateContent') &&
        name.includes('flash') &&
        !name.includes('2.0') &&
        !name.includes('1.5') &&
        !name.includes('tts') &&
        !name.includes('image') &&
        !name.includes('audio')
      );
    });

    if (validFlash?.name) {
      return validFlash.name.replace(/^models\//, '');
    }
  } catch {
    // Ignore discovery errors
  }
  return null;
}

async function generateReply(apiKey, modelName, promptText) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: promptText }],
        },
      ],
      generationConfig: {
        temperature: 0.45,
        maxOutputTokens: 2048,
      },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Gemini error (${response.status})`);
  }

  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('')
      .trim() || '';

  if (!text) {
    throw new Error(`Empty response from ${modelName}`);
  }

  return text;
}

// POST /api/ai/assistant/chat
router.post('/chat', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: 'GEMINI_API_KEY is not configured on server.' });
    }

    const {
      question = '',
      todayDate = '',
      language = 'en',
      appData = {},
      history = [],
    } = req.body || {};

    const cleanQuestion = String(question).trim();
    if (!cleanQuestion) {
      return res.status(400).json({ message: 'Please enter or speak your question.' });
    }

    // Compact snapshot of all modules in the user's app
    const contextSnapshot = {
      todayDate,
      calendarEvents: (appData.events || appData.calendarEvents || []).slice(0, 60),
      importantDates: (appData.dates || appData.importantDates || []).slice(0, 60),
      documents: (appData.documents || []).slice(0, 60).map((d) => ({
        title: d.title,
        fileName: d.fileName,
        expiryDate: d.expiryDate,
        notes: d.notes,
        createdAt: d.createdAt,
      })),
      todos: (appData.todos || appData.tasks || []).slice(0, 60),
      career: (appData.career || appData.careerItems || appData.careerLogs || []).slice(0, 40),
      healthLogs: (appData.healthLogs || []).slice(0, 20),
      sleepLogs: (appData.sleepLogs || []).slice(0, 20),
      sleepSettings: appData.sleepSettings || null,
      healthAlarms: (appData.healthAlarms || []).slice(0, 20),
    };

    const recentChat = (Array.isArray(history) ? history : [])
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'User' : 'AI'}: ${m.text}`)
      .join('\n');

    const prompt = `You are "PulseAlpha Master AI", the built-in personal assistant inside the "PulseAlpha • Personal Life & Smart Reminder OS" web app.
Today's Date: ${todayDate}

You have complete live visibility into the user's app data across ALL modules:
${JSON.stringify(contextSnapshot)}

Complete App Tutorial Knowledge (use this whenever the user asks how to use any feature or wants a tutorial):
1. **Calendar (Home Screen)**: Click any date cell on the calendar to view or add events, reminders, and daily schedule items. Color highlights show deadlines/events on that date.
2. **Documents (Cloud + Auto-OCR + Vault Lock)**:
   - Go to the "Documents" tab at the top.
   - Click "Select Photo / Video / File" — AI automatically scans the document and fills in the Document Name and Expiry Date.
   - Click "Upload & Save to Cloud" to store it safely in MongoDB Cloud.
   - To View, Download, or Delete any file, enter your PIN or 3x3 Pattern Lock (set on first use along with 3 Security Questions; use "Forgot Password?" if you ever forget it).
3. **Dates (Important Dates & Birthdays)**: Go to the "Dates" tab to save birthdays, anniversaries, renewals, and countdown reminders.
4. **Health (Health, Diet AI & Food Alarm)**:
   - Go to the "Health" tab, type or tap the Mic button (supports Tamil & Tanglish) to describe how you feel, then click "Ask AI" for a custom South Indian diet plan, water target, and timed alarms.
   - You can also set manual alarms with Date, Hour, Minute, AM/PM, and Mic input.
5. **Career**: Go to the "Career" tab to track skills, internships, job applications, projects, and career milestones.
6. **To-Do**: Go to the "To-Do" tab to add daily tasks, set priorities, and check off completed items.
7. **Sleep**: Go to the "Sleep" tab to set Bedtime, Wake-Up Time, and repeating notifications every 5 or 10 minutes, and log daily sleep hours.

Response Rules:
- Match the user's language and script naturally! If they ask in Tamil script, reply in Tamil; if in Tanglish (Tamil in English letters), reply in friendly Tanglish; otherwise reply in clear English (preferred app language: ${language}).
- When they ask about a specific date, document, expiry date, task, event, career item, health log, or sleep log, search the JSON data above accurately and give the exact details (titles, dates, notes, status).
- If a document or event is NOT found in their saved data, clearly tell them it is not saved yet and briefly tell them which tab to add it in.
- Keep answers clear, structured with short bullet points, and directly helpful. Never expose internal passwords or secrets.

${recentChat ? `Recent Conversation:\n${recentChat}\n` : ''}User Question: "${cleanQuestion}"`;

    let lastError = null;
    for (const model of PREFERRED_MODELS) {
      try {
        const reply = await generateReply(apiKey, model, prompt);
        return res.json({ reply });
      } catch (err) {
        lastError = err;
      }
    }

    const discovered = await discoverFlashModel(apiKey);
    if (discovered && !PREFERRED_MODELS.includes(discovered)) {
      const reply = await generateReply(apiKey, discovered, prompt);
      return res.json({ reply });
    }

    throw lastError || new Error('AI Assistant is temporarily unavailable.');
  } catch (err) {
    console.error('Master AI chat error:', err.message);
    return res.status(500).json({
      message: err.message || 'Failed to get response from PulseAlpha AI.',
    });
  }
});

module.exports = router;