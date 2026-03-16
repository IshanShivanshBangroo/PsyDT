const hardcodedConfig = {
  title: 'Inner Voice Coach Pilot',
  subtitle: 'A bounded voice-first micro-skill coach for interrupting internalized stigma',
  modules: [
    { id:'psychoeducation', title:'Psychoeducation Bite', short:'Name the stigma loop', description:'A 30–60 second micro-lesson that makes the self-stigma chain visible.', corrigan:['Awareness'], neff:[], nect:['Psychoeducation'], usesLLM:false, color:'#6ea8fe' },
    { id:'mindful_noticing', title:'Mindful Noticing Mini', short:'Pause and label', description:'Notice the trigger, harsh line, and emotion before arguing with the thought.', corrigan:['Awareness'], neff:['Mindfulness'], nect:['Self-compassion skill'], usesLLM:false, color:'#7ec8a5' },
    { id:'kind_line', title:'Kind Line Studio', short:'Keep truth, drop cruelty', description:'Generate kind-and-accurate rewrites of the harsh self-line.', corrigan:['Agreement','Application'], neff:['Self-kindness','Common humanity'], nect:['Cognitive restructuring','Self-compassion skill'], usesLLM:true, color:'#f1a340' },
    { id:'reframe_lab', title:'Reframe Lab', short:'Loosen the distortion', description:'Identify the thinking trap and build a more balanced interpretation.', corrigan:['Agreement','Application'], neff:['Mindfulness','Self-kindness'], nect:['Cognitive restructuring'], usesLLM:true, color:'#f46d43' },
    { id:'common_humanity', title:'Common Humanity Stories', short:'From only me to human pattern', description:'Offer a brief shared-struggle frame that reduces shame without minimizing.', corrigan:['Harm'], neff:['Common humanity'], nect:['Narrative enhancement'], usesLLM:true, color:'#c77dff' },
    { id:'values_compass', title:'Values Compass', short:'One tiny next step', description:'Turn the new line into a small, value-aligned if-then plan.', corrigan:['Harm'], neff:[], nect:['Action planning'], usesLLM:true, color:'#4ecdc4' }
  ],
  corriganStages: ['Awareness','Agreement','Application','Harm'],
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
  }
};

