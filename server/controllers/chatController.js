import Expo from '../models/Expo.js';
import Booth from '../models/Booth.js';
import Exhibitor from '../models/Exhibitor.js';
import Schedule from '../models/Schedule.js';
import { isDBConnected } from '../config/db.js';
import { stripHtmlTags } from '../config/security.js';
import { memoryStore } from '../store/memoryStore.js';

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_COOLDOWN_MS = 10 * 60 * 1000;
const INVALID_KEY_COOLDOWN_MS = 30 * 60 * 1000;
const TRANSIENT_COOLDOWN_MS = 30 * 1000;

const keyCooldowns = new Map();

export const resetGroqKeyCooldowns = () => {
  keyCooldowns.clear();
};

export const parseGroqKeys = (env = process.env) => {
  const combined = [env?.GROQ_API_KEYS || '', env?.GROQ_API_KEY || '']
    .filter(Boolean)
    .join(',');
  const seen = new Set();
  const keys = [];
  for (const raw of combined.split(/[\s,;]+/)) {
    const trimmed = raw.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      keys.push(trimmed);
    }
  }
  return keys;
};

export const getGroqCandidateModels = (env = process.env) => {
  const raw = [
    env?.GROQ_MODEL || 'openai/gpt-oss-20b',
    'openai/gpt-oss-120b',
    'qwen/qwen3.8-27b',
  ];
  return Array.from(new Set(raw.map((m) => String(m).trim()).filter(Boolean)));
};

const isKeyInCooldown = (key, now = Date.now()) => {
  const entry = keyCooldowns.get(key);
  if (!entry) return false;
  if (entry.until <= now) {
    keyCooldowns.delete(key);
    return false;
  }
  return true;
};

const markKeyCooldown = (key, status, message = '', retryAfterSec = 0) => {
  let durationMs = TRANSIENT_COOLDOWN_MS;
  if (status === 401 || status === 403 || /invalid.*api.*key/i.test(message)) {
    durationMs = INVALID_KEY_COOLDOWN_MS;
  } else if (status === 429 || status === 402 || /rate.?limit|quota|exhaust|insufficient/i.test(message)) {
    durationMs = retryAfterSec > 0 ? retryAfterSec * 1000 : DEFAULT_COOLDOWN_MS;
  }
  keyCooldowns.set(key, {
    until: Date.now() + durationMs,
    status,
    reason: message || `HTTP ${status}`,
  });
};

