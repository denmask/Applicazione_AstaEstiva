let CONFIG = null;

async function loadConfig() {
  try {
    const res = await fetch('config.json');
    CONFIG = await res.json();
  } catch (e) {
    CONFIG = {
      settings: { numTeams: 8, defaultCredits: 500, storageKeys: { teams: 'asta_teams', players: 'asta_players' } },
      colors: [
        { hex: '#FF6B1A', name: 'Arancio' },
        { hex: '#00B4D8', name: 'Azzurro' },
        { hex: '#06D6A0', name: 'Verde'   },
        { hex: '#FFD166', name: 'Giallo'  },
        { hex: '#EF476F', name: 'Rosa'    },
        { hex: '#A78BFA', name: 'Viola'   },
        { hex: '#F59E0B', name: 'Ambra'   },
        { hex: '#34D399', name: 'Smeraldo'}
      ],
      roles: [
        { code: 'P', label: 'Portiere'       },
        { code: 'D', label: 'Difensore'      },
        { code: 'C', label: 'Centrocampista' },
        { code: 'A', label: 'Attaccante'     }
      ]
    };
  }
                                                                                                                                                                                                                                                                                                                         
  window.COLORS          = CONFIG.colors.map(c => c.hex);
  window.COLOR_NAMES     = CONFIG.colors.map(c => c.name);
  window.ROLES           = CONFIG.roles.map(r => r.code);
  window.ROLE_NAMES      = Object.fromEntries(CONFIG.roles.map(r => [r.code, r.label]));
  window.DEFAULT_CREDITS = CONFIG.settings.defaultCredits;
  window.NUM_TEAMS       = CONFIG.settings.numTeams;
  window.STORAGE_TEAMS   = CONFIG.settings.storageKeys.teams;
  window.STORAGE_PLAYERS = CONFIG.settings.storageKeys.players;

  init();
}

function loadData(key, def) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : def;
  } catch {
    return def;
  }
}

function saveData(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

function getTeams()    { return loadData(STORAGE_TEAMS, null); }
function setTeams(t)   { saveData(STORAGE_TEAMS, t); }
function getPlayers()  { return loadData(STORAGE_PLAYERS, {}); }
function setPlayers(p) { saveData(STORAGE_PLAYERS, p); }

function defaultTeams() {
  return Array.from({ length: NUM_TEAMS }, (_, i) => ({
    id: i,
    manager: '',
    name: '',
    color: COLORS[i],
    credits: DEFAULT_CREDITS
  }));
}

function ensureTeams() {
  let t = getTeams();
  if (!t) { t = defaultTeams(); setTeams(t); }
  return t;
}

function generateStars() {
  const c = document.getElementById('stars-container');
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 2.5 + 0.5;
    const o1   = (Math.random() * 0.4 + 0.1).toFixed(2);
    const o2   = (Math.random() * 0.3 + 0.05).toFixed(2);
    const dur  = (Math.random() * 4 + 2).toFixed(1) + 's';
    s.style.cssText = [
      `width:${size}px`,
      `height:${size}px`,
      `top:${Math.random() * 80}%`,
      `left:${Math.random() * 100}%`,
      `--o1:${o1}`,
      `--o2:${o2}`,
      `--d:${dur}`,
      `animation-delay:${(Math.random() * 5).toFixed(1)}s`
    ].join(';');
    c.appendChild(s);
  }
}

function updateYear() {
  document.getElementById('current-year-badge').textContent = new Date().getFullYear();
}

let currentTab = 'setup';

