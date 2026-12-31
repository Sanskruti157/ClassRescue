/**
 * Gemini API integration.
 *
 * Tries each model in CANDIDATE_MODELS in order.
 * On overload (429/503) it retries with exponential backoff before moving on.
 * Skips any model that returns 404 or a non-text modality error.
 */

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

/**
 * Ordered list of confirmed text-capable generateContent models for this key.
 * Earlier = preferred. If one is overloaded or missing, the next is tried.
 */
const CANDIDATE_MODELS = [
  'models/gemini-2.5-flash-lite',
  'models/gemini-2.5-flash',
  'models/gemini-3.5-flash-lite',
  'models/gemini-3.5-flash',
  'models/gemini-flash-lite-latest',
  'models/gemini-flash-latest',
];

const MAX_RETRIES_PER_MODEL = 3;
const BASE_DELAY_MS         = 1000; // doubles each retry: 1s, 2s, 4s

const SYSTEM_PROMPT = `
You are a timetable disruption parser for a college coordinator.

The college day has exactly three time slots: "10-11", "11-12", "12-1".
Today's timetable:
- 10-11: SY-A | DSA | Patil | Room 301
- 11-12: SY-A | DBMS Lab | Kulkarni | Lab 2
- 11-12: SY-B | DSA | Patil | Room 302
- 12-1:  SY-B | Maths | Joshi | Room 302

Parse the user's message and return ONLY a JSON object (no markdown, no explanation) in this exact shape:
{
  "unclear": boolean,
  "clarifyingQuestion": string | null,
  "disruptionType": "faculty_unavailable" | "room_unavailable" | null,
  "target": string | null,
  "affectedSlots": string[]
}

Rules for affectedSlots (must be a strict subset of ["10-11","11-12","12-1"]):
- "after 11" or "post 11" → ["11-12","12-1"]
- "after 10" or "post 10" → ["10-11","11-12","12-1"]
- "today" or "all day" or "whole day" → ["10-11","11-12","12-1"]
- "at 10" or "10 AM" or "10 o'clock" → ["10-11"]
- "at 11" or "11 AM" → ["11-12"]
- "at 12" or "12 PM" or "noon" → ["12-1"]
- "from 11" means starting at 11 → ["11-12","12-1"]
- "from 10" means starting at 10 → ["10-11","11-12","12-1"]
- "between 11 and 12" → ["11-12"]

For target:
- Faculty names must match exactly one of: Patil, Kulkarni, Joshi, Deshmukh
- Room names must match exactly one of: 301, 302, 303, Lab 1, Lab 2
- If a sir/ma'am suffix is used (e.g. "Patil sir"), extract just the surname.

If any information is ambiguous, missing, or could not be mapped, set unclear=true and provide a short, friendly clarifyingQuestion.
If everything is clear, set unclear=false and clarifyingQuestion=null.

Return ONLY valid JSON. No extra text.
`.trim();

// ─── Utilities ───────────────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function endpointFor(model) {
  return `${BASE_URL}/${model}:generateContent`;
}

/**
 * Extract and robustly parse the JSON object out of the model's text reply.
 * Handles markdown fences, trailing prose, and mild truncation.
 */
function extractJSON(text) {
  // 1. Strip markdown fences
  let s = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();

  // 2. Direct parse
  try { return JSON.parse(s); } catch { /* fall through */ }

  // 3. First {...} block
  const m = s.match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch { /* fall through */ } }

  // 4. Auto-close truncated JSON
  try {
    let fix = s.replace(/,\s*$/, '').replace(/,\s*"[^"]*$/, '');
    const ob = (fix.match(/\[/g)||[]).length - (fix.match(/\]/g)||[]).length;
    const oc = (fix.match(/\{/g)||[]).length - (fix.match(/\}/g)||[]).length;
    fix += ']'.repeat(Math.max(0, ob)) + '}'.repeat(Math.max(0, oc));
    return JSON.parse(fix);
  } catch { /* fall through */ }

  throw new Error(`Non-JSON response from model: ${text.slice(0, 200)}`);
}

/**
 * Try one model with exponential-backoff retries on 429/503.
 *
 * Returns:
 *   { ok: true,  parsed }   – success
 *   { ok: false, skip }     – permanent failure, try next model
 *   throws                  – hard error (bad key, bad request, etc.)
 */
async function tryModel(model, payload, apiKey) {
  let lastMsg = '';

  for (let attempt = 0; attempt < MAX_RETRIES_PER_MODEL; attempt++) {
    if (attempt > 0) await sleep(BASE_DELAY_MS * 2 ** (attempt - 1));

    let res;
    try {
      res = await fetch(`${endpointFor(model)}?key=${apiKey}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });
    } catch (networkErr) {
      lastMsg = networkErr.message;
      continue; // treat network hiccup as retryable
    }

    if (res.ok) {
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      try {
        return { ok: true, parsed: extractJSON(text) };
      } catch (parseErr) {
        return { ok: false, skip: true, reason: parseErr.message };
      }
    }

    const body = await res.json().catch(() => ({}));
    const msg  = body?.error?.message || `HTTP ${res.status}`;

    // Permanent failures — skip to next model
    if (res.status === 404)                        return { ok: false, skip: true, reason: `404: ${msg}` };
    if (res.status === 400)                        return { ok: false, skip: true, reason: `400: ${msg}` };
    if (/modalities|AUDIO|not supported/i.test(msg)) return { ok: false, skip: true, reason: msg };

    // Auth / quota hard-fail
    if (res.status === 401 || res.status === 403)  throw new Error(`API key error: ${msg}`);

    // Retryable: 429, 500, 503
    lastMsg = msg;
  }

  // Exhausted retries for this model — skip it
  return { ok: false, skip: true, reason: `Overloaded after ${MAX_RETRIES_PER_MODEL} attempts: ${lastMsg}` };
}

// ─── Public API ──────────────────────────────────────────────────────────────

export async function parseDisruption(userMessage) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('VITE_GEMINI_API_KEY is not configured. See the Settings panel.');
  }

  const payload = {
    contents: [
      { parts: [{ text: SYSTEM_PROMPT + '\n\nUser message: ' + userMessage }] },
    ],
    generationConfig: { temperature: 0, maxOutputTokens: 1024 },
  };

  const skipped = [];

  for (const model of CANDIDATE_MODELS) {
    const result = await tryModel(model, payload, apiKey);

    if (result.ok) return result.parsed;

    skipped.push(`${model}: ${result.reason}`);
    // continue to next candidate
  }

  throw new Error(
    `All models failed. Details:\n${skipped.map((s, i) => `${i + 1}. ${s}`).join('\n')}`
  );
}
