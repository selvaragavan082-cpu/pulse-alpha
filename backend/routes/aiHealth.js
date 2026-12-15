const express = require('express');

const router = express.Router();

const PREFERRED_MODELS = [
  'gemini-2.5-flash',
  'gemini-3-flash-preview',
  'gemini-2.5-flash-lite',
];

const HEALTH_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    dietPlan: { type: 'STRING' },
    waterTarget: { type: 'STRING' },
    careTips: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    avoidTips: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    reminders: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          time: { type: 'STRING' },
          title: { type: 'STRING' },
          category: { type: 'STRING' },
        },
        required: ['time', 'title'],
      },
    },
  },
  required: ['dietPlan', 'waterTarget', 'careTips', 'avoidTips', 'reminders'],
};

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

async function generateWithModel(apiKey, modelName, promptText, expectJson, useSchema = true) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const generationConfig = {
    temperature: 0.4,
    maxOutputTokens: 4096,
  };

  if (expectJson) {
    generationConfig.responseMimeType = 'application/json';
    if (useSchema) {
      generationConfig.responseSchema = HEALTH_RESPONSE_SCHEMA;
    }
  }

  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: promptText }],
      },
    ],
    generationConfig,
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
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

async function callGeminiAPI(promptText, expectJson = false) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  let lastError = null;

  for (const model of PREFERRED_MODELS) {
    try {
      return await generateWithModel(apiKey, model, promptText, expectJson, true);
    } catch (err) {
      lastError = err;
      // Retry same model without strict schema if schema caused rejection
      if (expectJson) {
        try {
          return await generateWithModel(apiKey, model, promptText, expectJson, false);
        } catch (retryErr) {
          lastError = retryErr;
        }
      }
    }
  }

  const discovered = await discoverFlashModel(apiKey);
  if (discovered && !PREFERRED_MODELS.includes(discovered)) {
    try {
      return await generateWithModel(apiKey, discovered, promptText, expectJson, false);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Failed to get response from Gemini AI');
}

function safeParseJson(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const startIdx = cleaned.indexOf('{');
    const endIdx = cleaned.lastIndexOf('}');
    if (startIdx !== -1 && endIdx > startIdx) {
      const sliced = cleaned.slice(startIdx, endIdx + 1);
      try {
        return JSON.parse(sliced);
      } catch {
        // Attempt cleanup of trailing commas
        const noTrailingCommas = sliced.replace(/,\s*([}\]])/g, '$1');
        return JSON.parse(noTrailingCommas);
      }
    }
    throw new Error('AI response could not be parsed. Please tap Ask AI once more.');
  }
}

// 1. AI Diet Plan, Hydration, Tamil/Tanglish Support & Auto-Alarms
router.post('/suggest', async (req, res) => {
  try {
    const {
      issueText = '',
      currentDiet = '',
      language = 'en',
      currentTime = '09:00',
    } = req.body || {};

    const cleanIssue = String(issueText).trim();
    if (!cleanIssue) {
      return res.status(400).json({ message: 'Please enter or speak a health note first.' });
    }

    const prompt = `You are a friendly, practical South Indian / Indian daily wellness assistant inside a personal planner app.
User's input: "${cleanIssue}"
Current local time of user (24-hour HH:MM): "${currentTime}"
${currentDiet ? `User's existing diet note: "${currentDiet}"` : ''}

Language Rule:
- Detect the user's input script and language!
- If the user wrote/spoke in Tamil script (e.g., "வயிறு வலிக்குது"), reply in clear, natural Tamil script.
- If the user wrote/spoke in Tanglish (Tamil in English letters like "vayiru valikuthu", "tired ah iruku"), reply in natural Tanglish.
- Otherwise reply in clear, simple English (or "${language}").

Content Rules:
- Do NOT prescribe medicines, tablets, or medical diagnoses.
- Focus on gentle home-cooked South Indian food, hydration, and rest.
- Keep every string concise (1-2 short sentences max) so JSON stays compact.
- Generate 3 timed reminders ("reminders") scheduled AFTER "${currentTime}" today in 24-hour "HH:MM" format (e.g., "17:00", "20:00", "21:30"). If currentTime is after 21:30, schedule from "07:30" onwards.

Return ONLY valid JSON with keys: dietPlan, waterTarget, careTips (array of 3 strings), avoidTips (array of 2 strings), reminders (array of {time, title, category}).`;

    const rawText = await callGeminiAPI(prompt, true);
    const parsed = safeParseJson(rawText);

    const normalizedReminders = Array.isArray(parsed.reminders)
      ? parsed.reminders
          .filter((r) => r && r.time && r.title)
          .slice(0, 4)
          .map((r, idx) => {
            const cleanTime = String(r.time).trim().slice(0, 5);
            return {
              id: `ai-rem-${Date.now()}-${idx}`,
              time: /^\d{2}:\d{2}$/.test(cleanTime) ? cleanTime : '18:00',
              title: String(r.title).trim(),
              category: String(r.category || 'wellness').trim(),
              enabled: true,
              lastTriggeredDate: '',
            };
          })
      : [];

    return res.json({
      dietPlan: String(parsed.dietPlan || '').trim(),
      waterTarget: String(parsed.waterTarget || '2.5').replace(/[^0-9.]/g, '') || '2.5',
      careTips: Array.isArray(parsed.careTips) ? parsed.careTips.slice(0, 3) : [],
      avoidTips: Array.isArray(parsed.avoidTips) ? parsed.avoidTips.slice(0, 2) : [],
      reminders: normalizedReminders,
    });
  } catch (err) {
    console.error('AI Health suggest error:', err.message);
    return res.status(500).json({
      message: err.message || 'AI suggestion failed.',
    });
  }
});

// 2. Weekly Health & Sleep Pattern Summary
router.post('/weekly-summary', async (req, res) => {
  try {
    const { healthLogs = [], sleepLogs = [], language = 'en' } = req.body || {};

    const recentHealth = (Array.isArray(healthLogs) ? healthLogs : []).slice(0, 7);
    const recentSleep = (Array.isArray(sleepLogs) ? sleepLogs : []).slice(0, 7);

    if (recentHealth.length === 0 && recentSleep.length === 0) {
      return res.json({
        summary:
          language === 'ta'
            ? 'கடந்த 7 நாட்களுக்கான Health அல்லது Sleep பதிவுகள் இல்லை. முதலில் சில பதிவுகளை சேர்க்கவும்.'
            : 'No recent health or sleep logs found for the last 7 days. Add a few entries first!',
      });
    }

    const langInstruction =
      language === 'ta'
        ? 'Respond in simple, encouraging Tamil (3 short bullet points).'
        : language === 'hi'
        ? 'Respond in simple, encouraging Hindi (3 short bullet points).'
        : 'Respond in simple, encouraging English or friendly Tanglish if the user logs use Tanglish (3 short bullet points).';

    const prompt = `Analyze these last 7 days of personal wellness logs and give 3 short, practical lifestyle observations (hydration, food consistency, and sleep duration). Do not diagnose or prescribe medicine.
${langInstruction}

Recent Health Logs: ${JSON.stringify(recentHealth)}
Recent Sleep Logs: ${JSON.stringify(recentSleep)}`;

    const summary = await callGeminiAPI(prompt, false);
    return res.json({ summary });
  } catch (err) {
    console.error('AI Weekly summary error:', err.message);
    return res.status(500).json({
      message: err.message || 'Failed to generate weekly AI summary.',
    });
  }
});

module.exports = router;