function showTab(tab) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('view-' + tab).classList.add('active');
  document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
  currentTab = tab;

  if (tab === 'setup')    renderSetup();
  if (tab === 'auction')  renderAuction();
  if (tab === 'overview') renderOverview();
  if (tab === 'stats')    renderStats();
}
function renderSetup() {
  const teams = ensureTeams();
  const grid  = document.getElementById('teams-grid');
  grid.innerHTML = '';

  teams.forEach((team, i) => {
    const card = document.createElement('div');
    card.className = 'team-setup-card';
    card.style.borderLeft = `3px solid ${team.color}`;

    card.innerHTML = `
      <div class="team-num">${String(i + 1).padStart(2, '0')}</div>

      <label>Nome Fantallenatore</label>
      <input
        type="text"
        placeholder="Es. Marco Rossi"
        value="${escHtml(team.manager)}"
        oninput="updateTeamField(${i}, 'manager', this.value)"
      >

      <label>Nome Squadra</label>
      <input
        type="text"
        placeholder="Es. Aquile del Nord"
        value="${escHtml(team.name)}"
        oninput="updateTeamField(${i}, 'name', this.value)"
      >

      <div class="credits-row">
        <label>💰 Crediti</label>
        <input
          type="number"
          class="credits-input"
          min="100"
          max="9999"
          value="${team.credits}"
          oninput="updateTeamField(${i}, 'credits', parseInt(this.value) || ${DEFAULT_CREDITS})"
        >
      </div>

      <div style="margin-top:12px;">
        <label style="display:block; margin-bottom:8px;">🎨 Colore squadra</label>
        <div class="color-picker-group">
          ${COLORS.map(c => `
            <div
              class="color-swatch${team.color === c ? ' selected' : ''}"
              style="background:${c}; box-shadow:0 0 8px ${c}44;"
              onclick="updateTeamField(${i}, 'color', '${c}', this)"
            ></div>
          `).join('')}
        </div>
      </div>
    `;

    grid.appendChild(card);
  });
}

function updateTeamField(idx, field, value, el) {
  const teams = ensureTeams();
  teams[idx][field] = value;
  setTeams(teams);

  if (field === 'color' && el) {
    el.closest('.team-setup-card').style.borderLeft = `3px solid ${value}`;
    el.closest('.color-picker-group')
      .querySelectorAll('.color-swatch')
      .forEach(s => s.classList.remove('selected'));
    el.classList.add('selected');
  }
}

function saveSetup() {
  const teams = ensureTeams();
  setTeams(teams);
  showToast('✅ Configurazione salvata!');
}

let activeTeamIdx = 0;

function getTeamCreditsSpent(idx) {
  const players = getPlayers();
  return (players[idx] || []).reduce((s, p) => s + (p.credits || 0), 0);
}

function getTeamCreditsRemaining(idx) {
  const teams = ensureTeams();
  return (teams[idx].credits || DEFAULT_CREDITS) - getTeamCreditsSpent(idx);
}

function creditsColorClass(remaining, total) {
  const pct = remaining / total;
  if (pct > 0.4)  return 'ok';
  if (pct > 0.15) return 'warn';
  return 'danger';
}

function renderAuction() {
  const teams    = ensureTeams();
  const hasTeams = teams.some(t => t.manager || t.name);

  document.getElementById('auction-no-setup').style.display  = hasTeams ? 'none'  : 'block';
  document.getElementById('auction-content').style.display   = hasTeams ? 'block' : 'none';
  if (!hasTeams) return;

  updateGlobalCredits(teams);
  renderTeamsSidebar(teams);
  renderTeamAuction(activeTeamIdx, teams);
}

function updateGlobalCredits(teams) {
  const total = teams.reduce((s, t)    => s + (t.credits || DEFAULT_CREDITS), 0);
  const spent = teams.reduce((s, _, i) => s + getTeamCreditsSpent(i), 0);
  const rem   = total - spent;

  document.getElementById('total-credits-display').textContent     = total;
  document.getElementById('spent-credits-display').textContent     = spent;

  const remEl = document.getElementById('remaining-credits-display');
  remEl.textContent = rem;
  remEl.className   = 'cg-remaining ' + creditsColorClass(rem, total);

  const pct  = total > 0 ? Math.min(100, (spent / total) * 100) : 0;
  const fill = document.getElementById('credits-bar-fill');
  fill.style.width      = pct + '%';
  fill.style.background = pct > 85 ? 'var(--coral)' : pct > 60 ? 'var(--sand)' : 'var(--grass)';
}

