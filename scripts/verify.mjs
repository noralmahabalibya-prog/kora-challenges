import { PLAYERS, CLUBS, NATIONS, TTT_BOARDS, CAREER_PLAYERS, getValidPlayersForCell, getEffectiveNat } from "../js/data/players.js";
import { MATCHES } from "../js/data/matches.js";
import { ODD_ONE_OUT_ROUNDS } from "../js/data/oddOneOut.js";
import { HL_CATEGORIES } from "../js/data/higherLower.js";

const errors = [];
const warnings = [];

// 1. Players validation
const ids = new Set();
for (const p of PLAYERS) {
  if (!p.id || !p.ar || !p.en || !p.pos) errors.push(`Player missing field: ${JSON.stringify(p)}`);
  if (ids.has(p.id)) errors.push(`Duplicate player id: ${p.id}`);
  ids.add(p.id);
  for (const c of p.clubs) {
    if (!CLUBS[c]) errors.push(`Player ${p.id} has unknown club code: ${c}`);
  }
  if (!p.overrideNat && !NATIONS[p.nat]) errors.push(`Player ${p.id} has unknown nat code: ${p.nat}`);
}

// 2. Tic-Tac-Toe boards validation (every cell MUST have >= 2 valid players!)
console.log("=== Tic-Tac-Toe Board Cell Counts ===");
for (const b of TTT_BOARDS) {
  const counts = [];
  for (let r = 0; r < 3; r++) {
    const rowC = [];
    for (let c = 0; c < 3; c++) {
      const valid = getValidPlayersForCell(b.rows[r], b.cols[c]);
      rowC.push(`${valid.length}`);
      if (valid.length < 2) {
        errors.push(`TTT board "${b.name}" cell (${b.rows[r].code} x ${b.cols[c].code}) has only ${valid.length} valid player(s): [${valid.map(v => v.ar).join(", ")}]`);
      }
    }
    counts.push("[" + rowC.join(", ") + "]");
  }
  console.log(`  ${b.name}: ${counts.join(" ")}`);
}

// 3. Career Path validation
for (const p of CAREER_PLAYERS) {
  if (!Array.isArray(p.career) || p.career.length < 2) errors.push(`Career player ${p.id} has < 2 stints`);
  for (const st of p.career) {
    if (!st.club || !st.years) errors.push(`Career player ${p.id} malformed stint: ${JSON.stringify(st)}`);
  }
}

// 4. Missing XI validation
for (const m of MATCHES) {
  if (m.lineup.length !== 11) errors.push(`Match ${m.id} has ${m.lineup.length} players (expected 11)`);
  const hidden = m.lineup.filter(s => s.hidden);
  if (hidden.length < 4 || hidden.length > 6) warnings.push(`Match ${m.id} has ${hidden.length} hidden slots (expected 4-6)`);
  const slotIds = new Set();
  for (const s of m.lineup) {
    if (slotIds.has(s.id)) errors.push(`Match ${m.id} duplicate slot id: ${s.id}`);
    slotIds.add(s.id);
    if (s.hidden && !ids.has(s.id)) errors.push(`Match ${m.id} hidden player "${s.id}" NOT found in PLAYERS DB!`);
  }
}

// 5. Odd One Out validation
for (let i = 0; i < ODD_ONE_OUT_ROUNDS.length; i++) {
  const r = ODD_ONE_OUT_ROUNDS[i];
  if (!Array.isArray(r.players) || r.players.length !== 4) errors.push(`OOO #${i} does not have 4 players`);
  if (r.oddIndex < 0 || r.oddIndex > 3) errors.push(`OOO #${i} invalid oddIndex ${r.oddIndex}`);
  if (!r.explain || r.explain.length < 10) errors.push(`OOO #${i} missing explanation`);
  const names = new Set(r.players.map(p => p.en));
  if (names.size !== 4) errors.push(`OOO #${i} has duplicate player inside round`);
}

// 6. Higher / Lower validation
let hlTotal = 0;
for (const [k, cat] of Object.entries(HL_CATEGORIES)) {
  const seenVal = new Set();
  const seenName = new Set();
  for (const it of cat.items) {
    hlTotal++;
    if (!it.ar || !it.en || typeof it.value !== "number") errors.push(`HL ${k} invalid item: ${JSON.stringify(it)}`);
    if (seenVal.has(it.value)) errors.push(`HL ${k} duplicate value ${it.value} (${it.ar})`);
    if (seenName.has(it.en)) errors.push(`HL ${k} duplicate player ${it.en}`);
    seenVal.add(it.value);
    seenName.add(it.en);
  }
}

console.log("\n=== Dataset Summary ===");
console.log(`Players: ${PLAYERS.length}`);
console.log(`Career Path players: ${CAREER_PLAYERS.length}`);
console.log(`Tic-Tac-Toe boards: ${TTT_BOARDS.length}`);
console.log(`Missing XI matches: ${MATCHES.length}`);
console.log(`Odd One Out rounds: ${ODD_ONE_OUT_ROUNDS.length}`);
console.log(`Higher/Lower categories: ${Object.keys(HL_CATEGORIES).length} (${hlTotal} total verified entries)`);
console.log(`Warnings: ${warnings.length}`);
for (const w of warnings) console.log("  WARN:", w);
console.log(`Errors: ${errors.length}`);
for (const e of errors) console.log("  ERR:", e);

if (errors.length) process.exit(1);
