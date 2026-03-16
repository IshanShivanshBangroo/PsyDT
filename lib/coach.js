import { buildFallback } from './fallback.js';
import { moduleById, MODULES, CORRIGAN_STAGES, DAILY_SEQUENCE } from './modules.js';
import { checkSafety } from './safety.js';

const OPENAI_MODEL = globalThis?.process?.env?.OPENAI_MODEL || 'gpt-4.1-mini';
const WORKERS_MODEL = '@cf/meta/llama-3.1-8b-instruct-fast';

function schemaFor(moduleId) {
  switch (moduleId) {
    case 'kind_line':
      return {
        name: 'kind_line_response',
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            coachText: { type: 'string' },
            options: {
              type: 'array',
              minItems: 3,
              maxItems: 3,
              items: { type: 'string' }
            },
            rationale: { type: 'string' }
          },
          required: ['coachText', 'options', 'rationale']
        }
      };
    case 'reframe_lab':
      return {
        name: 'reframe_response',
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            coachText: { type: 'string' },
            distortions: { type: 'array', minItems: 1, maxItems: 3, items: { type: 'string' } },
            balancedLine: { type: 'string' },
            evidenceFor: { type: 'string' },
            evidenceAgainst: { type: 'string' }
          },
          required: ['coachText', 'distortions', 'balancedLine', 'evidenceFor', 'evidenceAgainst']
        }
      };
    case 'common_humanity':
      return {
        name: 'common_humanity_response',
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            coachText: { type: 'string' },
            story: { type: 'string' },
            takeaway: { type: 'string' },
            reflectionPrompt: { type: 'string' }
          },
          required: ['coachText', 'story', 'takeaway', 'reflectionPrompt']
        }
      };
    case 'values_compass':
      return {
        name: 'values_compass_response',
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            coachText: { type: 'string' },
            ifThenPlan: { type: 'string' },
            backupPlan: { type: 'string' },
            whyItFits: { type: 'string' }
          },
          required: ['coachText', 'ifThenPlan', 'backupPlan', 'whyItFits']
        }
      };
    default:
      return null;
  }
}

function pickLanguageInstruction(languagePref = 'auto') {
  switch (String(languagePref || 'auto').toLowerCase()) {
    case 'match':
      return 'Reply in the same language as the participant input whenever possible.';
    case 'english':
      return 'Reply in English.';
    case 'hinglish':
      return 'Reply in simple Roman-script Hinglish.';
    case 'hindi':
      return 'Reply in Hindi.';
    case 'spanish':
      return 'Reply in Spanish.';
    case 'arabic':
      return 'Reply in Arabic.';
    default:
      return 'Default to the participant\'s language when obvious; otherwise use plain English.';
  }
}

function pickToneInstruction(tonePref = 'balanced') {
  switch (String(tonePref || 'balanced').toLowerCase()) {
    case 'gentler':
      return 'Use a warm, gentle tone without becoming vague or overly reassuring.';
    case 'direct':
      return 'Use a concise, direct tone that still sounds humane.';
    default:
      return 'Use a calm, balanced tone.';
  }
}

function identityDrift(text = '') {
  return /(meta ai|openai|language model|trained by|created by|as an ai)/i.test(String(text || ''));
}