function renderTeamsSidebar(teams) {
  const sidebar = document.getElementById('teams-sidebar');
  sidebar.innerHTML = '';

  teams.forEach((team, i) => {
    const spent   = getTeamCreditsSpent(i);
    const rem     = (team.credits || DEFAULT_CREDITS) - spent;
    const players = getPlayers();
    const count   = (players[i] || []).length;

    const pill = document.createElement('div');
    pill.className = 'team-pill' + (i === activeTeamIdx ? ' active-team' : '');
    pill.innerHTML = `
      <div class="team-pill-dot" style="background:${team.color}; box-shadow:0 0 8px ${team.color}88;"></div>
      <div style="flex:1; min-width:0;">
        <div class="team-pill-name">${escHtml(team.name || `Squadra ${i + 1}`)}</div>
        <div class="team-pill-info">${escHtml(team.manager || 'Manager')} · ${count} giocatori</div>
      </div>
      <div style="text-align:right;">
        <div class="team-pill-credits ${creditsColorClass(rem, team.credits || DEFAULT_CREDITS)}">${rem}</div>
        <div class="team-pill-credits-label">rimasti</div>
      </div>
    `;
    pill.addEventListener('click', () => { activeTeamIdx = i; renderAuction(); });
    sidebar.appendChild(pill);
  });
}

