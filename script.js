// script.js - Quiz engine, page initialization, Pokédex, and Battle logic

// ── Quiz Questions ────────────────────────────────────────────────────────────
// 10 questions. Each answer maps to a Pokémon TYPE.
// All 18 types are represented across the answer pool so every
// type has a genuine chance of winning — no type is favoured by default.

const QUIZ_QUESTIONS = [
  {
    text: "What's your idea of a perfect day off?",
    options: [
      { txt: "Hiking through a lush forest",         type: "grass"    },
      { txt: "Swimming at the beach or a lake",      type: "water"    },
      { txt: "Crushing a workout or sparring session", type: "fighting" },
      { txt: "Chilling at home reading or gaming",   type: "psychic"  },
      { txt: "Exploring creepy abandoned buildings", type: "ghost"    }
    ]
  },
  {
    text: "Which energy best describes you?",
    options: [
      { txt: "Calm and cool — like still deep water",  type: "ice"      },
      { txt: "Warm and passionate — full of fire",     type: "fire"     },
      { txt: "Crackling and unpredictable",            type: "electric" },
      { txt: "Grounded and steady as stone",           type: "rock"     },
      { txt: "Playful and charming",                   type: "fairy"    }
    ]
  },
  {
    text: "When you face a challenge, you…",
    options: [
      { txt: "Analyse every option carefully",         type: "psychic"  },
      { txt: "Charge at it head-on",                   type: "fighting" },
      { txt: "Use a clever trick or loophole",         type: "dark"     },
      { txt: "Let the situation unfold and adapt",     type: "water"    },
      { txt: "Ask friends for help and support",       type: "fairy"    }
    ]
  },
  {
    text: "Pick the environment you'd thrive in:",
    options: [
      { txt: "Deep underground caves or tunnels",      type: "ground"   },
      { txt: "High up on a mountain or soaring sky",  type: "flying"   },
      { txt: "A dense, misty jungle",                  type: "bug"      },
      { txt: "A magical enchanted forest",             type: "grass"    },
      { txt: "A shadowy, silent haunted mansion",      type: "ghost"    }
    ]
  },
  {
    text: "Which power would you most want to have?",
    options: [
      { txt: "Telepathy — read anyone's mind",         type: "psychic"  },
      { txt: "Super strength that shatters boulders",  type: "rock"     },
      { txt: "Complete control over electricity",      type: "electric" },
      { txt: "The ability to become invisible",        type: "dark"     },
      { txt: "Healing magic for yourself and others",  type: "fairy"    }
    ]
  },
  {
    text: "How do your friends describe you?",
    options: [
      { txt: "Fierce and energetic",                   type: "fire"     },
      { txt: "Quiet and mysterious",                   type: "ghost"    },
      { txt: "Logical and thoughtful",                 type: "psychic"  },
      { txt: "Stubborn but dependable",                type: "steel"    },
      { txt: "Toxic-funny — your humour stings",       type: "poison"   }
    ]
  },
  {
    text: "What's your biggest motivation?",
    options: [
      { txt: "Becoming the strongest",                 type: "fighting" },
      { txt: "Uncovering hidden knowledge",            type: "psychic"  },
      { txt: "Protecting the people you love",         type: "fairy"    },
      { txt: "Freedom — going wherever the wind blows", type: "flying"  },
      { txt: "Outlasting everyone with sheer endurance", type: "dragon" }
    ]
  },
  {
    text: "Choose a weapon that fits your style:",
    options: [
      { txt: "A katana — swift and precise",           type: "steel"    },
      { txt: "A flamethrower — overwhelming heat",     type: "fire"     },
      { txt: "Poison darts — subtle and deadly",       type: "poison"   },
      { txt: "An electric whip",                       type: "electric" },
      { txt: "Your bare fists — nothing more needed",  type: "fighting" }
    ]
  },
  {
    text: "Which fear hits closest to home?",
    options: [
      { txt: "Being forgotten or becoming irrelevant", type: "ghost"    },
      { txt: "Losing everything you've built",         type: "rock"     },
      { txt: "Being trapped with no way out",          type: "flying"   },
      { txt: "People discovering your secrets",        type: "dark"     },
      { txt: "Letting your loved ones down",           type: "normal"   }
    ]
  },
  {
    text: "Last question — pick a vibe that just fits:",
    options: [
      { txt: "Ancient, wise, and unstoppable",         type: "dragon"   },
      { txt: "Small but ferociously strong",           type: "bug"      },
      { txt: "Raw, untamed, straight from the earth",  type: "ground"   },
      { txt: "Icy, detached, impossibly cool",         type: "ice"      },
      { txt: "Solid, reliable, built to last forever", type: "steel"    }
    ]
  }
];

