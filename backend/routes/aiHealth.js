const express = require('express');

const router = express.Router();

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];

async function callGeminiAPI(promptText, expectJson = false) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  let lastError = null;

  for (const model of GEMINI_MODELS) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const body = {
        contents: [
          {
            role: 'user',
            parts: [{ text: promptText }],
          },
        ],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 700,
          ...(expectJson ? { responseMimeType: 'application/json' } : {}),
        },
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        lastError = new Error(data?.error?.message || `Gemini error (${response.status})`);
        continue;
      }

      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('')
          .trim() || '';

      if (text) return text;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Failed to get response from Gemini AI');
}

// 1. AI Diet Plan, Hydration & Self-Care Auto-Fill
router.post('/suggest', async (req, res) => {
  try {
    const { issueText = '', currentDiet = '', language = 'en' } = req.body || {};
    const cleanIssue = String(issueText).trim();

    if (!cleanIssue) {
      return res.status(400).json({ message: 'Please enter a health note or goal first.' });
    }

    const langInstruction =
      language === 'ta'
        ? 'Write all values in natural Tamil (with simple English food terms where helpful).'
        : language === 'hi'
        ? 'Write all values in natural Hindi.'
        : 'Write all values in clear, simple English.';

    const prompt = `You are a practical South Indian / Indian daily wellness and nutrition assistant inside a personal planner app.
User's health note or wellness goal: "${cleanIssue}"
${currentDiet ? `User's existing diet note: "${currentDiet}"` : ''}

Rules:
- Do NOT prescribe medicines, tablets, or medical diagnoses.
- Focus on practical home-cooked Indian/South Indian food, hydration, and rest habits.
- ${langInstruction}
- Return ONLY valid JSON matching this exact schema:
{
  "dietPlan": "Concise 1-day meal plan (Morning, Lunch, Evening, Dinner) in 2-3 short lines",
  "waterTarget": "Numeric string in liters like 2.5 or 3.0",
  "careTips": ["Short tip 1", "Short tip 2", "Short tip 3"],
  "avoidTips": ["Thing to avoid 1", "Thing to avoid 2"]
}`;

    const rawText = await callGeminiAPI(prompt, true);
    const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleanedJson);

    return res.json({
      dietPlan: String(parsed.dietPlan || '').trim(),
      waterTarget: String(parsed.waterTarget || '2.5').replace(/[^0-9.]/g, '') || '2.5',
      careTips: Array.isArray(parsed.careTips) ? parsed.careTips.slice(0, 3) : [],
      avoidTips: Array.isArray(parsed.avoidTips) ? parsed.avoidTips.slice(0, 2) : [],
    });
  } catch (err) {
    console.error('AI Health suggest error:', err.message);
    return res.status(500).json({
      message: err.message || 'AI suggestion failed. Check GEMINI_API_KEY on server.',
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
        : 'Respond in simple, encouraging English (3 short bullet points).';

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