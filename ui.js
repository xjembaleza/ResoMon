// ui.js - UI rendering, team management, and DOM helpers

let currentUserTeam = [];

// ── Team persistence ──────────────────────────────────────────────────────────

function loadTeamFromLocalStorage() {
  try {
    const saved = localStorage.getItem('pokemonTeam');
    currentUserTeam = saved ? JSON.parse(saved) : [];
  } catch (e) {
    currentUserTeam = [];
  }
  return currentUserTeam;
}

function saveTeamToLocalStorage() {
  localStorage.setItem('pokemonTeam', JSON.stringify(currentUserTeam));
  const countEl = document.getElementById('team-count');
  if (countEl) countEl.textContent = currentUserTeam.length;
}

// ── Team CRUD ─────────────────────────────────────────────────────────────────

function addToTeam(pokemon) {
  // Accept either a pokemon object OR just a name string (legacy support)
  if (typeof pokemon === 'string') {
    window.showError('Cannot add by name only — fetch the Pokémon first.');
    return false;
  }
  if (currentUserTeam.length >= 6) {
    window.showError('Team is full! Max 6 Pokémon.');
    return false;
  }
  const name = pokemon.name.toLowerCase();
  if (currentUserTeam.some(p => p.name.toLowerCase() === name)) {
    window.showError(`${pokemon.name} is already on your team!`);
    return false;
  }
  currentUserTeam.push({ ...pokemon });
  saveTeamToLocalStorage();
  updateTeamDisplay();
  return true;
}

function removeFromTeam(index) {
  if (index >= 0 && index < currentUserTeam.length) {
    currentUserTeam.splice(index, 1);
    saveTeamToLocalStorage();
    updateTeamDisplay();
  }
}

// ── Team display ──────────────────────────────────────────────────────────────

function updateTeamDisplay() {
  const teamGrid = document.getElementById('team-grid');
  if (!teamGrid) return;

  const countEl = document.getElementById('team-count');
  if (countEl) countEl.textContent = currentUserTeam.length;

  if (currentUserTeam.length === 0) {
    teamGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:30px;">✨ No Pokémon yet! Take the quiz and add some! ✨</p>';
    return;
  }

  teamGrid.innerHTML = '';
  currentUserTeam.forEach((p, idx) => {
    const card = document.createElement('div');
    card.className = 'pokemon-card';
    const typeName = p.type || (Array.isArray(p.types) ? p.types[0] : 'normal');
    const displayName = p.name.charAt(0).toUpperCase() + p.name.slice(1);
    card.innerHTML = `
      <img src="${p.sprite}" alt="${displayName}" loading="lazy"
           onerror="this.src='https://placehold.co/96x96/07224E/FFCB08?text=?'">
      <h3>${displayName}</h3>
      <div><span class="type-badge type-${typeName}">${typeName}</span></div>
      <div class="stats">⚔️${p.attack} &nbsp;⚡${p.speed} &nbsp;❤️${p.hp}</div>
      <button class="btn-danger remove-btn" data-remove="${idx}">REMOVE</button>
    `;
    teamGrid.appendChild(card);
  });

  teamGrid.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => removeFromTeam(parseInt(btn.dataset.remove)));
  });
}

// ── Recommendation cards ──────────────────────────────────────────────────────

function displaySuggestions(pokemonArray, containerId = 'rec-pokemon-grid') {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!pokemonArray || pokemonArray.length === 0) {
    container.innerHTML = '<p>No suggestions found.</p>';
    return;
  }

  container.innerHTML = '';
  pokemonArray.forEach(pokemon => {
    const card = document.createElement('div');
    card.className = 'pokemon-card';
    const typeName = pokemon.type || (Array.isArray(pokemon.types) ? pokemon.types[0] : 'normal');
    const displayName = pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
    card.innerHTML = `
      <img src="${pokemon.sprite}" alt="${displayName}" loading="lazy"
           onerror="this.src='https://placehold.co/96x96/07224E/FFCB08?text=?'">
      <h3>${displayName}</h3>
      <div><span class="type-badge type-${typeName}">${typeName}</span></div>
      <div class="stats">⚔️${pokemon.attack} &nbsp;⚡${pokemon.speed} &nbsp;❤️${pokemon.hp}</div>
      <button class="btn-success add-sug-btn" data-name="${pokemon.name}">➕ ADD TO TEAM</button>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll('.add-sug-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const name = btn.dataset.name;
      const poke = pokemonArray.find(p => p.name === name);
      if (poke) {
        const added = addToTeam(poke);
        if (added) {
          btn.textContent = '✅ ADDED!';
          btn.disabled = true;
        }
      }
    });
  });
}

// ── Battle result display ─────────────────────────────────────────────────────

function displayBattleResults(result, yourTeam, opponentTeam) {
  const container = document.getElementById('battle-result');
  const logDiv    = document.getElementById('battle-log');
  if (!container) return;

  container.classList.remove('hidden');

  const winnerClass = result.winner === 'YOUR TEAM' ? 'win' :
                      result.winner === 'TIE'        ? 'tie' : 'lose';

  container.innerHTML = `
    <div class="battle-result-card ${winnerClass}">
      <h2>🏆 ${result.winner} WINS! 🏆</h2>
      <div class="score-board">
        <span>Your Team: <strong>${result.scoreA}</strong></span>
        <span class="vs-text">⭐ VS ⭐</span>
        <span>Opponent: <strong>${result.scoreB}</strong></span>
      </div>
      <div class="flavor-text">${result.flavorText}</div>
    </div>
  `;

  if (logDiv) {
    logDiv.innerHTML = '<h3 style="padding:8px 0 12px;">📜 Battle Log</h3>';
    result.battleLog.forEach(entry => {
      const p = document.createElement('p');
      p.innerHTML = entry;
      logDiv.appendChild(p);
    });
  }
}

// ── Export to window ──────────────────────────────────────────────────────────
window.addToTeam               = addToTeam;
window.removeFromTeam          = removeFromTeam;
window.loadTeamFromLocalStorage = loadTeamFromLocalStorage;
window.saveTeamToLocalStorage  = saveTeamToLocalStorage;
window.updateTeamDisplay       = updateTeamDisplay;
window.displaySuggestions      = displaySuggestions;
window.displayBattleResults    = displayBattleResults;
window.getCurrentTeam          = () => currentUserTeam;
