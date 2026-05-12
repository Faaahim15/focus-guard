// FocusGuard Popup Script

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

let sites = [];

// ─── Storage ───────────────────────────────────────────────
async function loadSites() {
  const data = await chrome.storage.local.get('sites');
  sites = data.sites || [];
}

async function saveSites() {
  await chrome.storage.local.set({ sites });
}

// ─── Helpers ───────────────────────────────────────────────
function cleanDomain(raw) {
  return raw.trim().toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '');
}

function isSiteActiveNow(site) {
  if (!site.enabled) return false;
  if (!site.schedules || site.schedules.length === 0) return true;
  const now = new Date();
  const dayStr = DAYS[now.getDay()];
  const mins = now.getHours() * 60 + now.getMinutes();
  return site.schedules.some(s => {
    if (!s.days.includes(dayStr)) return false;
    const [sh, sm] = s.startTime.split(':').map(Number);
    const [eh, em] = s.endTime.split(':').map(Number);
    return mins >= (sh * 60 + sm) && mins < (eh * 60 + em);
  });
}

function formatSchedule(s) {
  return `${s.startTime} – ${s.endTime}`;
}

// ─── Render ────────────────────────────────────────────────
function renderSites() {
  const list = document.getElementById('sites-list');
  const empty = document.getElementById('empty-state');

  // Clear previous items (keep empty state)
  list.querySelectorAll('.site-item').forEach(el => el.remove());

  if (sites.length === 0) {
    empty.style.display = '';
    updateStatus();
    return;
  }
  empty.style.display = 'none';

  sites.forEach((site, idx) => {
    const item = document.createElement('div');
    item.className = 'site-item';
    item.dataset.idx = idx;

    const activeNow = isSiteActiveNow(site);
    const metaText = !site.enabled
      ? 'disabled'
      : site.schedules && site.schedules.length > 0
        ? (activeNow ? '● blocking now' : '○ scheduled')
        : '● always blocking';

    item.innerHTML = `
      <div class="site-main">
        <label class="site-toggle">
          <input type="checkbox" class="site-enabled" ${site.enabled ? 'checked' : ''} data-idx="${idx}">
          <div class="toggle-track"></div>
          <div class="toggle-thumb"></div>
        </label>
        <div class="site-info">
          <div class="site-domain">${site.domain}</div>
          <div class="site-meta ${activeNow && site.enabled ? 'active-now' : ''}">${metaText}</div>
        </div>
        <div class="site-actions">
          <button class="icon-btn add-schedule-btn" data-idx="${idx}" title="Add schedule">🕐</button>
          <button class="icon-btn del del-btn" data-idx="${idx}" title="Remove">✕</button>
        </div>
      </div>
      <div class="schedules-section" id="schedules-${idx}"></div>
      <div class="add-schedule-form" id="add-form-${idx}">
        <div class="form-row">
          <div class="days-picker">
            ${DAYS.map(d => `
              <label class="day-check-label">
                <input type="checkbox" class="day-cb" value="${d}"> ${d.slice(0,2)}
              </label>`).join('')}
          </div>
        </div>
        <div class="form-row">
          <div class="time-inputs">
            <input type="time" class="start-time" value="09:00">
            <span class="time-sep">→</span>
            <input type="time" class="end-time" value="17:00">
          </div>
        </div>
        <div class="form-row">
          <button class="save-schedule-btn" data-idx="${idx}">Save</button>
          <button class="cancel-schedule-btn" data-idx="${idx}">Cancel</button>
        </div>
      </div>
    `;
    list.appendChild(item);
    renderSchedules(site, idx);
  });

  // Attach listeners
  list.querySelectorAll('.site-enabled').forEach(cb => {
    cb.addEventListener('change', async (e) => {
      const i = +e.target.dataset.idx;
      sites[i].enabled = e.target.checked;
      await saveSites();
      renderSites();
    });
  });

  list.querySelectorAll('.del-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const i = +e.target.dataset.idx;
      sites.splice(i, 1);
      await saveSites();
      renderSites();
      renderTimeline();
    });
  });

  list.querySelectorAll('.add-schedule-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = +e.target.dataset.idx;
      const form = document.getElementById(`add-form-${i}`);
      form.classList.toggle('open');
    });
  });

  list.querySelectorAll('.save-schedule-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const i = +e.target.dataset.idx;
      const form = document.getElementById(`add-form-${i}`);
      const days = [...form.querySelectorAll('.day-cb:checked')].map(c => c.value);
      const startTime = form.querySelector('.start-time').value;
      const endTime = form.querySelector('.end-time').value;

      if (days.length === 0) { alert('Pick at least one day.'); return; }
      if (!startTime || !endTime || startTime >= endTime) { alert('Check your time range.'); return; }

      if (!sites[i].schedules) sites[i].schedules = [];
      sites[i].schedules.push({ days, startTime, endTime });
      await saveSites();
      form.classList.remove('open');
      renderSites();
      renderTimeline();
    });
  });

  list.querySelectorAll('.cancel-schedule-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = +e.target.dataset.idx;
      document.getElementById(`add-form-${i}`).classList.remove('open');
    });
  });

  updateStatus();
}

