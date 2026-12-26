import { loadState, updateTopbarStats } from "./utils.js";
import { t, getLang, setLang, onLangChange } from "./i18n.js";
import { PLAYERS, TTT_BOARDS } from "./data/players.js";
import { MATCHES } from "./data/matches.js";
import { ODD_ONE_OUT_ROUNDS } from "./data/oddOneOut.js";
import { mountTicTacToe } from "./games/tictactoe.js";
import { mountCareerPath } from "./games/careerPath.js";
import { mountMissingXI } from "./games/missingXI.js";
import { mountOddOneOut } from "./games/oddOneOut.js";
import { mountHigherLower } from "./games/higherLower.js";

const GAMES = [
  {
    key: "ttt",
    count: TTT_BOARDS.length,
    emoji: "🎯",
    tagClass: "emerald",
    mount: mountTicTacToe,
  },
  {
    key: "career",
    emoji: "🛤️",
    tagClass: "",
    mount: mountCareerPath,
  },
  {
    key: "xi",
    count: MATCHES.length,
    emoji: "📋",
    tagClass: "emerald",
    mount: mountMissingXI,
  },
  {
    key: "ooo",
    count: ODD_ONE_OUT_ROUNDS.length,
    emoji: "🕵️",
    tagClass: "",
    mount: mountOddOneOut,
  },
  {
    key: "hl",
    emoji: "⬆️⬇️",
    tagClass: "emerald",
    mount: mountHigherLower,
  },
];

let cleanupFn = null;
let currentView = "home"; // "home" or a game key
const root = document.getElementById("appRoot");

function clearCleanup() {
  if (typeof cleanupFn === "function") {
    try { cleanupFn(); } catch {}
    cleanupFn = null;
  }
}

function renderHome() {
  clearCleanup();
  currentView = "home";
  const s = loadState();
  root.innerHTML = `
    <div class="view-enter">
      <section class="hero">
        <span class="hero-badge">${t("heroBadge")}</span>
        <h1>${t("heroTitle")}</h1>
        <p>${t("heroText")}</p>
      </section>

      <section class="games-grid" aria-label="${t("gamesList")}">
        ${GAMES.map(g => `
          <button type="button" class="game-card" data-open="${g.key}">
            <div class="game-card-top">
              <span class="game-emoji">${g.emoji}</span>
              <span class="game-tag ${g.tagClass}">${t(g.key + ".tag")}</span>
            </div>
            <h3>${t(g.key + ".title")}</h3>
            <p>${t(g.key + ".desc")}</p>
            <div class="game-card-foot">
              <span>${t(g.key + ".meta", { n: g.count ?? "" })}</span>
              <span>${t("playNow")}</span>
            </div>
          </button>
        `).join("")}
      </section>

      <div class="home-summary">
        <span class="mini-chip">${t("chipPlayers", { n: PLAYERS.length })}</span>
        <span class="mini-chip">${t("chipFinals", { n: MATCHES.length })}</span>
        <span class="mini-chip">${t("chipRounds", { n: s.roundsCompleted || 0 })}</span>
        <span class="mini-chip">${t("chipBest", { n: s.bestStreak || 0 })}</span>
      </div>
    </div>
  `;
  root.querySelectorAll("[data-open]").forEach(btn => {
    btn.addEventListener("click", () => openGame(btn.dataset.open));
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openGame(key) {
  const g = GAMES.find(x => x.key === key);
  if (!g) { renderHome(); return; }
  clearCleanup();
  currentView = key;
  root.innerHTML = `
    <div class="view-enter">
      <div class="game-header">
        <div class="game-title-wrap">
          <span class="game-emoji" style="width:44px;height:44px;font-size:22px;">${g.emoji}</span>
          <div>
            <h2>${t(g.key + ".title")}</h2>
            <p>${t(g.key + ".tag")}</p>
          </div>
        </div>
        <button type="button" class="btn-back" id="btnBackHome">${t("backHome")}</button>
      </div>
      <div id="gameMount"></div>
    </div>
  `;
  root.querySelector("#btnBackHome").addEventListener("click", () => {
    history.replaceState(null, "", location.pathname + location.search);
    renderHome();
  });
  const ret = g.mount(root.querySelector("#gameMount"));
  if (typeof ret === "function") cleanupFn = ret;
  try { history.replaceState(null, "", location.pathname + location.search + "#" + key); } catch {}
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Wire header home & Telegram modal
document.getElementById("btnHome").addEventListener("click", () => {
  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  renderHome();
});

const tgModal = document.getElementById("tgModal");
const closeTg = () => tgModal.classList.add("hidden");
document.getElementById("tgClose").addEventListener("click", closeTg);
document.getElementById("tgLater").addEventListener("click", closeTg);
document.getElementById("tgJoinLink").addEventListener("click", closeTg);
tgModal.addEventListener("click", (e) => { if (e.target === tgModal) closeTg(); });

updateTopbarStats();

const initialHash = (location.hash || "").replace("#", "");
if (GAMES.some(g => g.key === initialHash)) openGame(initialHash);
else renderHome();

// ---------- Language (Arabic / English) ----------
function applyStaticStrings() {
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  document.querySelectorAll("[data-i18n-title]").forEach(el => { el.setAttribute("title", t(el.dataset.i18nTitle)); });
  const lt = document.getElementById("langToggle");
  if (lt) {
    lt.textContent = t("langToggle");
    lt.setAttribute("aria-label", t("langToggleLabel"));
    lt.setAttribute("lang", getLang() === "en" ? "ar" : "en");
  }
}

applyStaticStrings();

document.getElementById("langToggle")?.addEventListener("click", () => {
  setLang(getLang() === "en" ? "ar" : "en");
});

onLangChange(() => {
  applyStaticStrings();
  document.getElementById("toast")?.classList.remove("show");
  if (currentView === "home") {
    renderHome();
  } else {
    // Update the game header in place; the mounted game re-renders itself (keeping its state).
    const g = GAMES.find(x => x.key === currentView);
    const h2 = root.querySelector(".game-title-wrap h2");
    const p = root.querySelector(".game-title-wrap p");
    const back = root.querySelector("#btnBackHome");
    if (g && h2) h2.textContent = t(g.key + ".title");
    if (g && p) p.textContent = t(g.key + ".tag");
    if (back) back.textContent = t("backHome");
  }
});