// ── Quiz state ────────────────────────────────────────────────────────────────
let quizScores   = {};
let currentQIdx  = 0;
let quizDone     = false;
let resultType   = null;

// ── Quiz engine ───────────────────────────────────────────────────────────────

function renderQuiz() {
  const container  = document.getElementById('quiz-container');
  const resultDiv  = document.getElementById('quiz-result');
  const recSection = document.getElementById('recommendations-section');
  if (!container) return;

  // Show results after all questions are answered
  if (quizDone && resultType) {
    container.classList.add('hidden');
    if (resultDiv) {
      resultDiv.classList.remove('hidden');
      const displayType = resultType.charAt(0).toUpperCase() + resultType.slice(1);
      resultDiv.innerHTML = `
        <div class="quiz-box result-box">
          <div class="result-type-icon type-${resultType}">${displayType.toUpperCase()}</div>
          <h2>🔮 You're a ${displayType}-type trainer! 🔮</h2>
          <p>Your personality, instincts, and energy resonate most with <strong>${displayType}</strong>-type Pokémon.</p>
          <button id="retake-quiz-btn" class="btn" style="margin-top:20px;">⟳ Retake Quiz</button>
        </div>
      `;
      document.getElementById('retake-quiz-btn')?.addEventListener('click', resetQuiz);
    }
    if (recSection) recSection.classList.remove('hidden');
    loadRecommendations(resultType);
    return;
  }

  if (currentQIdx >= QUIZ_QUESTIONS.length) {
    finishQuiz();
    return;
  }

  container.classList.remove('hidden');
  if (resultDiv) resultDiv.classList.add('hidden');

  const q    = QUIZ_QUESTIONS[currentQIdx];
  const prog = ((currentQIdx + 1) / QUIZ_QUESTIONS.length) * 100;

  container.innerHTML = `
    <div class="quiz-box">
      <div class="quiz-progress-bar">
        <div class="quiz-progress-fill" style="width:${prog}%"></div>
      </div>
      <div class="quiz-q-counter">Question ${currentQIdx + 1} / ${QUIZ_QUESTIONS.length}</div>
      <p class="quiz-question-text">${q.text}</p>
      <div class="quiz-options">
        ${q.options.map((opt, i) => `
          <div class="quiz-option" data-type="${opt.type}" data-idx="${i}">
            <span class="opt-letter">${String.fromCharCode(65 + i)}</span>
            ${opt.txt}
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('.quiz-option').forEach(el => {
    el.addEventListener('click', () => {
      const type = el.dataset.type;
      quizScores[type] = (quizScores[type] || 0) + 1;
      // Quick highlight before advancing
      el.classList.add('selected');
      setTimeout(() => {
        currentQIdx++;
        renderQuiz();
      }, 220);
    });
  });
}

function finishQuiz() {
  if (Object.keys(quizScores).length === 0) {
    resultType = 'normal';
  } else {
    resultType = Object.keys(quizScores).reduce((a, b) =>
      quizScores[a] >= quizScores[b] ? a : b
    );
  }
  // Persist so team.html can show matching suggestions
  localStorage.setItem('quizResultType', resultType);
  quizDone = true;
  renderQuiz();
}

function resetQuiz() {
  quizScores  = {};
  currentQIdx = 0;
  quizDone    = false;
  resultType  = null;
  document.getElementById('recommendations-section')?.classList.add('hidden');
  renderQuiz();
}

