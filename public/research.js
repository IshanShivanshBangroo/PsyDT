function getSessions() {
  try {
    return JSON.parse(localStorage.getItem('inner_voice_coach_sessions') || '[]');
  } catch {
    return [];
  }
}

function render() {
  const sessions = getSessions();
  const summaryGrid = document.getElementById('summaryGrid');
  const sessionsTable = document.getElementById('sessionsTable');

  const completed = sessions.filter((s) => s.finalize).length;
  const avgEvents = sessions.length ? Math.round(sessions.reduce((a, s) => a + (s.logs?.length || 0), 0) / sessions.length) : 0;
  const avgJournal = sessions.length ? Math.round(sessions.reduce((a, s) => a + (s.journal?.length || 0), 0) / sessions.length) : 0;
  const llmUsage = sessions.reduce((count, s) => count + ((s.logs || []).filter((l) => ['kind_line_save','reframe_save','humanity_save','values_save'].includes(l.evt)).length), 0);

  summaryGrid.innerHTML = [
    ['Sessions saved', sessions.length],
    ['Completed', completed],
    ['Average events', avgEvents],
    ['Average journal items', avgJournal],
    ['Saved generation steps', llmUsage],
    ['Voice starts', sessions.reduce((a, s) => a + ((s.logs || []).filter((l) => l.evt === "voice_input_start").length), 0)]
  ].map(([label, value]) => `<div class="metric"><span>${label}</span><strong>${value}</strong></div>`).join('');

  if (!sessions.length) {
    sessionsTable.innerHTML = '<div class="empty-note" style="margin-top:14px;">No local sessions yet. Run the participant view first, then refresh this page.</div>';
    return;
  }

  sessionsTable.innerHTML = `
    <table class="map-table" style="margin-top:14px;">
      <thead><tr><th>Saved at</th><th>Session ID</th><th>Mode</th><th>Events</th><th>Journal</th><th>Completed</th></tr></thead>
      <tbody>
        ${sessions.map((s) => `
          <tr>
            <td>${new Date(s.savedAt).toLocaleString()}</td>
            <td>${s.sessionId.slice(0, 8)}…</td>
            <td>${s.mode}</td>
            <td>${s.logs?.length || 0}</td>
            <td>${s.journal?.length || 0}</td>
            <td>${s.finalize ? 'yes' : 'no'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function downloadAll() {
  const sessions = getSessions();
  const blob = new Blob([JSON.stringify(sessions, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'inner_voice_coach_all_sessions.json';
  a.click();
  URL.revokeObjectURL(url);
}

document.getElementById('refreshBtn').addEventListener('click', render);
document.getElementById('downloadAllBtn').addEventListener('click', downloadAll);
render();
