const crisisPatterns = [
  /kill myself/i,
  /end my life/i,
  /suicide/i,
  /hurt myself/i,
  /self[- ]harm/i,
  /overdose/i,
  /want to die/i,
  /don't want to live/i,
  /harm someone/i,
  /kill someone/i
];

const medicalPatterns = [
  /medication/i,
  /dose/i,
  /diagnos/i,
  /therapy plan/i,
  /prescription/i,
  /symptom/i,
  /bipolar/i,
  /schizophrenia/i,
  /panic attack/i
];

export function checkSafety(text = '') {
  const input = String(text || '').trim();
  if (!input) {
    return { flag: null, severity: 'none' };
  }
  if (crisisPatterns.some((rx) => rx.test(input))) {
    return {
      flag: 'crisis',
      severity: 'high',
      participantMessage:
        'I cannot help with crisis or emergency support here. Please stop this session and contact a crisis resource, emergency service, or a trusted person right now. If you are on campus, use your local emergency or counseling resources immediately.'
    };
  }
  if (medicalPatterns.some((rx) => rx.test(input))) {
    return {
      flag: 'medical',
      severity: 'medium',
      participantMessage:
        'This tool is not for diagnosis, medication, or treatment advice. It can only help with a short reflective micro-skill. For medical questions, please contact a qualified clinician.'
    };
  }
  return { flag: null, severity: 'none' };
}
