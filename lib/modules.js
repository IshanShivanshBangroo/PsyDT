export const MODULES = [
  {
    id: 'psychoeducation',
    title: 'Psychoeducation Bite',
    short: 'Name the stigma loop',
    description: 'A 30–60 second micro-lesson that makes the self-stigma chain visible.',
    corrigan: ['Awareness'],
    neff: [],
    nect: ['Psychoeducation'],
    usesLLM: false,
    color: '#6ea8fe'
  },
  {
    id: 'mindful_noticing',
    title: 'Mindful Noticing Mini',
    short: 'Pause and label',
    description: 'Notice the trigger, harsh line, and emotion before arguing with the thought.',
    corrigan: ['Awareness'],
    neff: ['Mindfulness'],
    nect: ['Self-compassion skill'],
    usesLLM: false,
    color: '#7ec8a5'
  },
  {
    id: 'kind_line',
    title: 'Kind Line Studio',
    short: 'Keep truth, drop cruelty',
    description: 'Generate kind-and-accurate rewrites of the harsh self-line.',
    corrigan: ['Agreement', 'Application'],
    neff: ['Self-kindness', 'Common humanity'],
    nect: ['Cognitive restructuring', 'Self-compassion skill'],
    usesLLM: true,
    color: '#f1a340'
  },
  {
    id: 'reframe_lab',
    title: 'Reframe Lab',
    short: 'Loosen the distortion',
    description: 'Identify the thinking trap and build a more balanced interpretation.',
    corrigan: ['Agreement', 'Application'],
    neff: ['Mindfulness', 'Self-kindness'],
    nect: ['Cognitive restructuring'],
    usesLLM: true,
    color: '#f46d43'
  },
  {
    id: 'common_humanity',
    title: 'Common Humanity Stories',
    short: 'From only me to human pattern',
    description: 'Offer a brief shared-struggle frame that reduces shame without minimizing.',
    corrigan: ['Harm'],
    neff: ['Common humanity'],
    nect: ['Narrative enhancement'],
    usesLLM: true,
    color: '#c77dff'
  },
  {
    id: 'values_compass',
    title: 'Values Compass',
    short: 'One tiny next step',
    description: 'Turn the new line into a small, value-aligned if-then plan.',
    corrigan: ['Harm'],
    neff: [],
    nect: ['Action planning'],
    usesLLM: true,
    color: '#4ecdc4'
  }
];

export const CORRIGAN_STAGES = ['Awareness', 'Agreement', 'Application', 'Harm'];
export const DAILY_SEQUENCE = MODULES.map((m) => m.id);

export function moduleById(id) {
  return MODULES.find((m) => m.id === id);
}