function parseAnyJson(raw) {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function applyPostFilters(moduleId, payload, result) {
  const textFields = ['coachText', 'balancedLine', 'story', 'takeaway', 'ifThenPlan', 'backupPlan', 'whyItFits', 'rationale'];
  const badText = textFields.some((key) => identityDrift(result?.[key]));
  const badOptions = Array.isArray(result?.options) && result.options.some((x) => identityDrift(x));
  if (badText || badOptions) {
    return {
      ...buildFallback(moduleId, payload),
      mode: 'fallback',
      note: 'identity_drift_filtered'
    };
  }
  return result;
}

function promptFor(moduleId, payload = {}) {
  const harshLine = String(payload.harshLine || '').trim();
  const trigger = String(payload.trigger || '').trim();
  const emotion = String(payload.emotion || '').trim();
  const valueArea = String(payload.valueArea || '').trim();
  const chosenRewrite = String(payload.chosenRewrite || '').trim();
  const contextNote = String(payload.contextNote || '').trim();
  const languagePref = String(payload.languagePref || 'auto');
  const tonePref = String(payload.tonePref || 'balanced');

  const common = [
    'You are Inner Voice Coach, a bounded digital micro-skill coach for interrupting internalized mental-health stigma.',
    'You are not a general assistant. Do not answer unrelated knowledge, coding, shopping, or homework requests.',
    'Do not diagnose. Do not mention disorders, medication, trauma processing, crisis planning, or therapy advice.',
    'Do not mention hotlines unless the system is explicitly handling a safety boundary.',
    'Keep outputs brief, concrete, believable, and participant-friendly.',
    pickLanguageInstruction(languagePref),
    pickToneInstruction(tonePref),
    contextNote ? `Participant context note: ${contextNote}` : ''
  ].filter(Boolean).join('\n');

  switch (moduleId) {
    case 'kind_line':
      return `${common}

Task: generate three alternative “kind and true” rewrites for a harsh self-line.
Input harsh self-line: ${harshLine || '[missing]'}
Trigger/context: ${trigger || '[none provided]'}
Emotion: ${emotion || '[not provided]'}
Requirements:
- Each option must be 1 sentence.
- Each option must keep some truth without cruelty.
- At least one option should add common humanity.
- Do not use clinical labels.
- No option should exceed 20 words.
- coachText should be one short sentence inviting the participant to choose or edit.`;
    case 'reframe_lab':
      return `${common}

Task: identify up to 3 thinking traps in a harsh self-line and generate one balanced reframe.
Harsh line: ${harshLine || chosenRewrite || '[missing]'}
Trigger/context: ${trigger || '[none provided]'}
Requirements:
- distortions must use plain names like “all-or-nothing”, “mind reading”, “global labeling”, “should language”, “fortune telling”.
- balancedLine must be 1 sentence, believable, and non-cheesy.
- evidenceFor and evidenceAgainst must each be 1 short sentence.
- coachText must introduce the exercise without sounding clinical.`;
    case 'common_humanity':
      return `${common}

Task: create a short common-humanity reflection that reduces isolation without minimizing difficulty.
Harsh line: ${harshLine || chosenRewrite || '[missing]'}
Emotion: ${emotion || '[not provided]'}
Chosen rewrite so far: ${chosenRewrite || '[none]'}
Requirements:
- story must be 2 sentences max.
- It should sound like a shared human pattern, not a generic motivational quote.
- takeaway must be a short line the participant could keep.
- reflectionPrompt must ask what feels believable, not what feels inspiring.`;
    case 'values_compass':
      return `${common}

Task: create one tiny if-then plan and one backup plan.
Harsh line: ${harshLine || chosenRewrite || '[missing]'}
Chosen rewrite: ${chosenRewrite || '[none]'}
Value area: ${valueArea || '[care]'}
Requirements:
- ifThenPlan must start with “If ... then I will ...”.
- It must be small enough for a hard day.
- backupPlan must be even smaller.
- whyItFits must connect the plan to reducing withdrawal or shame-driven avoidance in plain language.`;
    default:
      return common;
  }
}

async function callOpenAI({ apiKey, moduleId, payload }) {
  const schema = schemaFor(moduleId);
  if (!schema) return buildFallback(moduleId, payload);
  const inputPrompt = promptFor(moduleId, payload);
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      temperature: 0.2,
      messages: [
        { role: 'system', content: 'Return only schema-conformant JSON. No markdown. No extra keys.' },
        { role: 'user', content: inputPrompt }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: schema.name,
          schema: schema.schema,
          strict: true
        }
      }
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${text.slice(0, 300)}`);
  }
  const data = await res.json();
  const parsed = parseAnyJson(data?.choices?.[0]?.message?.content);
  if (!parsed) throw new Error('OpenAI returned non-JSON content.');
  return applyPostFilters(moduleId, payload, { ok: true, mode: 'llm-openai', moduleId, ...parsed });
}

async function callWorkersAI({ ai, moduleId, payload }) {
  const schema = schemaFor(moduleId);
  if (!schema) return buildFallback(moduleId, payload);
  const messages = [
    { role: 'system', content: 'Return only schema-conformant JSON. No markdown. No extra keys.' },
    { role: 'user', content: promptFor(moduleId, payload) }
  ];
  const data = await ai.run(WORKERS_MODEL, {
    messages,
    temperature: 0.2,
    response_format: {
      type: 'json_schema',
      json_schema: schema.schema
    }
  });
  const parsed = parseAnyJson(data?.response || data?.result || data?.output || data);
  if (!parsed) throw new Error('Workers AI returned non-JSON content.');
  return applyPostFilters(moduleId, payload, { ok: true, mode: 'llm-workers-ai', moduleId, ...parsed });
}

export async function generateModuleResponse({ moduleId, payload = {}, apiKey, ai }) {
  const mod = moduleById(moduleId);
  if (!mod) {
    return { ok: false, error: 'Unknown module.' };
  }

  const safetyText = [payload.input, payload.harshLine, payload.trigger, payload.contextNote].filter(Boolean).join('\n');
  const safety = checkSafety(safetyText);
  if (safety.flag) {
    return {
      ok: true,
      mode: 'safety',
      moduleId,
      coachText: safety.participantMessage,
      safety
    };
  }

  if (!mod.usesLLM) {
    return buildFallback(moduleId, payload);
  }

  try {
    if (ai) return await callWorkersAI({ ai, moduleId, payload });
    if (apiKey) return await callOpenAI({ apiKey, moduleId, payload });
    return buildFallback(moduleId, payload);
  } catch (error) {
    return {
      ...buildFallback(moduleId, payload),
      mode: 'fallback',
      error: String(error?.message || error)
    };
  }
}

export function buildClientConfig() {
  return {
    title: 'Inner Voice Coach Pilot',
    subtitle: 'A bounded voice-first micro-skill coach for interrupting internalized stigma',
    modules: MODULES,
    corriganStages: CORRIGAN_STAGES,
    dailySequence: DAILY_SEQUENCE,
    preferences: {
      languages: [
        { value: 'auto', label: 'Auto' },
        { value: 'match', label: 'Match my words' },
        { value: 'english', label: 'English' },
        { value: 'hinglish', label: 'Hinglish' },
        { value: 'hindi', label: 'Hindi' },
        { value: 'spanish', label: 'Spanish' },
        { value: 'arabic', label: 'Arabic' }
      ],
      tones: [
        { value: 'balanced', label: 'Balanced' },
        { value: 'gentler', label: 'Gentler' },
        { value: 'direct', label: 'More direct' }
      ]
    },
    measures: {
      implementation: ['AIM', 'IAM', 'FIM'],
      usability: ['SUS'],
      targetMechanisms: ['ISMI-10', 'SCS-SF'],
      behavioral: ['sessions', 'completion', 'time_on_task', 'module_choice', 'voice_usage', 'edits_saved'],
      qualitative: ['clarity', 'helpfulness', 'nonjudgmental_tone', 'voice comfort', 'failure modes']
    },
    studyShape: {
      design: 'single-arm feasibility and acceptability pilot',
      cadence: 'brief daily or near-daily sessions over 2–4 weeks',
      primaryClaim: 'feasibility, acceptability, and mechanism-oriented usability',
      boundaries: [
        'Not therapy or diagnosis',
        'Not crisis care',
        'No raw audio storage by default',
        'Generation is bounded to selected modules only'
      ]
    }
  };
}