function renderTeamAuction(idx, teams) {
  const team       = teams[idx];
  const players    = getPlayers();
  const teamPlayers = players[idx] || [];
  const spent      = getTeamCreditsSpent(idx);
  const total      = team.credits || DEFAULT_CREDITS;
  const rem        = total - spent;
  const colorClass = creditsColorClass(rem, total);

  const main = document.getElementById('auction-main');
  main.innerHTML = `
    <div class="active-team-header">
      <div>
        <div class="at-name" style="color:${team.color}">${escHtml(team.name || `Squadra ${idx + 1}`)}</div>
        <div class="at-manager">👤 ${escHtml(team.manager || 'Manager')}</div>
      </div>
      <div class="at-credits-box">
        <div class="at-credits-label">Crediti rimasti</div>
        <div class="at-credits-val ${colorClass}">
          ${rem}
          <span style="font-size:18px; opacity:0.5">/ ${total}</span>
        </div>
      </div>
    </div>

    <div class="add-player-card">
      <div class="add-player-title">➕ Aggiungi Giocatore</div>
      <div class="form-row">
        <div class="form-group">
          <label>Nome Giocatore</label>
          <input type="text" id="inp-player-name" placeholder="Es. Lautaro Martinez">
        </div>
        <div class="form-group">
          <label>Ruolo</label>
          <select id="inp-player-role">
            ${ROLES.map(r => `<option value="${r}">${r} – ${ROLE_NAMES[r]}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Crediti spesi</label>
          <input type="number" id="inp-player-credits" placeholder="Es. 45" min="1" max="${rem}">
        </div>
        <div class="form-group" style="justify-content:flex-end;">
          <label>&nbsp;</label>
          <button class="btn btn-wave" onclick="addPlayer(${idx})">💫 Aggiungi</button>
        </div>
      </div>
    </div>

    <div class="players-header">
      <div class="players-header-title">Rosa Acquistata</div>
      <span class="player-count-badge">${teamPlayers.length} giocatori</span>
    </div>
    ${teamPlayers.length === 0
      ? '<div class="empty-placeholder">🏖️ Nessun giocatore ancora acquistato per questa squadra.</div>'
      : `<div class="players-list">${teamPlayers.map((p, pi) => renderPlayerCard(p, idx, pi)).join('')}</div>`
    }
  `;
  const nameInput    = document.getElementById('inp-player-name');
  const creditsInput = document.getElementById('inp-player-credits');
  nameInput.addEventListener('keydown',    e => { if (e.key === 'Enter') addPlayer(idx); });
  creditsInput.addEventListener('keydown', e => { if (e.key === 'Enter') addPlayer(idx); });
}

function renderPlayerCard(player, teamIdx, playerIdx) {
  return `
    <div class="player-card">
      <span class="player-role role-${player.role}">${player.role}</span>
      <span class="player-name">${escHtml(player.name)}</span>
      <span class="player-credits">
        ${player.credits}
        <span class="player-credits-label">cr</span>
      </span>
      <button class="btn btn-danger btn-xs" onclick="removePlayer(${teamIdx}, ${playerIdx})">✕</button>
    </div>
  `;
}

function addPlayer(teamIdx) {
  const nameEl    = document.getElementById('inp-player-name');
  const roleEl    = document.getElementById('inp-player-role');
  const creditsEl = document.getElementById('inp-player-credits');

  const name    = nameEl.value.trim();
  const role    = roleEl.value;
  const credits = parseInt(creditsEl.value);

  if (!name)               { showToast('⚠️ Inserisci il nome del giocatore!', true); return; }
  if (!credits || credits < 1) { showToast('⚠️ Inserisci i crediti spesi!', true); return; }

  const teams = ensureTeams();
  const team  = teams[teamIdx];
  const rem   = getTeamCreditsRemaining(teamIdx);

  if (credits > rem) {
    showToast(`⚠️ Crediti insufficienti! Rimasti: ${rem}`, true);
    return;
  }

  const players = getPlayers();
  if (!players[teamIdx]) players[teamIdx] = [];
  players[teamIdx].push({ name, role, credits });
  setPlayers(players);

  showToast(`✅ ${name} aggiunto a ${escHtml(team.name || `Squadra ${teamIdx + 1}`)}! (-${credits} cr)`);
  nameEl.value    = '';
  creditsEl.value = '';
  renderAuction();
}

function removePlayer(teamIdx, playerIdx) {
  const players = getPlayers();
  if (!players[teamIdx]) return;
  const p = players[teamIdx][playerIdx];
  players[teamIdx].splice(playerIdx, 1);
  setPlayers(players);
  showToast(`🗑️ ${p.name} rimosso.`);
  renderAuction();
}

function renderOverview() {
  const teams   = ensureTeams();
  const players = getPlayers();
  const grid    = document.getElementById('overview-grid');
  grid.innerHTML = '';

  const hasAny = teams.some(t => t.manager || t.name);
  if (!hasAny) {
    grid.innerHTML = '<div class="no-teams"><span class="emoji">📋</span>Configura prima le squadre!</div>';
    return;
  }

  teams.forEach((team, i) => {
    const tPlayers = players[i] || [];
    const spent    = getTeamCreditsSpent(i);
    const total    = team.credits || DEFAULT_CREDITS;
    const rem      = total - spent;
    const pct      = total > 0 ? Math.min(100, (spent / total) * 100) : 0;
    const sorted   = [...tPlayers].sort((a, b) => b.credits - a.credits);

    const card = document.createElement('div');
    card.className = 'ov-team-card';
    card.style.animationDelay = (i * 0.05) + 's';
    card.innerHTML = `
      <div class="ov-card-header">
        <div class="ov-color-stripe" style="background:${team.color}; box-shadow:0 0 10px ${team.color}66;"></div>
        <div>
          <div class="ov-team-name">${escHtml(team.name || `Squadra ${i + 1}`)}</div>
          <div class="ov-manager">👤 ${escHtml(team.manager || 'Manager')}</div>
        </div>
        <div class="ov-credits-summary">
          <div class="ov-spent" style="color:${team.color}">${spent}</div>
          <div class="ov-total">/ ${total} cr (${rem} rimasti)</div>
        </div>
      </div>
      <div class="ov-progress">
        <div class="ov-progress-fill" style="width:${pct}%; background:${team.color};"></div>
      </div>
      <div class="ov-players">
        ${sorted.length === 0
          ? '<div class="ov-empty">🏖️ Nessun giocatore</div>'
          : sorted.map(p => `
            <div class="ov-player-row">
              <span class="ov-player-role player-role role-${p.role}" style="font-size:10px; padding:2px 6px;">${p.role}</span>
              <span class="ov-player-name">${escHtml(p.name)}</span>
              <span class="ov-player-credits">
                ${p.credits}
                <span style="font-size:11px; color:var(--text-muted); font-family:'Outfit',sans-serif;"> cr</span>
              </span>
            </div>
          `).join('')
        }
      </div>
    `;
    grid.appendChild(card);
  });
}
function renderStats() {
  const teams   = ensureTeams();
  const players = getPlayers();

  let allPlayers = [];
  teams.forEach((t, i) => {
    (players[i] || []).forEach(p => allPlayers.push({
      ...p,
      teamName:  t.name  || `Squadra ${i + 1}`,
      teamColor: t.color
    }));
  });

  const totalBudget = teams.reduce((s, t) => s + (t.credits || DEFAULT_CREDITS), 0);
  const totalSpent  = allPlayers.reduce((s, p) => s + p.credits, 0);
  const numPlayers  = allPlayers.length;
  const avgCost     = numPlayers > 0 ? Math.round(totalSpent / numPlayers) : 0;

  const roleCounts = { P: 0, D: 0, C: 0, A: 0 };
  allPlayers.forEach(p => { roleCounts[p.role] = (roleCounts[p.role] || 0) + 1; });

  const statCards = [
    { label: 'Giocatori Totali',  value: numPlayers,                  sub: 'acquistati finora',   color: 'var(--wave)'  },
    { label: 'Crediti Spesi',     value: totalSpent,                  sub: `su ${totalBudget} totali`, color: 'var(--coral)' },
    { label: 'Costo Medio',       value: avgCost + ' cr',             sub: 'per giocatore',        color: 'var(--sand)'  },
    { label: 'Budget Rimasto',    value: totalBudget - totalSpent,    sub: 'crediti liberi',       color: 'var(--grass)' },
    { label: 'Portieri',          value: roleCounts.P,                sub: 'acquistati',           color: '#FF6B1A'      },
    { label: 'Difensori',         value: roleCounts.D,                sub: 'acquistati',           color: 'var(--grass)' },
    { label: 'Centrocampisti',    value: roleCounts.C,                sub: 'acquistati',           color: 'var(--wave)'  },
    { label: 'Attaccanti',        value: roleCounts.A,                sub: 'acquistati',           color: 'var(--coral)' }
  ];

  document.getElementById('stats-grid').innerHTML = statCards.map((s, si) => `
    <div class="stat-card" style="animation-delay:${si * 0.04}s; border-top:2px solid ${s.color};">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value" style="color:${s.color}">${s.value}</div>
      <div class="stat-sub">${s.sub}</div>
    </div>
  `).join('');

  const sorted  = [...allPlayers].sort((a, b) => b.credits - a.credits).slice(0, 15);
  const topList = document.getElementById('top-players-list');

  if (sorted.length === 0) {
    topList.innerHTML = '<div class="empty-placeholder">🏖️ Nessun giocatore ancora acquistato.</div>';
    return;
  }

  topList.innerHTML = sorted.map((p, i) => {
    const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
    return `
      <div class="top-player-row" style="animation-delay:${i * 0.04}s;">
        <div class="tp-rank ${rankClass}">${i + 1}</div>
        <div class="tp-info">
          <div class="tp-name">
            ${escHtml(p.name)}
            <span class="player-role role-${p.role} tp-role">${p.role}</span>
          </div>
          <div class="tp-team" style="color:${p.teamColor}">● ${escHtml(p.teamName)}</div>
        </div>
        <div class="tp-credits">
          ${p.credits}
          <span class="tp-credits-label">cr</span>
        </div>
      </div>
    `;
  }).join('');
}
function confirmResetAuction() {
  showModal(
    '🗑️ Reset Asta',
    'Stai per eliminare TUTTI i giocatori acquistati da tutte le squadre. La configurazione (nomi, colori, crediti) verrà mantenuta. Sei sicuro?',
    () => {
      setPlayers({});
      closeModal();
      showToast('✅ Asta resettata!');
      if (currentTab !== 'setup') showTab(currentTab);
    }
  );
}

function confirmResetAll() {
  showModal(
    '💣 Reset Completo',
    'Stai per eliminare TUTTI i dati: configurazione squadre, giocatori acquistati e tutto il resto. Questa azione è irreversibile. Sei sicuro?',
    () => {
      localStorage.removeItem(STORAGE_TEAMS);
      localStorage.removeItem(STORAGE_PLAYERS);
      closeModal();
      showToast('✅ Tutto resettato!');
      showTab('setup');
    }
  );
}
function showModal(title, text, onConfirm) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-text').textContent  = text;
  document.getElementById('modal-confirm-btn').onclick = onConfirm;
  document.getElementById('modal-overlay').style.display = 'flex';
}

function closeModal(e) {
  if (e && e.target !== document.getElementById('modal-overlay')) return;
  document.getElementById('modal-overlay').style.display = 'none';
}

let toastTimeout;

function showToast(msg, isError = false) {
  const existing = document.getElementById('toast-el');
  if (existing) existing.remove();

  const t = document.createElement('div');
  t.id        = 'toast-el';
  t.className = 'toast' + (isError ? ' error' : '');
  t.textContent = msg;
  document.body.appendChild(t);

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    t.style.animation = 'toast-out 0.3s ease forwards';
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function init() {
  generateStars();
  updateYear();
  ensureTeams();
  renderSetup();
}

loadConfig();