// ── Recommendations ───────────────────────────────────────────────────────────
// Fetches 6 Pokémon of the result type from the real PokeAPI

async function loadRecommendations(type) {
  const recGrid = document.getElementById('rec-pokemon-grid');
  if (!recGrid) return;

  recGrid.innerHTML = `
    <div style="grid-column:1/-1;text-align:center;padding:30px;">
      <div class="pokeball-loader" style="margin:0 auto 15px;"></div>
      <p>Fetching your ${type.toUpperCase()}-type matches from PokeAPI…</p>
    </div>
  `;

  const pokemonList = await window.fetchSuggestedPokemon(type);
  window.displaySuggestions(pokemonList, 'rec-pokemon-grid');
}

// ── Pokédex ───────────────────────────────────────────────────────────────────
// Strategy:
//   "all" mode  → paginate through allPokemonNames (full name list from API)
//   type mode   → first call the /type/{type} endpoint to get that type's exact
//                 name list, THEN paginate through those — so every page is full
//                 and the grid is never empty after selecting a type filter.
// Type name lists are cached so switching back to a type is instant.

let allPokemonNames = []; // full { name, url } list from the API
const typeNameCache = {}; // type string → [{ name }]

async function initPokedex() {
  const pokedexGrid = document.getElementById('pokedex-grid');
  const searchInput = document.getElementById('search-pokedex');
  const typeFilter  = document.getElementById('type-filter');
  const loadMoreBtn = document.getElementById('load-more-btn');
  if (!pokedexGrid) return;

  pokedexGrid.innerHTML = `
    <div style="grid-column:1/-1;text-align:center;padding:40px;">
      <div class="pokeball-loader" style="margin:0 auto 15px;"></div>
      <p>Loading full Pokédex from PokeAPI...</p>
    </div>
  `;

  allPokemonNames = await window.fetchPokemonList(100000, 0);

  const PAGE_SIZE = 30;
  let currentPage = 0;
  let loadingMore = false;
  let activePool  = [...allPokemonNames]; // what we currently paginate through

  // Build the correct name pool for the current filter state
  async function buildPool() {
    const searchVal = searchInput?.value.toLowerCase().trim() || '';
    const typeVal   = typeFilter?.value || 'all';

    if (typeVal !== 'all') {
      // Fetch & cache names for this type via the /type endpoint
      if (!typeNameCache[typeVal]) {
        try {
          const res  = await fetch(`https://pokeapi.co/api/v2/type/${typeVal}`);
          const data = await res.json();
          typeNameCache[typeVal] = data.pokemon.map(p => ({ name: p.pokemon.name }));
        } catch {
          typeNameCache[typeVal] = [];
        }
      }
      const typeNames = typeNameCache[typeVal];
      return searchVal
        ? typeNames.filter(p => p.name.includes(searchVal))
        : typeNames;
    }

    // "all types" — just apply the name search
    return searchVal
      ? allPokemonNames.filter(p => p.name.includes(searchVal))
      : allPokemonNames;
  }

  async function renderPage(reset = false) {
    if (loadingMore) return;

    if (reset) {
      currentPage = 0;
      pokedexGrid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:30px;">
          <div class="pokeball-loader" style="margin:0 auto 12px;"></div>
          <p>Filtering...</p>
        </div>
      `;
      activePool = await buildPool();
      pokedexGrid.innerHTML = '';

      if (activePool.length === 0) {
        pokedexGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:30px;">No Pokemon found!</p>';
        if (loadMoreBtn) loadMoreBtn.style.display = 'none';
        return;
      }
    }

    loadingMore = true;

    const start = currentPage * PAGE_SIZE;
    const slice = activePool.slice(start, start + PAGE_SIZE);

    if (slice.length === 0) {
      if (loadMoreBtn) loadMoreBtn.style.display = 'none';
      loadingMore = false;
      return;
    }

    // Insert skeleton placeholders
    const skeletons = slice.map((_, i) => {
      const skEl = document.createElement('div');
      skEl.className = 'pokemon-card skeleton-card';
      skEl.id = `skel-${Date.now()}-${i}`;
      skEl.innerHTML = `<div class="skel-img"></div><div class="skel-text"></div>`;
      pokedexGrid.appendChild(skEl);
      return skEl;
    });

    // Fetch all details in parallel
    const details = await window.fetchMultiplePokemon(slice.map(p => p.name));

    // Replace each skeleton with a real card
    skeletons.forEach((skel, i) => {
      const poke = details.find(p => p && p.name === slice[i]?.name);
      if (poke) {
        const displayName = poke.name.charAt(0).toUpperCase() + poke.name.slice(1);
        const typeBadges  = (Array.isArray(poke.types) ? poke.types : [poke.type])
          .map(t => `<span class="type-badge type-${t}">${t}</span>`).join('');
        skel.outerHTML = `
          <div class="pokemon-card">
            <img src="${poke.sprite}" alt="${displayName}" loading="lazy"
                 onerror="this.src='https://placehold.co/96x96/07224E/FFCB08?text=?'">
            <h3>${displayName}</h3>
            <div>${typeBadges}</div>
            <p class="stats">⚔️${poke.attack} &nbsp;⚡${poke.speed} &nbsp;❤️${poke.hp}</p>
          </div>
        `;
      } else {
        skel.remove();
      }
    });

    currentPage++;
    if (loadMoreBtn) {
      loadMoreBtn.style.display = start + PAGE_SIZE < activePool.length ? 'block' : 'none';
    }
    loadingMore = false;
  }

  // Initial render (all Pokémon)
  await renderPage(true);

  // Search — debounced 380ms
  let debounceTimer;
  searchInput?.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => renderPage(true), 380);
  });

  // Type filter — rebuild pool immediately
  typeFilter?.addEventListener('change', () => renderPage(true));

  // Load more button
  loadMoreBtn?.addEventListener('click', () => renderPage(false));
}

// ── Battle page ───────────────────────────────────────────────────────────────

async function initBattle() {
  const startBtn       = document.getElementById('start-battle-btn');
  const opponentSelect = document.getElementById('opponent-team-select');
  const previewDiv     = document.getElementById('your-team-preview');
  const resultDiv      = document.getElementById('battle-result');
  const logDiv         = document.getElementById('battle-log');

  function updatePreview() {
    if (!previewDiv) return;
    const team = window.getCurrentTeam ? window.getCurrentTeam() : [];
    if (team.length === 0) {
      previewDiv.innerHTML = '<i style="font-family:VT323,monospace;font-size:1.1rem;">No Pokémon yet — take the quiz!</i>';
    } else {
      previewDiv.innerHTML = team.map(p => {
        const t = p.type || (p.types && p.types[0]) || 'normal';
        const n = p.name.charAt(0).toUpperCase() + p.name.slice(1);
        return `<span class="type-badge type-${t}">${n}</span>`;
      }).join('');
    }
  }

  updatePreview();

  // CPU opponent teams — all fetched from the API
  const CPU_TEAMS = {
    fire:     ['charizard', 'arcanine', 'flareon',    'magmar',    'typhlosion', 'blaziken'],
    water:    ['blastoise', 'gyarados', 'vaporeon',   'starmie',   'feraligatr', 'milotic'],
    grass:    ['venusaur',  'leafeon',  'exeggutor',  'tangrowth', 'torterra',   'sceptile'],
    electric: ['pikachu',   'jolteon',  'electabuzz', 'ampharos',  'raichu',     'luxray'],
    dark:     ['umbreon',   'absol',    'houndoom',   'weavile',   'honchkrow',  'tyranitar'],
    psychic:  ['alakazam',  'espeon',   'gardevoir',  'starmie',   'mewtwo',     'hypno'],
    dragon:   ['dragonite', 'salamence','flygon',     'garchomp',  'kingdra',    'altaria'],
    fighting: ['lucario',   'machamp',  'hariyama',   'medicham',  'breloom',    'conkeldurr'],
    ghost:    ['gengar',    'mismagius','dusknoir',    'chandelure', 'banette',   'jellicent'],
    steel:    ['metagross', 'steelix',  'scizor',     'skarmory',  'magnezone',  'lucario'],
    ice:      ['lapras',    'articuno', 'glaceon',    'weavile',   'mamoswine',  'cloyster'],
    fairy:    ['sylveon',   'gardevoir','togekiss',   'clefable',  'mawile',     'azumarill']
  };

  if (!startBtn) return;

  startBtn.addEventListener('click', async () => {
    const team = window.getCurrentTeam ? window.getCurrentTeam() : [];
    if (team.length === 0) {
      window.showError('Build your team first! Take the quiz and add Pokémon.');
      return;
    }

    const key        = opponentSelect?.value || 'fire';
    const oppNames   = CPU_TEAMS[key] || CPU_TEAMS.fire;

    startBtn.disabled    = true;
    startBtn.textContent = '⏳ LOADING…';
    if (resultDiv) resultDiv.classList.add('hidden');
    if (logDiv)    logDiv.innerHTML = '<div class="pokeball-loader" style="margin:20px auto;display:block;"></div>';

    const opponentTeam = await window.fetchMultiplePokemon(oppNames);

    if (opponentTeam.length === 0) {
      window.showError('Could not load opponent team — check your connection.');
      startBtn.disabled    = false;
      startBtn.textContent = '⚡ START BATTLE ⚡';
      return;
    }

    const result = window.predictTeamBattle(team, opponentTeam);
    if (logDiv) logDiv.innerHTML = '';
    window.displayBattleResults(result, team, opponentTeam);

    startBtn.disabled    = false;
    startBtn.textContent = '⚡ BATTLE AGAIN ⚡';
    updatePreview();
  });
}

// ── Team page extra ───────────────────────────────────────────────────────────

function initTeamPage() {
  window.updateTeamDisplay();

  const clearBtn = document.getElementById('clear-team-btn');
  clearBtn?.addEventListener('click', () => {
    if (confirm('Clear your entire team?')) {
      localStorage.removeItem('pokemonTeam');
      window.loadTeamFromLocalStorage();
      window.updateTeamDisplay();
    }
  });

  const savedType    = localStorage.getItem('quizResultType');
  const sugContainer = document.getElementById('suggestions-container');
  const refreshBtn   = document.getElementById('refresh-suggestions-btn');
  const label        = document.getElementById('suggestions-type-label');

  async function loadSuggestions() {
    if (!savedType || !sugContainer) return;
    if (label) label.textContent = savedType.toUpperCase();
    sugContainer.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:24px;">
        <div class="pokeball-loader" style="margin:0 auto 12px;"></div>
        <p>Finding new ${savedType.toUpperCase()}-type matches...</p>
      </div>
    `;
    if (refreshBtn) {
      refreshBtn.disabled    = true;
      refreshBtn.textContent = 'LOADING...';
    }
    const list = await window.fetchSuggestedPokemon(savedType);
    window.displaySuggestions(list, 'suggestions-container');
    if (refreshBtn) {
      refreshBtn.disabled    = false;
      refreshBtn.textContent = 'REFRESH SUGGESTIONS';
    }
  }

  if (savedType && sugContainer) {
    loadSuggestions();
    refreshBtn?.addEventListener('click', loadSuggestions);
  } else if (sugContainer) {
    sugContainer.innerHTML = '<p style="text-align:center;padding:20px;">Complete the quiz first to see personalised suggestions here!</p>';
    if (refreshBtn) refreshBtn.style.display = 'none';
  }
}

// ── DOMContentLoaded bootstrap ────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  window.loadTeamFromLocalStorage();

  // Quiz page
  if (document.getElementById('quiz-container')) {
    renderQuiz();
  }

  // Pokédex page
  if (document.getElementById('pokedex-grid')) {
    initPokedex();
  }

  // Battle page
  if (document.getElementById('start-battle-btn')) {
    initBattle();
  }

  // Team page
  if (document.getElementById('team-grid')) {
    initTeamPage();
  }

  // Mobile nav toggle
  const menuBtn  = document.getElementById('mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => navLinks.classList.toggle('show'));
  }
});
