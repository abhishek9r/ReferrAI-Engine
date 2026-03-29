/* ── ReferrAI Popup – Improved Flow ────────────────────────────── */

let extractedData = {};

/* ── DOM refs ──────────────────────────────────────────────────── */
const $import   = document.getElementById('phase-import');
const $preview  = document.getElementById('phase-preview');
const $sending  = document.getElementById('phase-sending');
const $result   = document.getElementById('phase-result');
const $settings = document.getElementById('phase-settings');

const importBtn     = document.getElementById('importBtn');
const manualBtn     = document.getElementById('manualBtn');
const settingsBtn   = document.getElementById('settingsBtn');
const reExtractBtn  = document.getElementById('reExtractBtn');
const btnApply      = document.getElementById('btnApply');
const btnSave       = document.getElementById('btnSave');
const resetBtn      = document.getElementById('resetBtn');
const saveSettingsBtn  = document.getElementById('saveSettingsBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const cancelPreviewBtn = document.getElementById('cancelPreviewBtn');

const statusEl      = document.getElementById('status');
const previewBadge  = document.getElementById('preview-badge');

/* ── Phase helpers ─────────────────────────────────────────────── */
function showPhase(phase) {
  [$import, $preview, $sending, $result, $settings].forEach(el => el.classList.add('hidden'));
  phase.classList.remove('hidden');
}

/* ── Initial Phase ─────────────────────────────────────────────── */
importBtn.addEventListener('click', async () => {
  statusEl.textContent = 'EXTRACTING DATA...';
  importBtn.disabled = true;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
    await new Promise(r => setTimeout(r, 200));

    const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractJob' });
    if (response && response.success) {
      extractedData = response.data;
      previewBadge.textContent = 'EXTRACTED';
      renderPreview(extractedData);
      showPhase($preview);
    } else {
      statusEl.textContent = `ERR: ${response?.error || 'Extraction failed'}`;
      importBtn.disabled = false;
    }
  } catch (err) {
    statusEl.textContent = `ERR: ${err.message}`;
    importBtn.disabled = false;
  }
});

manualBtn.addEventListener('click', () => {
  extractedData = {
    role: '', company: '', location: '', external_job_id: '',
    experience_required: '', skills: [], url: ''
  };
  previewBadge.textContent = 'MANUAL ENTRY';
  renderPreview(extractedData);
  showPhase($preview);
});

settingsBtn.addEventListener('click', () => {
  chrome.storage.sync.get(['BASE_URL', 'AUTH_TOKEN'], (res) => {
    document.getElementById('set-base-url').value = res.BASE_URL || 'http://localhost:8000';
    document.getElementById('set-token').value = res.AUTH_TOKEN || '';
    showPhase($settings);
  });
});

/* ── Settings ──────────────────────────────────────────────────── */
saveSettingsBtn.addEventListener('click', () => {
  const url = document.getElementById('set-base-url').value.trim();
  const token = document.getElementById('set-token').value.trim();
  chrome.storage.sync.set({ BASE_URL: url, AUTH_TOKEN: token }, () => {
    showPhase($import);
    statusEl.textContent = 'SETTINGS SAVED';
  });
});

closeSettingsBtn.addEventListener('click', () => showPhase($import));
cancelPreviewBtn.addEventListener('click', () => {
  showPhase($import);
  importBtn.disabled = false;
});

/* ── Preview / Edit ────────────────────────────────────────────── */
function renderPreview(data) {
  document.getElementById('pv-role').value       = data.role || '';
  document.getElementById('pv-company').value    = data.company || '';
  document.getElementById('pv-location').value   = data.location || '';
  document.getElementById('pv-job-id').value     = data.external_job_id || '';
  document.getElementById('pv-experience').value = data.experience_required || '';
  document.getElementById('pv-date').value       = new Date().toISOString().split('T')[0];
  document.getElementById('pv-skills-input').value = (data.skills || []).join(', ');
}

reExtractBtn.addEventListener('click', () => {
  showPhase($import);
  importBtn.disabled = false;
  importBtn.click();
});

/* ── Send to Backend ───────────────────────────────────────────── */
btnApply.addEventListener('click', () => sendToBackend('applied'));
btnSave.addEventListener('click', () => sendToBackend('saved'));

async function sendToBackend(appStatus) {
  const { BASE_URL, AUTH_TOKEN } = await getSettings();
  
  if (!AUTH_TOKEN) {
    alert("API_TOKEN_MISSING: Please go to Settings (⚙) and paste your token first.");
    showPhase($settings);
    return;
  }

  // Read current values from inputs
  const payload = {
    role: document.getElementById('pv-role').value.trim(),
    company: document.getElementById('pv-company').value.trim(),
    location: document.getElementById('pv-location').value.trim(),
    external_job_id: document.getElementById('pv-job-id').value.trim(),
    experience_required: document.getElementById('pv-experience').value.trim(),
    date_applied: document.getElementById('pv-date').value,
    skills: document.getElementById('pv-skills-input').value.split(',').map(s => s.trim()).filter(s => s),
    url: extractedData.url || '',
    source: 'chrome',
    status: appStatus
  };

  showPhase($sending);

  try {
    const { BASE_URL, AUTH_TOKEN } = await getSettings();
    const headers = { 'Content-Type': 'application/json' };
    if (AUTH_TOKEN) headers['Authorization'] = `Bearer ${AUTH_TOKEN}`;

    const response = await fetch(`${BASE_URL}/api/import-job/`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(payload)
    });

    const $icon = document.getElementById('result-icon');
    const $text = document.getElementById('result-text');
    const $card = document.getElementById('result-card');

    if (response.ok) {
      $card.className = 'result-card success';
      $icon.textContent = '✓';
      $text.textContent = appStatus === 'applied' ? `APPLIED: ${payload.role}` : `SAVED: ${payload.role}`;
    } else {
      const err = await response.json();
      $card.className = 'result-card error';
      $icon.textContent = '✗';
      $text.textContent = `ERR: ${err.detail || JSON.stringify(err)}`;
    }
  } catch (err) {
    const $card = document.getElementById('result-card');
    document.getElementById('result-icon').textContent = '✗';
    document.getElementById('result-text').textContent = `NETWORK ERROR: ${err.message}`;
    $card.className = 'result-card error';
  }
  showPhase($result);
}

resetBtn.addEventListener('click', () => {
  importBtn.disabled = false;
  statusEl.textContent = 'READY';
  showPhase($import);
});

function getSettings() {
  return new Promise(resolve => {
    chrome.storage.sync.get(['BASE_URL', 'AUTH_TOKEN'], resolve);
  });
}