const buildLiveEventContext = async () => {
  let expos = [];
  let booths = [];
  let exhibitors = [];
  let schedules = [];

  if (isDBConnected()) {
    [expos, booths, exhibitors, schedules] = await Promise.all([
      Expo.find().select('title industry venue city date halls status totalBooths availableBooths').limit(10).lean(),
      Booth.find().select('hall boothNumber type price status bookedCompany').limit(200).lean(),
      Exhibitor.find({ status: 'approved' }).select('company category hall booth floorPlanId demoSlot products').limit(25).lean(),
      Schedule.find().select('day time startTime endTime stage title track speaker').limit(25).lean(),
    ]);
  } else {
    expos = memoryStore.expos.slice(0, 10);
    booths = memoryStore.booths.slice(0, 200);
    exhibitors = memoryStore.exhibitors.filter((e) => e.status === 'approved').slice(0, 25);
    schedules = memoryStore.schedules.slice(0, 25);
  }

  const hallSummaryMap = new Map();
  for (const b of booths) {
    const h = b.hall || 'Hall A (Robotics)';
    if (!hallSummaryMap.has(h)) {
      hallSummaryMap.set(h, { available: 0, held: 0, booked: 0, minPrice: Infinity, maxPrice: 0 });
    }
    const stat = hallSummaryMap.get(h);
    if (b.status === 'available') stat.available += 1;
    else if (b.status === 'held') stat.held += 1;
    else stat.booked += 1;
    if (Number.isFinite(b.price)) {
      stat.minPrice = Math.min(stat.minPrice, b.price);
      stat.maxPrice = Math.max(stat.maxPrice, b.price);
    }
  }

  const hallLines = Array.from(hallSummaryMap.entries()).map(([hall, s]) => {
    const priceRange = s.minPrice <= s.maxPrice ? `$${s.minPrice.toLocaleString()}–$${s.maxPrice.toLocaleString()}` : '$3,900–$14,000';
    return `- ${hall}: ${s.available} available, ${s.held} held (10m lock), ${s.booked} booked (${priceRange})`;
  });

  const expoLines = expos.map(
    (e) => `- ${e.title} (${e.status || 'active'}) | ${e.industry} | ${e.venue}, ${e.city} | ${e.date || 'Oct 2026'}`
  );

  const exhLines = exhibitors.map((ex) => {
    const speakerProducts = Array.isArray(ex.products) && ex.products.length > 0 ? ` | Products: ${ex.products.slice(0, 3).join(', ')}` : '';
    return `- ${ex.company} (${ex.category || 'Robotics'}) — ${ex.booth || ex.floorPlanId || 'Booth TBD'} (${ex.hall || 'Hall A'})${speakerProducts}`;
  });

  const schedLines = schedules.slice(0, 12).map((s) => {
    const spk = typeof s.speaker === 'object' ? s.speaker?.name : s.speaker;
    const t = s.time || `${s.startTime || '09:00 AM'} - ${s.endTime || '10:00 AM'}`;
    return `- [${s.day || 'Day 1'}] ${t} | ${s.title} (${s.track}) — ${spk || 'Summit Speaker'} @ ${s.stage}`;
  });

  return {
    hallLines,
    expoLines,
    exhLines,
    schedLines,
    systemPrompt: [
      'You are EventSphere AI Concierge, strictly dedicated to the EventSphere Expo & Convention Management website.',
      'STRICT SCOPE POLICY: You MUST ONLY answer questions about EventSphere (its expos/summits, Hall A/B/C floor plan & booths, pricing, approved exhibitors, schedule sessions, VIP/Exhibitor/Speaker passes, QR/turnstile security, accounts/roles, and how to use this website).',
      'If a user asks about ANY unrelated or off-topic subject (for example: video games like GTA V, movies, music, sports, food, weather, general trivia, politics, homework, or unrelated programming), DO NOT answer the off-topic question at all. Politely decline in 1-2 short sentences and invite them to ask about EventSphere.',
      'Refusal style: "I can only assist with EventSphere expos, floor plan booths, exhibitors, schedules, passes, and portal features. How can I help you with EventSphere today?"',
      'Answer concisely in short plain Markdown bullets (avoid wide Markdown pipe tables). Never invent fake exhibitors, booths, or prices outside the live context below.',
      '',
      'LIVE EXPOS & SUMMITS:',
      ...(expoLines.length ? expoLines : ['- World Robotics & Autonomous Systems Expo 2026 (Moscone Convention Center, San Francisco, CA)']),
      '',
      'LIVE FLOOR PLAN HALLS & BOOTH AVAILABILITY:',
      ...(hallLines.length ? hallLines : ['- Hall A (Robotics), Hall B (Autonomous Mobility), Hall C (Edge AI)']),
      '',
      'APPROVED EXHIBITORS:',
      ...(exhLines.length ? exhLines : ['- Unitree Robotics Inc., Figure AI Corporation, NVIDIA Robotics Labs, Boston Dynamics']),
      '',
      'FEATURED SCHEDULE SESSIONS:',
      ...(schedLines.length ? schedLines : ['- Keynote & Summit sessions across Grand Arena Stage (Hall A), Neural Compute Hub (Hall B), Autonomous Enclave (Hall C)']),
      '',
      'PLATFORM NAVIGATION & RULES:',
      '- Public pages: /expos (Expos directory & prospectus PDF), /floor-plan (interactive 2D multi-hall booth reservation with 10-min mutex lock), /exhibitors (directory, specs PDF, B2B meeting & RFP), /schedule (agenda, bookmarks & .ics export), /passports (VIP/Exhibitor/Speaker passes & 30s rotating QR codes), /security (AES-256, TOTP MFA, turnstile telemetry).',
      '- Accounts & Roles: Public registration (/register) creates Attendee accounts only. Exhibitor and Admin (Organizer) accounts are provisioned exclusively by Administrators inside /dashboard/organizer -> Admins & Accounts or Exhibitor Applications.',
      '- Dashboards: Attendee (/dashboard/attendee), Exhibitor (/dashboard/exhibitor), Organizer/Admin (/dashboard/organizer).',
    ].join('\n'),
  };
};

const extractAssistantReply = (payload) => {
  const choice = payload?.choices?.[0]?.message;
  const content = typeof choice?.content === 'string' ? choice.content.trim() : '';
  return content;
};

export const sendWithGroqFailover = async ({
  messages,
  keys = parseGroqKeys(),
  models = getGroqCandidateModels(),
  fetchImpl = fetch,
}) => {
  if (!Array.isArray(keys) || keys.length === 0) {
    return {
      ok: false,
      error: 'No Groq API keys configured on the server.',
      failovers: 0,
    };
  }

  const orderedActive = [];
  const orderedCooling = [];
  keys.forEach((k, idx) => {
    const item = { key: k, slot: idx + 1 };
    if (isKeyInCooldown(k)) {
      orderedCooling.push(item);
    } else {
      orderedActive.push(item);
    }
  });
  const candidates = [...orderedActive, ...orderedCooling];

  let failovers = 0;
  let lastError = 'All Groq API keys exhausted or unavailable.';

  for (const { key, slot } of candidates) {
    let rotateKey = false;

    for (const model of models) {
      try {
        const bodyPayload = {
          model,
          messages,
          temperature: 0.2,
          max_completion_tokens: 768,
          ...(model.includes('gpt-oss') ? { reasoning_effort: 'low' } : {}),
        };

        const response = await fetchImpl(GROQ_CHAT_COMPLETIONS_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify(bodyPayload),
          signal: AbortSignal.timeout(15000),
        });

        const rawText = await response.text();
        let data = null;
        try {
          data = rawText ? JSON.parse(rawText) : {};
        } catch {
          data = {};
        }

        if (response.ok) {
          const reply = extractAssistantReply(data);
          if (reply) {
            return {
              ok: true,
              reply,
              model: data.model || model,
              keySlot: slot,
              failovers,
            };
          }
          lastError = `Empty completion content returned for model ${model}.`;
          continue;
        }

        const errMessage = data?.error?.message || `Groq API error (${response.status})`;
        const errCode = data?.error?.code || '';
        lastError = errMessage;

        if (
          response.status === 400 ||
          response.status === 404 ||
          /model.*not.*found|decommissioned|does not exist/i.test(errMessage) ||
          errCode === 'model_not_found'
        ) {
          // Try next model on the same key
          continue;
        }

        // Quota exhaustion, rate limit, unauthorized key, or upstream error -> mark & failover to next key
        const retryAfterSec = Number(response.headers?.get?.('retry-after') || 0);
        markKeyCooldown(key, response.status, errMessage, Number.isFinite(retryAfterSec) ? retryAfterSec : 0);
        failovers += 1;
        rotateKey = true;
        break;
      } catch (err) {
        lastError = err?.message || 'Network error calling Groq API.';
        markKeyCooldown(key, 503, lastError, 0);
        failovers += 1;
        rotateKey = true;
        break;
      }
    }

    if (!rotateKey) {
      failovers += 1;
    }
  }

  return {
    ok: false,
    error: lastError,
    failovers,
  };
};

