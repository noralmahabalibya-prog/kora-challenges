// Shared utilities for تحديات الكورة
import { t, isEn } from "./i18n.js";
const STORAGE_KEY = "kora_challenges_v1";

export const SITE_HANDLE = "@Alaadin32";
export const TG_URL = "https://t.me/Alaadin32";
export const X_URL = "https://x.com/Alaadin32";

export function getSiteUrl() {
  if (typeof window !== "undefined" && window.location && window.location.origin && window.location.origin.startsWith("http")) {
    return window.location.origin;
  }
  return "https://kora-challenges.onrender.com";
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    roundsCompleted: 0,
    tgPromptShown: false,
    bestStreak: 0,
    hlBest: 0,
    oooBest: 0,
    careerWins: 0,
    careerStreak: 0,
    tttWins: 0,
    xiWins: 0,
    dailyCareer: {}, // { "YYYY-MM-DD": { status: "win"|"loss", tries: number, emoji: string } }
  };
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function recordRoundCompleted(gameKey, extra = {}) {
  const s = loadState();
  s.roundsCompleted = (s.roundsCompleted || 0) + 1;
  if (extra.win) {
    if (gameKey === "ttt") s.tttWins = (s.tttWins || 0) + 1;
    if (gameKey === "xi") s.xiWins = (s.xiWins || 0) + 1;
    if (gameKey === "career") {
      s.careerWins = (s.careerWins || 0) + 1;
      s.careerStreak = (s.careerStreak || 0) + 1;
      if (s.careerStreak > (s.bestStreak || 0)) s.bestStreak = s.careerStreak;
    }
  } else if (gameKey === "career" && extra.loss) {
    s.careerStreak = 0;
  }
  if (typeof extra.streak === "number") {
    if (gameKey === "hl" && extra.streak > (s.hlBest || 0)) s.hlBest = extra.streak;
    if (gameKey === "ooo" && extra.streak > (s.oooBest || 0)) s.oooBest = extra.streak;
    if (extra.streak > (s.bestStreak || 0)) s.bestStreak = extra.streak;
  }
  saveState(s);
  updateTopbarStats();

  // Trigger Telegram invite once after 2 completed rounds
  if (s.roundsCompleted >= 2 && !s.tgPromptShown) {
    s.tgPromptShown = true;
    saveState(s);
    setTimeout(() => showTelegramModal(), 850);
  }
  return s;
}

export function updateTopbarStats() {
  if (typeof document === "undefined") return;
  const s = loadState();
  const r = document.getElementById("statRounds");
  const b = document.getElementById("statBest");
  if (r) r.textContent = String(s.roundsCompleted || 0);
  if (b) b.textContent = String(s.bestStreak || 0);
}

let toastTimer = null;
export function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.classList.remove("show");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

export function showTelegramModal() {
  const modal = document.getElementById("tgModal");
  if (modal) modal.classList.remove("hidden");
}

export function buildXShareUrl(text) {
  return "https://twitter.com/intent/tweet?text=" + encodeURIComponent(text);
}

export function renderShareBox(text) {
  const box = document.createElement("div");
  box.className = "share-box";
  box.innerHTML = `
    <h4>${t("shareTitle")}</h4>
    <div class="share-preview"></div>
    <div class="share-actions">
      <a class="btn btn-x" target="_blank" rel="noopener noreferrer" href="${buildXShareUrl(text)}">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
        ${t("shareX")}
      </a>
      <button type="button" class="btn btn-gold copy-result-btn">${t("shareCopy")}</button>
    </div>
  `;
  box.querySelector(".share-preview").textContent = text;
  box.querySelector(".copy-result-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t("copied"));
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(t("copied"));
    }
  });
  return box;
}

// Arabic & English search normalization
export function normalizeText(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip Latin accents
    .replace(/[\u064B-\u065F\u0670]/g, "") // strip Arabic diacritics
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[-_'’.]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchPlayers(players, query, limit = 8) {
  const q = normalizeText(query);
  if (!q) return [];
  const scored = [];
  for (const p of players) {
    const terms = [p.ar, p.en, ...(p.aliases || [])].map(normalizeText);
    let best = 999;
    for (const t of terms) {
      if (t === q) best = Math.min(best, 0);
      else if (t.startsWith(q)) best = Math.min(best, 1);
      else if (t.split(" ").some(w => w.startsWith(q))) best = Math.min(best, 2);
      else if (t.includes(q)) best = Math.min(best, 3);
    }
    if (best < 999) scored.push({ p, best });
  }
  scored.sort((a, b) => a.best - b.best || (isEn() ? a.p.en.localeCompare(b.p.en, "en") : a.p.ar.localeCompare(b.p.ar, "ar")));
  return scored.slice(0, limit).map(x => x.p);
}

export function attachAutocomplete(inputEl, listEl, players, onSelect) {
  let activeIdx = -1;
  let current = [];

  function close() {
    listEl.classList.add("hidden");
    listEl.innerHTML = "";
    activeIdx = -1;
    current = [];
  }

  function render() {
    const val = inputEl.value.trim();
    if (val.length < 1) { close(); return; }
    current = searchPlayers(players, val, 7);
    if (!current.length) {
      listEl.innerHTML = '<li class="ac-item"><span class="ar text-muted">' + t("acNone") + '</span></li>';
      listEl.classList.remove("hidden");
      return;
    }
    listEl.innerHTML = "";
    current.forEach((p, i) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ac-item" + (i === activeIdx ? " active" : "");
      if (isEn()) btn.innerHTML = `<span class="ar">${p.en}</span>`;
      else btn.innerHTML = `<span class="ar">${p.ar}</span><span class="en">${p.en}</span>`;
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        close();
        onSelect(p);
      });
      li.appendChild(btn);
      listEl.appendChild(li);
    });
    listEl.classList.remove("hidden");
  }

  inputEl.addEventListener("input", () => { activeIdx = -1; render(); });
  inputEl.addEventListener("focus", () => { if (inputEl.value.trim()) render(); });
  inputEl.addEventListener("blur", () => setTimeout(close, 160));
  inputEl.addEventListener("keydown", (e) => {
    if (listEl.classList.contains("hidden") || !current.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIdx = (activeIdx + 1) % current.length;
      render();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIdx = (activeIdx - 1 + current.length) % current.length;
      render();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const pick = current[activeIdx >= 0 ? activeIdx : 0];
      if (pick) { close(); onSelect(pick); }
    } else if (e.key === "Escape") {
      close();
    }
  });
}

// Deterministic date string (YYYY-MM-DD in local/browser date)
export function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function seededIndex(str, max) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % max;
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
