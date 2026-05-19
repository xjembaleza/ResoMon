// battle.js - Type effectiveness chart and battle prediction logic

// ── Complete 18-type effectiveness chart ─────────────────────────────────────
// Values: 2.0 = super effective, 0.5 = not very effective, 0 = immune
const TYPE_CHART = {
  normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
  fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, rock: 2, bug: 0.5, ghost: 0, steel: 2, psychic: 0.5, flying: 0.5, fairy: 0.5, dark: 2 },
  poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground:   { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug:      { fire: 0.5, grass: 2, fighting: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 }
};

// ── getTypeAdvantage ──────────────────────────────────────────────────────────
// Returns: 2.0 (super), 0.5 (resisted), 0 (immune), 1.0 (neutral)
function getTypeAdvantage(attackerType, defenderType) {
  const chart = TYPE_CHART[attackerType];
  if (chart && chart[defenderType] !== undefined) {
    return chart[defenderType];
  }
  return 1.0;
}

// ── calculateMatchupScore ─────────────────────────────────────────────────────
// Uses base stats + type advantage to score a 1v1 matchup
function calculateMatchupScore(pokemonA, pokemonB) {
  const typeA = pokemonA.type || (Array.isArray(pokemonA.types) ? pokemonA.types[0] : 'normal');
  const typeB = pokemonB.type || (Array.isArray(pokemonB.types) ? pokemonB.types[0] : 'normal');

  const advA = getTypeAdvantage(typeA, typeB);
  const advB = getTypeAdvantage(typeB, typeA);

  // Score = (type advantage * 15) + (attack contribution) + (speed contribution)
  let scoreA = advA * 15 + (pokemonA.attack / 80) * 8 + (pokemonA.speed / 100) * 5;
  let scoreB = advB * 15 + (pokemonB.attack / 80) * 8 + (pokemonB.speed / 100) * 5;

  return {
    scoreA:    Math.floor(scoreA),
    scoreB:    Math.floor(scoreB),
    advantageA: advA,
    advantageB: advB,
    typeA,
    typeB
  };
}

// ── predictTeamBattle ─────────────────────────────────────────────────────────
// Runs every matchup between two teams and returns overall winner + battle log
function predictTeamBattle(teamA, teamB) {
  let totalA = 0, totalB = 0;
  const battleLog = [];

  for (const pokeA of teamA) {
    for (const pokeB of teamB) {
      const { scoreA, scoreB, advantageA, advantageB, typeA, typeB } = calculateMatchupScore(pokeA, pokeB);
      totalA += scoreA;
      totalB += scoreB;

      const nameA = pokeA.name.charAt(0).toUpperCase() + pokeA.name.slice(1);
      const nameB = pokeB.name.charAt(0).toUpperCase() + pokeB.name.slice(1);

      if (advantageA > 1) {
        battleLog.push(`✨ ${nameA} (${typeA}) is super effective against ${nameB} (${typeB})! [${typeA.toUpperCase()} wins vs ${typeB.toUpperCase()}!]`);
      } else if (advantageB > 1) {
        battleLog.push(`⚠️ ${nameB} (${typeB}) counters ${nameA} (${typeA})! [${typeB.toUpperCase()} wins vs ${typeA.toUpperCase()}!]`);
      } else if (advantageA === 0) {
        battleLog.push(`🛡️ ${nameB} (${typeB}) is IMMUNE to ${nameA}'s ${typeA}-type attacks!`);
      } else {
        battleLog.push(`⚖️ ${nameA} vs ${nameB} — an evenly matched battle! (${scoreA} vs ${scoreB})`);
      }
    }
  }

  let winner, flavorText;
  if (totalA > totalB) {
    winner = 'YOUR TEAM';
    flavorText = generateVictoryMessage(teamA, teamB);
  } else if (totalB > totalA) {
    winner = "OPPONENT'S TEAM";
    flavorText = generateDefeatMessage(teamA, teamB);
  } else {
    winner = 'TIE';
    flavorText = '🎌 An epic draw! Both teams fought with absolute honour!';
  }

  return {
    winner,
    scoreA: totalA,
    scoreB: totalB,
    battleLog: battleLog.slice(0, 15),
    flavorText
  };
}

// ── Flavour text generators ───────────────────────────────────────────────────
const VICTORY_MESSAGES = [
  '🏆 FLAWLESS VICTORY! Your team showed no mercy!',
  '🔥 TOTAL DOMINATION! The opponent never stood a chance!',
  '⚡ SHOCKING RESULT! Your team electrified the arena!',
  '🌊 TIDAL WAVE! Your strategy washed the opponent away!',
  '🌑 SHADOW TRIUMPH! Darkness swallowed the competition!',
  '✨ FAIRY TALE ENDING! Against all odds, you swept the floor!',
  '💪 IRON WILL WINS! Determination crushed every opponent!',
  '🔮 PSYCHIC FORESIGHT! You predicted every move perfectly!',
  '👻 PHANTOM VICTORY! The opponent never even saw it coming!',
  '🌿 NATURE REIGNS SUPREME! Growth overcomes all resistance!'
];

const DEFEAT_MESSAGES = [
  '😤 A tough loss — but every trainer falls before they rise!',
  '💀 WIPED OUT! The opponent was simply better prepared today.',
  '📖 Back to the drawing board! Tweak your strategy and try again.',
  '🌧️ A storm you couldn\'t weather — train harder and return!',
  '😤 Your team gave it their all. The type matchups just didn\'t align.',
  '🏋️ Defeat is the best teacher. Rebuild and come back stronger!'
];

function generateVictoryMessage(winnerTeam) {
  const types = [...new Set(winnerTeam.map(p => p.type || (p.types && p.types[0]) || 'normal'))];
  const dominant = types[0]?.toUpperCase() || 'YOUR';
  const base = VICTORY_MESSAGES[Math.floor(Math.random() * VICTORY_MESSAGES.length)];
  return `${base} ${dominant}-type energy reigns supreme! 🏆`;
}

function generateDefeatMessage(loserTeam, winnerTeam) {
  const loserType  = (loserTeam[0]?.type  || loserTeam[0]?.types?.[0]  || 'your')?.toUpperCase();
  const winnerType = (winnerTeam[0]?.type || winnerTeam[0]?.types?.[0] || 'opponent')?.toUpperCase();
  const base = DEFEAT_MESSAGES[Math.floor(Math.random() * DEFEAT_MESSAGES.length)];
  return `${base} ${winnerType} proved too powerful for ${loserType} this time. 💪`;
}

// ── Export to window ──────────────────────────────────────────────────────────
window.TYPE_CHART            = TYPE_CHART;
window.getTypeAdvantage      = getTypeAdvantage;
window.calculateMatchupScore = calculateMatchupScore;
window.predictTeamBattle     = predictTeamBattle;
