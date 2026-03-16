import { moduleById } from './modules.js';

function detectDistortions(text = '') {
  const s = String(text || '').toLowerCase();
  const tags = [];
  if (/\balways\b|\bnever\b|\beveryone\b|\bnobody\b/.test(s)) tags.push('absolutes');
  if (/\b(i am|i'm)\s+(broken|bad|worthless|weak|crazy|failure|damaged)\b/.test(s)) tags.push('global labeling');
  if (/\bshould\b|\bmust\b|\bhave to\b/.test(s)) tags.push('should language');
  if (/judge|they think|everyone thinks|they all know/.test(s)) tags.push('mind reading');
  if (!tags.length) tags.push('self-blame shortcut');
  return tags.slice(0, 3);
}

export function buildFallback(moduleId, payload = {}) {
  const mod = moduleById(moduleId);
  const harshLine = String(payload.harshLine || payload.input || '').trim();
  const trigger = String(payload.trigger || '').trim();
  const emotion = String(payload.emotion || '').trim();
  const valueArea = String(payload.valueArea || '').trim();

  switch (moduleId) {
    case 'kind_line': {
      const bases = [
        'This is a painful thought, not a verdict about my worth.',
        'This moment is hard, and I can respond without attacking myself.',
        'Struggling does not erase my value or my future.'
      ];
      const options = [
        `${bases[0]} I can be kind to myself while I work through it.`,
        `${bases[1]} Many people carry thoughts like this when they feel ashamed.`,
        `${bases[2]} This situation matters, but it does not define all of me.`
      ];
      return {
        ok: true,
        mode: 'fallback',
        moduleId,
        coachText: harshLine
          ? `Here are three kinder and still believable rewrites for: “${harshLine}”`
          : 'Here are three kinder and still believable rewrites.',
        options,
        rationale: 'The fallback keeps the language brief, believable, and non-clinical.'
      };
    }
    case 'reframe_lab': {
      const distortions = detectDistortions(harshLine);
      return {
        ok: true,
        mode: 'fallback',
        moduleId,
        coachText: 'Let’s loosen the harsh interpretation without pretending everything is fine.',
        distortions,
        balancedLine: harshLine
          ? `A more balanced version could be: “${harshLine.replace(/always|never/gi, 'sometimes')}”`
          : 'A more balanced line could be: “This is difficult, but it is not the whole story.”',
        evidenceFor: trigger ? `It makes sense that this thought showed up after ${trigger}.` : 'The thought probably connects to a painful or high-pressure moment.',
        evidenceAgainst: 'One painful moment is not enough evidence to define who you are.'
      };
    }
    case 'common_humanity': {
      return {
        ok: true,
        mode: 'fallback',
        moduleId,
        coachText: 'A common-humanity reminder should reduce isolation without minimizing the problem.',
        story: `Many people feel ${emotion || 'ashamed or stuck'} after a painful moment and start treating that feeling like a permanent identity. That pattern is human, and it can be interrupted.`,
        takeaway: 'Having this thought does not mean you are the only one or that the thought is true.',
        reflectionPrompt: 'Which line feels most believable right now?'
      };
    }
    case 'values_compass': {
      const area = valueArea || 'care';
      const planMap = {
        connection: 'If I start hiding, then I will send one short message to a supportive person.',
        health: 'If the shame spike hits, then I will step away for three slow breaths and a short walk.',
        work: 'If I start telling myself I am not capable, then I will do a five-minute start on one task.',
        care: 'If the harsh line shows up, then I will do one small act of care before judging myself further.'
      };
      return {
        ok: true,
        mode: 'fallback',
        moduleId,
        coachText: 'Pick a plan small enough to do on a bad day.',
        ifThenPlan: planMap[area] || planMap.care,
        backupPlan: 'Backup plan: pause, name the thought, and choose the easiest next step available.',
        whyItFits: `This targets withdrawal by replacing avoidance with one tiny ${area}-aligned move.`
      };
    }
    default: {
      return {
        ok: true,
        mode: 'fallback',
        moduleId,
        coachText: mod ? mod.description : 'Bounded reflective support.',
        options: []
      };
    }
  }
}