function renderSchedules(site, idx) {
  const container = document.getElementById(`schedules-${idx}`);
  if (!site.schedules || site.schedules.length === 0) return;

  site.schedules.forEach((s, si) => {
    const row = document.createElement('div');
    row.className = 'schedule-row';
    row.innerHTML = `
      <div class="day-pills">
        ${DAYS.map(d => `<span class="day-pill ${s.days.includes(d) ? 'on' : ''}">${d.slice(0,2)}</span>`).join('')}
      </div>
      <span class="schedule-time">${formatSchedule(s)}</span>
      <button class="remove-schedule" data-idx="${idx}" data-si="${si}">✕</button>
    `;
    container.appendChild(row);
  });

  container.querySelectorAll('.remove-schedule').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const i = +e.target.dataset.idx;
      const si = +e.target.dataset.si;
      sites[i].schedules.splice(si, 1);
      await saveSites();
      renderSites();
      renderTimeline();
    });
  });
}

function renderTimeline() {
  const tl = document.getElementById('timeline');
  tl.innerHTML = '';

  DAYS.forEach(day => {
    const row = document.createElement('div');
    row.className = 'timeline-row';

    const blocks = [];
    sites.forEach(site => {
      if (!site.enabled || !site.schedules) return;
      site.schedules.forEach(s => {
        if (!s.days.includes(day)) return;
        const [sh, sm] = s.startTime.split(':').map(Number);
        const [eh, em] = s.endTime.split(':').map(Number);
        blocks.push({ start: (sh * 60 + sm) / (24 * 60), end: (eh * 60 + em) / (24 * 60) });
      });
    });

    const barContent = blocks.map(b =>
      `<div class="tl-block" style="left:${(b.start * 100).toFixed(1)}%;width:${((b.end - b.start) * 100).toFixed(1)}%"></div>`
    ).join('');

    row.innerHTML = `
      <div class="tl-day">${day}</div>
      <div class="tl-bar-wrap">${barContent}</div>
    `;
    tl.appendChild(row);
  });
}

function updateStatus() {
  const dot = document.getElementById('status-dot');
  const text = document.getElementById('status-text');
  const count = document.getElementById('status-count');

  const activeNow = sites.filter(isSiteActiveNow).length;
  const total = sites.length;

  if (activeNow > 0) {
    dot.classList.add('on');
    text.textContent = `Blocking ${activeNow} site${activeNow > 1 ? 's' : ''} now`;
  } else {
    dot.classList.remove('on');
    text.textContent = total > 0 ? 'No active blocks' : 'No sites added';
  }
  count.textContent = total > 0 ? `${total} site${total > 1 ? 's' : ''} total` : '';
}

// ─── Tab Switching ──────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`panel-${btn.dataset.tab}`).classList.add('active');
    if (btn.dataset.tab === 'schedule') renderTimeline();
  });
});

// ─── Add Site ───────────────────────────────────────────────
document.getElementById('add-btn').addEventListener('click', addSite);
document.getElementById('domain-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addSite();
});

async function addSite() {
  const input = document.getElementById('domain-input');
  const raw = input.value.trim();
  if (!raw) return;

  const domain = cleanDomain(raw);
  if (!domain || domain.length < 3) {
    input.style.borderColor = 'var(--danger)';
    setTimeout(() => input.style.borderColor = '', 1000);
    return;
  }

  if (sites.some(s => s.domain === domain)) {
    input.style.borderColor = 'var(--accent)';
    setTimeout(() => input.style.borderColor = '', 1000);
    input.value = '';
    return;
  }

  sites.push({ domain, enabled: true, schedules: [] });
  await saveSites();
  input.value = '';
  renderSites();
}

// ─── Init ───────────────────────────────────────────────────
(async () => {
  await loadSites();
  renderSites();
})();