const els = {
  backendPill: document.getElementById('backendPill'),
  speakToggle: document.getElementById('speakToggle'),
  shortToggle: document.getElementById('shortToggle'),
  startGuidedBtn: document.getElementById('startGuidedBtn'),
  openLabsBtn: document.getElementById('openLabsBtn'),
  newSessionBtn: document.getElementById('newSessionBtn'),
  corriganChain: document.getElementById('corriganChain'),
  moduleList: document.getElementById('moduleList'),
  stageTitle: document.getElementById('stageTitle'),
  stageSubtitle: document.getElementById('stageSubtitle'),
  whyBtn: document.getElementById('whyBtn'),
  nextBtn: document.getElementById('nextBtn'),
  coachBubble: document.getElementById('coachBubble'),
  quickInput: document.getElementById('quickInput'),
  micBtn: document.getElementById('micBtn'),
  sendBtn: document.getElementById('sendBtn'),
  contentArea: document.getElementById('contentArea'),
  journalEntries: document.getElementById('journalEntries'),
  metricMode: document.getElementById('metricMode'),
  metricStage: document.getElementById('metricStage'),
  metricElapsed: document.getElementById('metricElapsed'),
  metricEvents: document.getElementById('metricEvents'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  languageSelect: document.getElementById('languageSelect'),
  toneSelect: document.getElementById('toneSelect'),
  contextNoteInput: document.getElementById('contextNoteInput'),
  savePrefsBtn: document.getElementById('savePrefsBtn')
};

const state = {
  config: hardcodedConfig,
  backend: { ok: false, llm: false },
  mode: 'home',
  currentModuleId: null,
  sequence: hardcodedConfig.modules.map((m) => m.id),
  sequenceIndex: -1,
  startAt: performance.now(),
  sessionId: crypto.randomUUID(),
  logs: [],
  journal: [],
  data: {
    psychoQuiz: null,
    psychoCorrect: null,
    trigger: '',
    harshLine: '',
    emotion: '',
    kindLineOptions: [],
    chosenKindLine: '',
    distortions: [],
    balancedLine: '',
    evidenceFor: '',
    evidenceAgainst: '',
    humanityStory: '',
    humanityTakeaway: '',
    valueArea: '',
    ifThenPlan: '',
    backupPlan: '',
    preferences: { languagePref: 'auto', tonePref: 'balanced', contextNote: '' },
    ratings: { ease: null, comfort: null, reuse: null }
  }
};

const stageExplanations = {
  psychoeducation: 'This bite makes the self-stigma chain visible before the thought feels like truth. It targets awareness in Corrigan’s model.',
  mindful_noticing: 'This stage practices Neff’s mindfulness component: notice the thought and emotion without fusing with it.',
  kind_line: 'This stage practices self-kindness and common humanity. It targets agreement and self-application with a kinder, believable line.',
  reframe_lab: 'This stage adds cognitive restructuring. It loosens distortions without pretending the situation is easy.',
  common_humanity: 'This stage uses narrative enhancement and common humanity to reduce shame-driven isolation.',
  values_compass: 'This stage targets withdrawal by converting the new line into one tiny, values-aligned action.'
};

function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function speechLangForPref(pref = 'auto') {
  switch (pref) {
    case 'hindi': return 'hi-IN';
    case 'hinglish': return 'hi-IN';
    case 'spanish': return 'es-ES';
    case 'arabic': return 'ar-SA';
    case 'english': return 'en-US';
    default: return 'en-US';
  }
}

function renderPreferenceOptions() {
  const pref = state.data.preferences;
  const languages = state.config.preferences?.languages || [];
  const tones = state.config.preferences?.tones || [];
  els.languageSelect.innerHTML = languages.map((x) => `<option value="${x.value}">${x.label}</option>`).join('');
  els.toneSelect.innerHTML = tones.map((x) => `<option value="${x.value}">${x.label}</option>`).join('');
  els.languageSelect.value = pref.languagePref || 'auto';
  els.toneSelect.value = pref.tonePref || 'balanced';
  els.contextNoteInput.value = pref.contextNote || '';
}

function savePreferences() {
  state.data.preferences.languagePref = els.languageSelect.value;
  state.data.preferences.tonePref = els.toneSelect.value;
  state.data.preferences.contextNote = els.contextNoteInput.value.trim();
  if (rec) rec.lang = speechLangForPref(state.data.preferences.languagePref);
  logEvent('preferences_save', { ...state.data.preferences });
  saveSessionSnapshot();
  toast('Reply preferences saved.');
}

function payloadWithPreferences(payload = {}) {
  return {
    ...payload,
    languagePref: state.data.preferences.languagePref,
    tonePref: state.data.preferences.tonePref,
    contextNote: state.data.preferences.contextNote
  };
}

function activeInputEl() {
  const el = document.activeElement;
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return el;
  const candidates = els.contentArea.querySelectorAll('input, textarea');
  return candidates[0] || els.quickInput;
}

function toast(text) {
  const div = document.createElement('div');
  div.className = 'toast';
  div.textContent = text;
  document.body.appendChild(div);
  requestAnimationFrame(() => div.classList.add('show'));
  setTimeout(() => {
    div.classList.remove('show');
    setTimeout(() => div.remove(), 300);
  }, 1800);
}

function logEvent(evt, payload = {}) {
  state.logs.push({
    t: new Date().toISOString(),
    elapsedMs: Math.round(performance.now() - state.startAt),
    sessionId: state.sessionId,
    mode: state.mode,
    moduleId: state.currentModuleId,
    evt,
    payload
  });
  renderMetrics();
}

function saveSessionSnapshot(finalize = false) {
  const snapshot = {
    savedAt: new Date().toISOString(),
    sessionId: state.sessionId,
    finalize,
    mode: state.mode,
    currentModuleId: state.currentModuleId,
    sequenceIndex: state.sequenceIndex,
    data: state.data,
    journal: state.journal,
    logs: state.logs
  };
  localStorage.setItem('inner_voice_coach_latest', JSON.stringify(snapshot));
  const all = JSON.parse(localStorage.getItem('inner_voice_coach_sessions') || '[]');
  const idx = all.findIndex((x) => x.sessionId === snapshot.sessionId);
  if (idx >= 0) all[idx] = snapshot; else all.push(snapshot);
  localStorage.setItem('inner_voice_coach_sessions', JSON.stringify(all.slice(-20)));
}

function speak(text) {
  if (!els.speakToggle.checked || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.02;
  utterance.pitch = 1;
  utterance.lang = speechLangForPref(state.data.preferences.languagePref);
  window.speechSynthesis.speak(utterance);
}

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
if (SpeechRec) {
  rec = new SpeechRec();
  rec.lang = speechLangForPref(state.data.preferences.languagePref);
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (ev) => {
    const t = ev.results?.[0]?.[0]?.transcript || '';
    const target = activeInputEl();
    if (target) target.value = t;
    logEvent('voice_input_result', { len: t.length });
    toast('Dictation captured.');
  };
  rec.onerror = () => toast('Microphone unavailable. Type instead.');
}

function setCoach(text) {
  els.coachBubble.textContent = text;
  if (els.shortToggle.checked && text.length > 180) {
    speak(text.slice(0, 180));
  } else {
    speak(text);
  }
}

function resetState() {
  state.mode = 'home';
  state.currentModuleId = null;
  state.sequenceIndex = -1;
  state.startAt = performance.now();
  state.sessionId = crypto.randomUUID();
  state.logs = [];
  state.journal = [];
  state.data = {
    psychoQuiz: null,
    psychoCorrect: null,
    trigger: '',
    harshLine: '',
    emotion: '',
    kindLineOptions: [],
    chosenKindLine: '',
    distortions: [],
    balancedLine: '',
    evidenceFor: '',
    evidenceAgainst: '',
    humanityStory: '',
    humanityTakeaway: '',
    valueArea: '',
    ifThenPlan: '',
    backupPlan: '',
    preferences: { ...state.data.preferences },
    ratings: { ease: null, comfort: null, reuse: null }
  };
  els.quickInput.value = '';
  renderAll();
  renderPreferenceOptions();
  setCoach('New session ready. Choose the guided daily path or open one skill lab.');
}

function currentModule() {
  return state.config.modules.find((m) => m.id === state.currentModuleId) || null;
}

function renderChain() {
  els.corriganChain.innerHTML = state.config.corriganStages.map((stage) => {
    const active = currentModule()?.corrigan?.includes(stage);
    return `<span class="chain-chip ${active ? 'on' : ''}">${stage}</span>`;
  }).join('');
}

function renderModuleList() {
  els.moduleList.innerHTML = state.config.modules.map((m, idx) => {
    const active = m.id === state.currentModuleId;
    const done = state.journal.some((j) => j.moduleId === m.id);
    return `
      <button class="module-item ${active ? 'active' : ''}" data-module-id="${m.id}">
        <span class="module-dot" style="background:${m.color}"></span>
        <span class="module-copy">
          <strong>${idx + 1}. ${m.title}</strong>
          <small>${m.short}</small>
        </span>
        <span class="module-badge">${done ? 'done' : m.usesLLM ? 'LLM' : 'static'}</span>
      </button>
    `;
  }).join('');

  els.moduleList.querySelectorAll('[data-module-id]').forEach((btn) => {
    btn.addEventListener('click', () => openLab(btn.dataset.moduleId));
  });
}

function renderJournal() {
  if (!state.journal.length) {
    els.journalEntries.innerHTML = '<div class="empty-note">Saved lines will appear here.</div>';
    return;
  }
  els.journalEntries.innerHTML = state.journal.map((j) => `
    <article class="journal-card">
      <div class="journal-head">
        <strong>${j.title}</strong>
        <span>${j.moduleId.replace('_', ' ')}</span>
      </div>
      <p>${j.text}</p>
    </article>
  `).join('');
}

function renderMetrics() {
  els.metricMode.textContent = state.mode;
  els.metricStage.textContent = state.currentModuleId || '—';
  els.metricElapsed.textContent = fmtTime(performance.now() - state.startAt);
  els.metricEvents.textContent = String(state.logs.length);
}
setInterval(renderMetrics, 500);

function updateTitle(title, subtitle) {
  els.stageTitle.textContent = title;
  els.stageSubtitle.textContent = subtitle;
}

function showNextButton(show, label = 'Next') {
  els.nextBtn.classList.toggle('hidden', !show);
  els.nextBtn.textContent = label;
}

function addJournal(moduleId, title, text) {
  const cleaned = String(text || '').trim();
  if (!cleaned) return;
  const idx = state.journal.findIndex((j) => j.moduleId === moduleId);
  const entry = { moduleId, title, text: cleaned };
  if (idx >= 0) state.journal[idx] = entry; else state.journal.push(entry);
  renderJournal();
  saveSessionSnapshot();
}

function renderHome() {
  updateTitle('Hub', 'Choose the guided daily path or jump into a single skill lab.');
  renderChain();
  showNextButton(false);
  setCoach('This coach uses a short sequence of evidence-informed micro-skills. The guided path walks through all six in a brief daily session.');
  els.contentArea.innerHTML = `
    <section class="overview-grid">
      <article class="overview-card">
        <h3>Guided daily path</h3>
        <p>A 5–7 minute coach-led sequence: psychoeducation, noticing, kind line, reframe, common humanity, values step.</p>
        <button class="primary block" id="homeStartGuided">Start guided daily path</button>
      </article>
      <article class="overview-card">
        <h3>Open skill labs</h3>
        <p>Jump into one lab at a time. Useful for demos, think-aloud testing, and early pilot refinement.</p>
        <button class="secondary block" id="homeOpenLabs">Browse skill labs</button>
      </article>
    </section>
    <section class="map-card">
      <h3>Theory map</h3>
      <table class="map-table">
        <thead><tr><th>Module</th><th>Corrigan</th><th>Neff</th><th>NECT</th></tr></thead>
        <tbody>
          ${state.config.modules.map((m) => `
            <tr>
              <td>${m.title}</td>
              <td>${m.corrigan.join(', ') || '—'}</td>
              <td>${m.neff.join(', ') || '—'}</td>
              <td>${m.nect.join(', ') || '—'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </section>
  `;
  document.getElementById('homeStartGuided').addEventListener('click', startGuided);
  document.getElementById('homeOpenLabs').addEventListener('click', () => openLab(state.config.modules[0].id));
}

function startGuided() {
  if (state.mode === 'home') {
    state.startAt = performance.now();
    state.logs = [];
    state.journal = [];
    state.sessionId = crypto.randomUUID();
  }
  state.mode = 'guided';
  state.sequenceIndex = 0;
  state.currentModuleId = state.sequence[0];
  logEvent('guided_start');
  renderModule();
}

function openLab(moduleId) {
  if (state.mode === 'home') {
    state.startAt = performance.now();
    state.logs = [];
    state.journal = [];
    state.sessionId = crypto.randomUUID();
  }
  state.mode = 'lab';
  state.currentModuleId = moduleId;
  state.sequenceIndex = state.sequence.indexOf(moduleId);
  logEvent('lab_open', { moduleId });
  renderModule();
}

function advance() {
  if (state.mode === 'guided') {
    if (state.currentModuleId === 'values_compass') {
      renderWrap();
      return;
    }
    state.sequenceIndex += 1;
    state.currentModuleId = state.sequence[state.sequenceIndex];
    renderModule();
    return;
  }
  toast('Choose another lab from the left, or start the guided path.');
}

function renderWrap() {
  updateTitle('Wrap and save', 'Rate the session and save one takeaway for the journal.');
  renderChain();
  showNextButton(false);
  setCoach('Nice work. End by rating the session and saving one line you want to remember later.');
  els.contentArea.innerHTML = `
    <section class="wrap-card">
      <div class="rating-row">
        <label>Ease of use</label>
        <div class="scale" data-rating="ease">${[1,2,3,4,5].map(n => `<button class="scale-btn" data-kind="ease" data-value="${n}">${n}</button>`).join('')}</div>
      </div>
      <div class="rating-row">
        <label>Comfort with voice</label>
        <div class="scale" data-rating="comfort">${[1,2,3,4,5].map(n => `<button class="scale-btn" data-kind="comfort" data-value="${n}">${n}</button>`).join('')}</div>
      </div>
      <div class="rating-row">
        <label>Would use again</label>
        <div class="scale" data-rating="reuse">${[1,2,3,4,5].map(n => `<button class="scale-btn" data-kind="reuse" data-value="${n}">${n}</button>`).join('')}</div>
      </div>
      <label class="field-label" for="takeawayInput">One takeaway line</label>
      <textarea id="takeawayInput" rows="3" class="big-text">${state.data.ifThenPlan || state.data.chosenKindLine || ''}</textarea>
      <div class="button-stack compact inline">
        <button id="finishBtn" class="primary">Finish session</button>
        <button id="returnHubBtn" class="secondary">Return to hub</button>
      </div>
    </section>
  `;
  els.contentArea.querySelectorAll('.scale-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.data.ratings[btn.dataset.kind] = Number(btn.dataset.value);
      els.contentArea.querySelectorAll(`.scale-btn[data-kind="${btn.dataset.kind}"]`).forEach((b) => b.classList.toggle('active', b === btn));
      logEvent('rating', { kind: btn.dataset.kind, value: Number(btn.dataset.value) });
      saveSessionSnapshot();
    });
  });
  document.getElementById('finishBtn').addEventListener('click', () => {
    const takeaway = document.getElementById('takeawayInput').value.trim();
    addJournal('wrap', 'Saved takeaway', takeaway);
    logEvent('session_finish', { ratings: state.data.ratings, takeawayLen: takeaway.length });
    saveSessionSnapshot(true);
    setCoach('Session saved. You can export the log or open the research console.');
    toast('Session finished and saved.');
  });
  document.getElementById('returnHubBtn').addEventListener('click', () => {
    state.mode = 'home';
    state.currentModuleId = null;
    renderAll();
  });
}

function renderModule() {
  const module = currentModule();
  if (!module) {
    renderHome();
    return;
  }
  updateTitle(module.title, module.description);
  renderChain();
  renderModuleList();
  showNextButton(state.mode === 'guided', module.id === 'values_compass' ? 'Wrap' : 'Next');
  logEvent('module_render', { moduleId: module.id });

  if (module.id === 'psychoeducation') renderPsychoeducation();
  if (module.id === 'mindful_noticing') renderMindful();
  if (module.id === 'kind_line') renderKindLine();
  if (module.id === 'reframe_lab') renderReframeLab();
  if (module.id === 'common_humanity') renderCommonHumanity();
  if (module.id === 'values_compass') renderValuesCompass();
}

function renderPsychoeducation() {
  setCoach('First, let’s make the stigma loop visible. If you can name the step, it stops feeling like raw truth.');
  els.contentArea.innerHTML = `
    <section class="stage-card">
      <div class="lesson-box">Internalized stigma often unfolds as: <strong>awareness → agreement → applying it to myself → harm or withdrawal</strong>. The goal is not to deny difficulty. The goal is to interrupt the chain earlier.</div>
      <div class="quiz-box">
        <p><strong>Quick check:</strong> Which step comes before applying stereotypes to yourself?</p>
        <div class="choice-grid">
          <button class="choice-btn" data-correct="false">Harm</button>
          <button class="choice-btn" data-correct="true">Agreement</button>
          <button class="choice-btn" data-correct="false">Values</button>
          <button class="choice-btn" data-correct="false">Withdrawal</button>
        </div>
        <div id="quizFeedback" class="feedback"></div>
      </div>
    </section>
  `;
  els.contentArea.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const correct = btn.dataset.correct === 'true';
      state.data.psychoQuiz = btn.textContent.trim();
      state.data.psychoCorrect = correct;
      document.getElementById('quizFeedback').textContent = correct ? 'Correct. Agreement comes before self-application.' : 'Close. The key middle step is agreement.';
      logEvent('psycho_quiz', { answer: state.data.psychoQuiz, correct });
      saveSessionSnapshot();
      toast('Psychoeducation step logged.');
    });
  });
}

function renderMindful() {
  setCoach('Now notice the moment before you argue with it. Name the trigger, the harsh line, and the emotion.');
  els.contentArea.innerHTML = `
    <section class="stage-card">
      <label class="field-label" for="triggerInput">What happened just before the thought showed up?</label>
      <textarea id="triggerInput" rows="2" class="big-text" placeholder="One short sentence is enough.">${state.data.trigger || ''}</textarea>
      <label class="field-label" for="harshLineInput">What is the harsh line in your head?</label>
      <textarea id="harshLineInput" rows="2" class="big-text" placeholder="Write it as it sounds.">${state.data.harshLine || ''}</textarea>
      <p class="field-label">What emotion is strongest right now?</p>
      <div class="choice-grid compact" id="emotionChoices">
        ${['shame','fear','sadness','anger','numb'].map((e) => `<button class="choice-btn ${state.data.emotion===e?'active':''}" data-emotion="${e}">${e}</button>`).join('')}
      </div>
      <div class="button-stack compact inline">
        <button id="saveMindfulBtn" class="primary">Save this step</button>
      </div>
    </section>
  `;
  document.getElementById('emotionChoices').querySelectorAll('[data-emotion]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.data.emotion = btn.dataset.emotion;
      renderMindful();
    });
  });
  document.getElementById('saveMindfulBtn').addEventListener('click', () => {
    state.data.trigger = document.getElementById('triggerInput').value.trim();
    state.data.harshLine = document.getElementById('harshLineInput').value.trim();
    if (!state.data.harshLine) {
      toast('Add the harsh line first.');
      return;
    }
    logEvent('mindful_save', {
      triggerLen: state.data.trigger.length,
      harshLen: state.data.harshLine.length,
      emotion: state.data.emotion || null
    });
    addJournal('mindful_noticing', 'Noticed harsh line', state.data.harshLine);
    saveSessionSnapshot();
    setCoach(`Good. You noticed ${state.data.emotion || 'the emotion'} without treating it like a verdict.`);
    toast('Mindful noticing saved.');
  });
}

async function generateForModule(moduleId, payload) {
  const res = await fetch('/api/coach', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ moduleId, ...payloadWithPreferences(payload) })
  });
  return res.json();
}

function renderKindLine() {
  if (!state.data.harshLine) {
    setCoach('Before Kind Line Studio, capture the harsh line in Mindful Noticing Mini.');
  } else {
    setCoach('Now practice self-kindness without lying to yourself. We want lines that are kind and still believable.');
  }
  els.contentArea.innerHTML = `
    <section class="stage-card">
      <div class="summary-box"><strong>Working line:</strong> ${state.data.harshLine || 'Add a harsh line first.'}</div>
      <div class="pill-row" id="kindFlags">
        <button class="chip-btn" data-flag="kindness">Add self-kindness</button>
        <button class="chip-btn" data-flag="humanity">Add common humanity</button>
        <button class="chip-btn" data-flag="specific">Keep it specific</button>
        <button class="chip-btn" data-flag="believable">Keep it believable</button>
      </div>
      <div class="button-stack compact inline">
        <button id="generateKindBtn" class="primary">Generate kind-and-true options</button>
      </div>
      <div id="kindResults"></div>
    </section>
  `;
  document.getElementById('generateKindBtn').addEventListener('click', async () => {
    if (!state.data.harshLine) { toast('Add the harsh line first.'); return; }
    const out = document.getElementById('kindResults');
    out.innerHTML = '<div class="loading">Generating options…</div>';
    logEvent('kind_line_generate');
    const result = await generateForModule('kind_line', {
      harshLine: state.data.harshLine,
      trigger: state.data.trigger,
      emotion: state.data.emotion
    });
    if (result.safety?.flag) {
      out.innerHTML = `<div class="feedback warn">${result.coachText}</div>`;
      setCoach(result.coachText);
      return;
    }
    state.data.kindLineOptions = result.options || [];
    out.innerHTML = `
      <p class="feedback">${result.coachText || 'Choose the line that feels kind and still true.'}</p>
      <div class="option-stack">
        ${(result.options || []).map((opt, i) => `
          <button class="option-card" data-option-index="${i}">${opt}</button>
        `).join('')}
      </div>
      <label class="field-label" for="kindEdit">Chosen line (editable)</label>
      <textarea id="kindEdit" rows="3" class="big-text">${state.data.chosenKindLine || ''}</textarea>
      <button id="saveKindBtn" class="primary">Save chosen line</button>
    `;
    out.querySelectorAll('[data-option-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('kindEdit').value = result.options[Number(btn.dataset.optionIndex)] || '';
      });
    });
    document.getElementById('saveKindBtn').addEventListener('click', () => {
      state.data.chosenKindLine = document.getElementById('kindEdit').value.trim();
      if (!state.data.chosenKindLine) { toast('Pick or edit one line first.'); return; }
      addJournal('kind_line', 'Kind line', state.data.chosenKindLine);
      logEvent('kind_line_save', { len: state.data.chosenKindLine.length, mode: result.mode || 'unknown' });
      saveSessionSnapshot();
      setCoach('Saved. The next step is to examine the thinking trap without throwing away the situation.');
      toast('Kind line saved.');
    });
  });
}

function renderReframeLab() {
  const sourceLine = state.data.chosenKindLine || state.data.harshLine;
  if (!sourceLine) setCoach('Before Reframe Lab, add the harsh line or save a kind line first.');
  else setCoach('Now we loosen the distortion and keep what is still true.');
  els.contentArea.innerHTML = `
    <section class="stage-card">
      <div class="summary-box"><strong>Line to reframe:</strong> ${sourceLine || 'Add content in earlier steps first.'}</div>
      <button id="generateReframeBtn" class="primary">Generate balanced reframe</button>
      <div id="reframeResults"></div>
    </section>
  `;
  document.getElementById('generateReframeBtn').addEventListener('click', async () => {
    if (!sourceLine) { toast('No line available yet.'); return; }
    const out = document.getElementById('reframeResults');
    out.innerHTML = '<div class="loading">Generating reframe…</div>';
    logEvent('reframe_generate');
    const result = await generateForModule('reframe_lab', {
      harshLine: state.data.harshLine || sourceLine,
      chosenRewrite: state.data.chosenKindLine,
      trigger: state.data.trigger,
      emotion: state.data.emotion
    });
    if (result.safety?.flag) {
      out.innerHTML = `<div class="feedback warn">${result.coachText}</div>`;
      setCoach(result.coachText);
      return;
    }
    state.data.distortions = result.distortions || [];
    state.data.evidenceFor = result.evidenceFor || '';
    state.data.evidenceAgainst = result.evidenceAgainst || '';
    out.innerHTML = `
      <p class="feedback">${result.coachText}</p>
      <div class="tag-row">${(result.distortions || []).map((d) => `<span class="tag">${d}</span>`).join('')}</div>
      <div class="split-note">
        <div><strong>Evidence for</strong><p>${result.evidenceFor || ''}</p></div>
        <div><strong>Evidence against</strong><p>${result.evidenceAgainst || ''}</p></div>
      </div>
      <label class="field-label" for="balancedLine">Balanced line</label>
      <textarea id="balancedLine" rows="3" class="big-text">${result.balancedLine || ''}</textarea>
      <button id="saveReframeBtn" class="primary">Save balanced line</button>
    `;
    document.getElementById('saveReframeBtn').addEventListener('click', () => {
      state.data.balancedLine = document.getElementById('balancedLine').value.trim();
      if (!state.data.balancedLine) { toast('Save a balanced line first.'); return; }
      addJournal('reframe_lab', 'Balanced line', state.data.balancedLine);
      logEvent('reframe_save', { distortions: state.data.distortions, len: state.data.balancedLine.length, mode: result.mode || 'unknown' });
      saveSessionSnapshot();
      setCoach('Saved. Next, reduce the feeling that this struggle is only yours.');
      toast('Balanced line saved.');
    });
  });
}

function renderCommonHumanity() {
  setCoach('This step is not about minimizing the problem. It is about reducing the shame that comes from “only me” thinking.');
  els.contentArea.innerHTML = `
    <section class="stage-card">
      <div class="summary-box"><strong>Current line:</strong> ${state.data.balancedLine || state.data.chosenKindLine || state.data.harshLine || 'Add earlier steps first.'}</div>
      <button id="generateHumanityBtn" class="primary">Generate common-humanity reflection</button>
      <div id="humanityResults"></div>
    </section>
  `;
  document.getElementById('generateHumanityBtn').addEventListener('click', async () => {
    const out = document.getElementById('humanityResults');
    out.innerHTML = '<div class="loading">Generating reflection…</div>';
    logEvent('humanity_generate');
    const result = await generateForModule('common_humanity', {
      harshLine: state.data.harshLine,
      chosenRewrite: state.data.balancedLine || state.data.chosenKindLine,
      emotion: state.data.emotion
    });
    if (result.safety?.flag) {
      out.innerHTML = `<div class="feedback warn">${result.coachText}</div>`;
      setCoach(result.coachText);
      return;
    }
    out.innerHTML = `
      <p class="feedback">${result.coachText}</p>
      <div class="story-box">${result.story || ''}</div>
      <label class="field-label" for="humanityTakeaway">Takeaway line</label>
      <textarea id="humanityTakeaway" rows="2" class="big-text">${result.takeaway || ''}</textarea>
      <p class="muted small-copy">${result.reflectionPrompt || ''}</p>
      <button id="saveHumanityBtn" class="primary">Save takeaway</button>
    `;
    document.getElementById('saveHumanityBtn').addEventListener('click', () => {
      state.data.humanityStory = result.story || '';
      state.data.humanityTakeaway = document.getElementById('humanityTakeaway').value.trim();
      if (!state.data.humanityTakeaway) { toast('Save a takeaway first.'); return; }
      addJournal('common_humanity', 'Common humanity', state.data.humanityTakeaway);
      logEvent('humanity_save', { len: state.data.humanityTakeaway.length, mode: result.mode || 'unknown' });
      saveSessionSnapshot();
      setCoach('Saved. Last step: turn the new line into one small action.');
      toast('Common humanity takeaway saved.');
    });
  });
}

function renderValuesCompass() {
  setCoach('Pick a next step small enough to do on a hard day. We are targeting withdrawal, not perfection.');
  els.contentArea.innerHTML = `
    <section class="stage-card">
      <p class="field-label">What area matters most in the next 24 hours?</p>
      <div class="choice-grid compact" id="valueChoices">
        ${['connection','health','work','care'].map((v) => `<button class="choice-btn ${state.data.valueArea===v?'active':''}" data-value-area="${v}">${v}</button>`).join('')}
      </div>
      <button id="generateValuesBtn" class="primary">Generate if-then plan</button>
      <div id="valuesResults"></div>
    </section>
  `;
  document.getElementById('valueChoices').querySelectorAll('[data-value-area]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.data.valueArea = btn.dataset.valueArea;
      renderValuesCompass();
    });
  });
  document.getElementById('generateValuesBtn').addEventListener('click', async () => {
    if (!state.data.valueArea) { toast('Choose a value area first.'); return; }
    const out = document.getElementById('valuesResults');
    out.innerHTML = '<div class="loading">Generating plan…</div>';
    logEvent('values_generate', { valueArea: state.data.valueArea });
    const result = await generateForModule('values_compass', {
      harshLine: state.data.harshLine,
      chosenRewrite: state.data.balancedLine || state.data.chosenKindLine,
      valueArea: state.data.valueArea
    });
    if (result.safety?.flag) {
      out.innerHTML = `<div class="feedback warn">${result.coachText}</div>`;
      setCoach(result.coachText);
      return;
    }
    out.innerHTML = `
      <p class="feedback">${result.coachText}</p>
      <label class="field-label" for="planInput">If-then plan</label>
      <textarea id="planInput" rows="2" class="big-text">${result.ifThenPlan || ''}</textarea>
      <label class="field-label" for="backupInput">Backup plan</label>
      <textarea id="backupInput" rows="2" class="big-text">${result.backupPlan || ''}</textarea>
      <div class="story-box">${result.whyItFits || ''}</div>
      <button id="saveValuesBtn" class="primary">Save action plan</button>
    `;
    document.getElementById('saveValuesBtn').addEventListener('click', () => {
      state.data.ifThenPlan = document.getElementById('planInput').value.trim();
      state.data.backupPlan = document.getElementById('backupInput').value.trim();
      if (!state.data.ifThenPlan) { toast('Save an if-then plan first.'); return; }
      addJournal('values_compass', 'If-then plan', state.data.ifThenPlan);
      logEvent('values_save', { valueArea: state.data.valueArea, mode: result.mode || 'unknown' });
      saveSessionSnapshot();
      setCoach('Saved. You now have a line, a reframe, a shared-human reminder, and one next step.');
      toast('Action plan saved.');
    });
  });
}

function renderAll() {
  renderPreferenceOptions();
  renderModuleList();
  renderJournal();
  renderMetrics();
  if (state.mode === 'home') renderHome(); else renderModule();
}

function exportJson() {
  saveSessionSnapshot();
  const payload = {
    exportedAt: new Date().toISOString(),
    sessionId: state.sessionId,
    mode: state.mode,
    configTitle: state.config.title,
    data: state.data,
    journal: state.journal,
    logs: state.logs
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `inner_voice_coach_${state.sessionId}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast('JSON exported.');
}

function exportCsv() {
  saveSessionSnapshot();
  const rows = [['timestamp','elapsed_ms','mode','module','event','payload_json']];
  state.logs.forEach((log) => {
    rows.push([log.t, log.elapsedMs, log.mode, log.moduleId || '', log.evt, JSON.stringify(log.payload || {})]);
  });
  const csv = rows.map((r) => r.map((cell) => `"${String(cell).replaceAll('"','""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `inner_voice_coach_${state.sessionId}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast('CSV exported.');
}

async function loadConfig() {
  try {
    const [cfgRes, healthRes] = await Promise.all([fetch('/api/config'), fetch('/api/health')]);
    if (cfgRes.ok) state.config = await cfgRes.json();
    const health = healthRes.ok ? await healthRes.json() : { ok: false, provider: 'fallback' };
    state.backend = { ok: true, llm: health.provider !== 'fallback', provider: health.provider };
    els.backendPill.textContent = health.provider === 'workers-ai' ? 'Dynamic backend • Workers AI' : health.provider === 'openai' ? 'Dynamic backend • OpenAI' : 'Dynamic backend • fallback mode';
  } catch {
    state.config = hardcodedConfig;
    state.backend = { ok: false, llm: false };
    els.backendPill.textContent = 'Offline fallback mode';
  }
  state.sequence = state.config.modules.map((m) => m.id);
}

function handleQuickInput() {
  const value = els.quickInput.value.trim();
  if (!value) { toast('Type something first.'); return; }
  const active = document.querySelector('#contentArea textarea, #contentArea input');
  if (active) active.value = value;
  els.quickInput.value = '';
  toast('Copied into the active step.');
}

function setupEvents() {
  els.startGuidedBtn.addEventListener('click', startGuided);
  els.openLabsBtn.addEventListener('click', () => openLab(state.config.modules[0].id));
  els.newSessionBtn.addEventListener('click', resetState);
  els.nextBtn.addEventListener('click', advance);
  els.whyBtn.addEventListener('click', () => {
    const module = currentModule();
    if (!module) {
      toast('Choose a module first.');
      return;
    }
    setCoach(stageExplanations[module.id] || module.description);
  });
  els.sendBtn.addEventListener('click', handleQuickInput);
  els.quickInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleQuickInput();
    }
  });
  els.savePrefsBtn.addEventListener('click', savePreferences);
  els.languageSelect.addEventListener('change', savePreferences);
  els.toneSelect.addEventListener('change', savePreferences);
  els.contextNoteInput.addEventListener('blur', savePreferences);
  els.micBtn.addEventListener('click', () => {
    if (!rec) { toast('Speech input is not supported here.'); return; }
    try {
      rec.lang = speechLangForPref(state.data.preferences.languagePref);
      rec.start();
      logEvent('voice_input_start', { lang: rec.lang });
      toast('Listening…');
    } catch {
      toast('Microphone busy. Try again.');
    }
  });
  els.exportJsonBtn.addEventListener('click', exportJson);
  els.exportCsvBtn.addEventListener('click', exportCsv);
}

(async function init() {
  await loadConfig();
  setupEvents();
  resetState();
})();
