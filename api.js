// api.js - Handles all API interactions with the PokeAPI

const BASE_URL = 'https://pokeapi.co/api/v2/';

// ── UI Helpers ────────────────────────────────────────────────────────────────

function showLoading() {
  const el = document.getElementById('loading-spinner');
  if (el) el.classList.remove('hidden');
}

function hideLoading() {
  const el = document.getElementById('loading-spinner');
  if (el) el.classList.add('hidden');
}

function showError(message) {
  const el = document.getElementById('error-message');
  if (el) {
    el.textContent = message;
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 3500);
  }
  console.error('[PokeAPI Error]', message);
}

// ── Function 1: fetchPokemonList ──────────────────────────────────────────────
// Fetches ALL Pokémon names from the API (used by Pokédex)
async function fetchPokemonList(limit = 100000, offset = 0) {
  showLoading();
  try {
    const response = await fetch(`${BASE_URL}pokemon?limit=${limit}&offset=${offset}`);
    if (!response.ok) throw new Error('Failed to fetch Pokémon list');
    const data = await response.json();
    return data.results; // array of { name, url }
  } catch (error) {
    showError(error.message);
    return [];
  } finally {
    hideLoading();
  }
}

// ── Function 2: fetchPokemonDetails ──────────────────────────────────────────
// Fetches detailed data for a single Pokémon by name or ID
async function fetchPokemonDetails(nameOrId) {
  showLoading();
  try {
    const response = await fetch(`${BASE_URL}pokemon/${String(nameOrId).toLowerCase()}`);
    if (!response.ok) throw new Error(`Failed to fetch ${nameOrId}`);
    const data = await response.json();
    return {
      id: data.id,
      name: data.name,
      types: data.types.map(t => t.type.name),
      // Primary type (first slot)
      type: data.types[0].type.name,
      // Fallback if sprite is null
      sprite: data.sprites.other?.['official-artwork']?.front_default
             || data.sprites.front_default
             || 'https://placehold.co/96x96/07224E/FFCB08?text=?',
      hp:      data.stats[0].base_stat,
      attack:  data.stats[1].base_stat,
      defense: data.stats[2].base_stat,
      speed:   data.stats[5].base_stat
    };
  } catch (error) {
    showError(error.message);
    return null;
  } finally {
    hideLoading();
  }
}

// ── Function 3: fetchPokemonByType ───────────────────────────────────────────
// Returns the first 8 Pokémon of a given type with full details
async function fetchPokemonByType(type) {
  showLoading();
  try {
    const response = await fetch(`${BASE_URL}type/${type}`);
    if (!response.ok) throw new Error(`No "${type}" type found`);
    const data = await response.json();
    const items = data.pokemon.slice(0, 8);
    const details = [];
    for (const item of items) {
      const poke = await fetchPokemonDetails(item.pokemon.name);
      if (poke) details.push(poke);
    }
    return details;
  } catch (error) {
    showError(error.message);
    return [];
  } finally {
    hideLoading();
  }
}

// ── Function 4: fetchMultiplePokemon ─────────────────────────────────────────
// Fetches details for an array of Pokémon names in parallel
async function fetchMultiplePokemon(names) {
  const promises = names.map(name => fetchPokemonDetails(name));
  const results  = await Promise.all(promises);
  return results.filter(p => p !== null);
}

// ── Function 5: fetchSuggestedPokemon ────────────────────────────────────────
// Fetches 6 random Pokémon of the given type for quiz recommendations
// Fetches from a pool of 20 to give variety, then picks 6
async function fetchSuggestedPokemon(type) {
  showLoading();
  try {
    const response = await fetch(`${BASE_URL}type/${type}`);
    if (!response.ok) throw new Error(`Type ${type} not found`);
    const data = await response.json();
    // Shuffle and take 12 candidates, then fetch details, return 6
    const pool = [...data.pokemon].sort(() => Math.random() - 0.5).slice(0, 12);
    const details = [];
    for (const item of pool) {
      if (details.length >= 6) break;
      const poke = await fetchPokemonDetails(item.pokemon.name);
      if (poke) details.push(poke);
    }
    return details;
  } catch (error) {
    showError(`Could not load ${type}-type suggestions`);
    return [];
  } finally {
    hideLoading();
  }
}

// ── Export to window ──────────────────────────────────────────────────────────
window.fetchPokemonList      = fetchPokemonList;
window.fetchPokemonDetails   = fetchPokemonDetails;
window.fetchPokemonByType    = fetchPokemonByType;
window.fetchMultiplePokemon  = fetchMultiplePokemon;
window.fetchSuggestedPokemon = fetchSuggestedPokemon;
window.showLoading           = showLoading;
window.hideLoading           = hideLoading;
window.showError             = showError;
