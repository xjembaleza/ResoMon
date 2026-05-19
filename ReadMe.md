

# Résomon: Sync & Battle
# A Pokémon Web App — Project Documentation

---

 What Is This Project?

Résomon: Sync & Battle is a web app built around the free PokéAPI (pokeapi.co) — a public database of every Pokémon ever made. The app lets you take a personality quiz, build a team of Pokémon, browse the full Pokédex, and simulate battles against CPU opponents.

> Note: We need an internet connection because the app fetches Pokémon data live from pokeapi.co.

---

 What API Does It Use?

PokéAPI — `https://pokeapi.co/api/v2/`

It is completely free and does not require an API key or account. The app calls it in real-time to get Pokémon names, stats (HP, attack, speed), images, and type information.

---

 What Each Page Does

# 🔮 QUIZ (`index.html`)
- You answer 10 personality questions (e.g., "What's your perfect day off?")
- Each answer secretly maps to a Pokémon type (Fire, Water, Psychic, etc.)
- After all 10 questions, the app counts which type you picked the most
- That becomes your trainer type
- The app then fetches 6 real Pokémon of that type from the API and shows them to you as recommendations

# ⭐ TEAM (`team.html`)
- Shows the Pokémon you've added to your team (max 6)
- Your team is saved in your browser so it stays even if you refresh
- Shows quiz-based suggestions that you can shuffle with the "Refresh" button
- You can remove Pokémon or clear the whole team

# 📘 POKÉDEX (`pokedex.html`)
- Loads every single Pokémon from the API (1000+)
- Shows 30 at a time to keep things fast
- You can search by name or filter by type
- Includes a type effectiveness guide at the bottom (e.g., Fire beats Grass)

# ⚔️ BATTLE (`battle.html`)
- Shows your current team
- You pick a CPU opponent team (e.g., "Fire Squad" or "Dragon Squad")
- Press Start Battle — the app fetches the opponent's Pokémon from the API
- A battle score is calculated using real stats and type matchups
- A battle log is displayed showing which Pokémon beat which, and who won overall

---

# How Your Team Is Saved

Your team and quiz result are stored in your browser's localStorage. This is like a small notebook the browser keeps for each website. It means:
- Your team survives page refreshes and browser closes
- It only exists on your computer/browser (not on any server)
- Clearing your browser data will erase it

---

# Known Limitations / Challenges Faced

- No backend server — API calls happen directly from the browser (client-side). This is fine for PokéAPI since it requires no secret key, but it's worth noting for projects that use private keys.
- Internet required — all Pokémon data is fetched live. Offline mode is not supported.
- Battles are simulated, not turn-based — the battle system calculates a predicted winner based on stats and type advantages rather than running an animated turn-by-turn fight.
- Loading time — the Pokédex fetches data in batches to avoid freezing the browser when loading hundreds of Pokémon.

---

# Our own Project Requirements Checklist

| Requirement                                 | Status |
| Uses a public API (PokéAPI)                 |   ✅   |
| Asynchronous fetch with async/await         |   ✅   |
| Loading and error states handled            |   ✅   |
| JSON data parsed and mapped to UI           |   ✅   |
| Dynamic DOM updates (no hard-coded Pokémon) |   ✅   |
| Responsive and user-friendly interface      |   ✅   |
| Works locally in a browser                  |   ✅   |
| README documentation                        |   ✅   |