const buildOfflineFallbackReply = (question, liveContext) => {
  const q = question.toLowerCase();
  if (/booth|hall|floor|price|reserve/.test(q)) {
    return [
      'Here is our live Floor Plan booth breakdown across the venue:',
      ...liveContext.hallLines,
      'You can reserve or hold an available booth for 10 minutes on `/floor-plan`.',
    ].join('\n');
  }
  if (/schedule|session|keynote|speaker|time|track/.test(q)) {
    return [
      'Here are upcoming highlights from the live Summit Schedule:',
      ...liveContext.schedLines.slice(0, 5),
      'View the full agenda and export `.ics` reminders on `/schedule`.',
    ].join('\n');
  }
  if (/exhibitor|company|unitree|nvidia|boston|figure|demo/.test(q)) {
    return [
      'Here are featured approved exhibitors currently on the floor:',
      ...liveContext.exhLines.slice(0, 6),
      'Explore product specs and book B2B meetings on `/exhibitors`.',
    ].join('\n');
  }
  return [
    'I can only assist with the **EventSphere** website and events. Here is what I can help you explore:',
    '- **Expos (`/expos`):** Browse summits and download official prospectus PDFs.',
    '- **Floor Plan (`/floor-plan`):** Interactive Hall A, B & C grids with live booth pricing and 10-minute locks.',
    '- **Exhibitors (`/exhibitors`):** Search robotics & AI exhibitors, book B2B meetings, or submit RFPs.',
    '- **Schedule (`/schedule`) & Passports (`/passports`):** Bookmark talks and access rotating QR/NFC digital badges.',
  ].join('\n');
};

// @desc    Chat with EventSphere AI Assistant (Groq API with automatic multi-key failover)
// @route   POST /api/chat
// @access  Public
export const chatWithAssistant = async (req, res, next) => {
  try {
    const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : null;
    const singleMessage = typeof req.body?.message === 'string' ? req.body.message : '';
    const currentPath =
      typeof req.body?.currentPath === 'string' ? stripHtmlTags(req.body.currentPath).slice(0, 80) : '/';

    const normalizedMessages = [];
    if (rawMessages && rawMessages.length > 0) {
      for (const item of rawMessages.slice(-10)) {
        if (!item || typeof item.content !== 'string') continue;
        const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null;
        if (!role) continue;
        const clean = stripHtmlTags(item.content).trim().slice(0, 1200);
        if (clean) normalizedMessages.push({ role, content: clean });
      }
    } else if (singleMessage.trim()) {
      normalizedMessages.push({
        role: 'user',
        content: stripHtmlTags(singleMessage).trim().slice(0, 1200),
      });
    }

    const lastUserMessage = [...normalizedMessages].reverse().find((m) => m.role === 'user');
    if (!lastUserMessage) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a message for the assistant.',
      });
    }

    const liveContext = await buildLiveEventContext();
    const systemMessage = {
      role: 'system',
      content: `${liveContext.systemPrompt}\n\nUSER CURRENT PAGE: ${currentPath}`,
    };

    const groqResult = await sendWithGroqFailover({
      messages: [systemMessage, ...normalizedMessages],
    });

    if (groqResult.ok) {
      return res.status(200).json({
        success: true,
        reply: groqResult.reply,
        provider: 'groq',
        model: groqResult.model,
        keySlot: groqResult.keySlot,
        failovers: groqResult.failovers,
      });
    }

    // Graceful deterministic concierge fallback if all external Groq keys fail or offline
    return res.status(200).json({
      success: true,
      reply: buildOfflineFallbackReply(lastUserMessage.content, liveContext),
      provider: 'fallback',
      failovers: groqResult.failovers,
    });
  } catch (err) {
    next(err);
  }
};
