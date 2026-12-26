import { CAREER_PLAYERS, NATIONS, PLAYERS, getEffectiveNat } from "../data/players.js";
import { t, L, isEn, onLangChange, clubName, positionName, yearsText } from "../i18n.js";
import { attachAutocomplete, getSiteUrl, getTodayKey, loadState, recordRoundCompleted, renderShareBox, saveState, seededIndex, showToast } from "../utils.js";

const MAX_TRIES = 5;

export function mountCareerPath(root) {
  let mode = "daily"; // "daily" | "unlimited"
  let target = null;
  let guesses = [];
  let status = "playing"; // "playing" | "win" | "loss"
  let hintNat = false;
  let hintPos = false;
  let usedUnlimited = new Set();

  function setupDaily() {
    const today = getTodayKey();
    const idx = seededIndex("career-" + today, CAREER_PLAYERS.length);
    target = CAREER_PLAYERS[idx];
    const s = loadState();
    const saved = s.dailyCareer?.[today];
    if (saved) {
      guesses = saved.guesses || [];
      status = saved.status || "playing";
      hintNat = !!saved.hintNat;
      hintPos = !!saved.hintPos;
    } else {
      guesses = [];
      status = "playing";
      hintNat = false;
      hintPos = false;
    }
    render();
  }

  function setupUnlimited() {
    if (usedUnlimited.size >= CAREER_PLAYERS.length) usedUnlimited.clear();
    const pool = CAREER_PLAYERS.filter(p => !usedUnlimited.has(p.id));
    target = pool[Math.floor(Math.random() * pool.length)];
    usedUnlimited.add(target.id);
    guesses = [];
    status = "playing";
    hintNat = false;
    hintPos = false;
    render();
  }

  function persistDailyIfNeeded() {
    if (mode !== "daily") return;
    const s = loadState();
    s.dailyCareer = s.dailyCareer || {};
    s.dailyCareer[getTodayKey()] = { status, guesses, hintNat, hintPos };
    saveState(s);
  }

  function submitGuess(player) {
    if (status !== "playing") return;
    if (guesses.some(g => g.id === player.id)) {
      showToast(t("careerDup"));
      return;
    }
    const ok = player.id === target.id;
    guesses.push({ id: player.id, ar: player.ar, ok });
    if (ok) {
      status = "win";
      showToast(t("careerCorrectToast", { p: L(target) }));
      recordRoundCompleted("career", { win: true });
    } else if (guesses.length >= MAX_TRIES) {
      status = "loss";
      showToast(t("careerLossToast", { p: L(target) }));
      recordRoundCompleted("career", { loss: true });
    } else {
      showToast(t("careerWrongToast"));
    }
    persistDailyIfNeeded();
    render();
  }

  function getEmojiRow() {
    const arr = [];
    for (let i = 0; i < MAX_TRIES; i++) {
      const g = guesses[i];
      if (!g) arr.push("⬜");
      else arr.push(g.ok ? "🟩" : "🟥");
    }
    return arr.join("");
  }

  function getShareText() {
    const head = mode === "daily" ? t("careerShareDaily", { d: getTodayKey() }) : t("careerShareFree");
    const result = status === "win" ? t("careerShareWin", { n: guesses.length, m: MAX_TRIES }) : t("careerShareLoss", { m: MAX_TRIES });
    return t("careerShareText", { head, result, row: getEmojiRow(), url: getSiteUrl() });
  }

  function render() {
    const natMeta = NATIONS[getEffectiveNat(target)] || { emoji: "🌍", ar: "دولي", en: "International" };
    const altName = isEn() ? "" : ` (${target.en})`;
    const guessName = (g) => { const p = PLAYERS.find(x => x.id === g.id); return p ? L(p) : g.ar; };
    root.innerHTML = `
      <div class="panel view-enter">
        <div class="career-meta">
          <div class="mode-tabs">
            <button type="button" class="mode-tab ${mode === "daily" ? "active" : ""}" data-cmode="daily">${t("careerDailyTab")}</button>
            <button type="button" class="mode-tab ${mode === "unlimited" ? "active" : ""}" data-cmode="unlimited">${t("careerFreeTab")}</button>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="text-muted" style="font-size:12.5px;">${t("careerTries", { n: guesses.length, m: MAX_TRIES })}</span>
            <div class="attempts-dots" aria-label="${t("careerTriesLabel")}">
              ${Array.from({ length: MAX_TRIES }).map((_, i) => {
                const g = guesses[i];
                return `<span class="attempt-dot ${g ? (g.ok ? "win" : "wrong") : ""}"></span>`;
              }).join("")}
            </div>
          </div>
        </div>

        <h3 style="font-size:17px;font-weight:900;margin-bottom:4px;">${t("careerWho")}</h3>
        <p class="text-muted">${mode === "daily" ? t("careerDailySub", { d: getTodayKey() }) : t("careerFreeSub")}</p>

        <div class="career-timeline">
          ${target.career.map((step, i) => `
            <div class="career-step" style="animation-delay:${i * 45}ms">
              <div class="club-info">
                <span class="num">${i + 1}</span>
                <span class="club-name">${clubName(step.club)}</span>
              </div>
              <span class="years">${yearsText(step.years)}</span>
            </div>
          `).join("")}
        </div>

        <div class="hints-row">
          ${hintNat
            ? `<span class="hint-chip">${t("careerNatHint", { flag: natMeta.emoji, nat: L(natMeta) })}</span>`
            : (status === "playing" && guesses.length >= 1
                ? `<button type="button" class="btn btn-ghost btn-sm" id="btnHintNat">${t("careerNatBtn")}</button>`
                : "")}
          ${hintPos
            ? `<span class="hint-chip">${t("careerPosHint", { pos: positionName(target.pos) })}</span>`
            : (status === "playing" && guesses.length >= 2
                ? `<button type="button" class="btn btn-ghost btn-sm" id="btnHintPos">${t("careerPosBtn")}</button>`
                : "")}
        </div>

        ${status === "playing" ? `
          <div class="ac-wrap">
            <input type="text" id="careerInput" class="ac-input" placeholder="${t("careerPlaceholder")}" autocomplete="off" />
            <ul class="ac-list hidden" id="careerAcList"></ul>
          </div>
        ` : `
          <div class="explain-box ${status === "win" ? "ok" : "bad"}">
            ${status === "win"
              ? t("careerWinBox", { p: L(target), alt: altName, n: guesses.length, tries: guesses.length === 1 ? "guess" : "guesses" })
              : t("careerLossBox", { p: L(target), alt: altName, flag: natMeta.emoji, pos: positionName(target.pos) })}
          </div>
          <div class="row-center mt-12">
            ${mode === "unlimited"
              ? `<button type="button" class="btn btn-primary" id="btnNextCareer">${t("careerNext")}</button>`
              : `<button type="button" class="btn btn-primary" id="btnSwitchUnlimited">${t("careerSwitchFree")}</button>`}
          </div>
        `}

        ${guesses.length ? `
          <div class="guesses-history">
            ${guesses.map(g => `<span class="guess-tag ${g.ok ? "ok" : ""}">${g.ok ? "✓" : "✕"} ${guessName(g)}</span>`).join("")}
          </div>
        ` : ""}

        <div id="careerShareMount"></div>
      </div>
    `;

    root.querySelectorAll("[data-cmode]").forEach(btn => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.cmode;
        if (mode === "daily") setupDaily();
        else setupUnlimited();
      });
    });

    root.querySelector("#btnHintNat")?.addEventListener("click", () => { hintNat = true; persistDailyIfNeeded(); render(); });
    root.querySelector("#btnHintPos")?.addEventListener("click", () => { hintPos = true; persistDailyIfNeeded(); render(); });
    root.querySelector("#btnNextCareer")?.addEventListener("click", () => setupUnlimited());
    root.querySelector("#btnSwitchUnlimited")?.addEventListener("click", () => { mode = "unlimited"; setupUnlimited(); });

    if (status === "playing") {
      attachAutocomplete(root.querySelector("#careerInput"), root.querySelector("#careerAcList"), PLAYERS, submitGuess);
    } else {
      root.querySelector("#careerShareMount").appendChild(renderShareBox(getShareText()));
    }
  }

  setupDaily();
  return onLangChange(() => render());
}
