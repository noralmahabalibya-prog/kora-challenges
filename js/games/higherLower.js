import { HL_CATEGORIES } from "../data/higherLower.js";
import { t, L, onLangChange, hlCat, hlNote } from "../i18n.js";
import { getSiteUrl, loadState, recordRoundCompleted, renderShareBox, showToast } from "../utils.js";

export function mountHigherLower(root) {
  let catKey = "goals";
  let left = null;
  let right = null;
  let streak = 0;
  let revealed = false;
  let lastResult = null; // "ok" | "bad"
  let gameOver = false;
  let recent = new Set();

  function pickDistinctPair(baseLeft = null) {
    const items = HL_CATEGORIES[catKey].items;
    const first = baseLeft || items[Math.floor(Math.random() * items.length)];
    let candidates = items.filter(it => it.ar !== first.ar && it.value !== first.value && !recent.has(it.ar));
    if (!candidates.length) {
      recent.clear();
      candidates = items.filter(it => it.ar !== first.ar && it.value !== first.value);
    }
    const second = candidates[Math.floor(Math.random() * candidates.length)];
    recent.add(first.ar);
    return [first, second];
  }

  function start(nextCat = catKey) {
    catKey = nextCat;
    streak = 0;
    revealed = false;
    lastResult = null;
    gameOver = false;
    recent.clear();
    [left, right] = pickDistinctPair(null);
    render();
  }

  function guess(choice) { // "higher" | "lower"
    if (revealed || gameOver) return;
    revealed = true;
    const isHigher = right.value > left.value;
    const ok = (choice === "higher" && isHigher) || (choice === "lower" && !isHigher);
    if (ok) {
      lastResult = "ok";
      streak += 1;
      showToast(t("hlCorrectToast", { n: streak }));
      render();
      setTimeout(() => {
        if (!document.body.contains(root) || gameOver) return;
        const [newL, newR] = pickDistinctPair(right);
        left = newL;
        right = newR;
        revealed = false;
        lastResult = null;
        render();
      }, 1050);
    } else {
      lastResult = "bad";
      gameOver = true;
      recordRoundCompleted("hl", { streak });
      showToast(t("hlOverToast"));
      render();
    }
  }

  function getShareText() {
    const cat = HL_CATEGORIES[catKey];
    const best = Math.max(streak, loadState().hlBest || 0);
    return t("hlShareText", { cat: hlCat(cat, "short"), n: streak, b: best, url: getSiteUrl() });
  }

  function render() {
    const cat = HL_CATEGORIES[catKey];
    const best = Math.max(streak, loadState().hlBest || 0);

    root.innerHTML = `
      <div class="panel view-enter">
        <div class="row-between" style="margin-bottom:14px;">
          <div class="mode-tabs">
            ${Object.values(HL_CATEGORIES).map(c => `
              <button type="button" class="mode-tab ${catKey === c.id ? "active" : ""}" data-hl="${c.id}">${c.emoji} ${hlCat(c, "short")}</button>
            `).join("")}
          </div>
          <div style="display:flex;gap:8px;">
            <span class="pill-stat gold">🔥 ${streak}</span>
            <span class="pill-stat">🏆 ${best}</span>
          </div>
        </div>

        <h3 style="text-align:center;font-size:18px;font-weight:900;margin-bottom:4px;">${hlCat(cat, "title")}</h3>
        <p class="text-muted" style="text-align:center;">${t("hlPrompt")}</p>

        <div class="hl-arena">
          <div class="hl-card">
            <div class="avatar-flag">${left.flag}</div>
            <div class="p-name">${L(left)}</div>
            <div class="p-sub">${hlNote(left)}</div>
            <div class="p-stat">${left.value}</div>
            <div class="p-stat-label">${hlCat(cat, "unit")}</div>
          </div>

          <div class="hl-vs">${t("hlVs")}</div>

          <div class="hl-card" style="${revealed ? (lastResult === "ok" ? "border-color:#34d399;" : "border-color:#ef4444;") : ""}">
            <div class="avatar-flag">${right.flag}</div>
            <div class="p-name">${L(right)}</div>
            <div class="p-sub">${hlNote(right)}</div>
            ${revealed ? `
              <div class="p-stat" style="color:${lastResult === "ok" ? "#34d399" : "#f87171"}">${right.value}</div>
              <div class="p-stat-label">${hlCat(cat, "unit")}</div>
            ` : `
              <div class="hl-choice-btns">
                <button type="button" class="btn btn-primary" id="hlHigher">${t("hlHigher")}</button>
                <button type="button" class="btn btn-gold" id="hlLower">${t("hlLower")}</button>
              </div>
            `}
          </div>
        </div>

        <div class="hl-feedback ${lastResult === "ok" ? "text-emerald" : lastResult === "bad" ? "" : "text-muted"}" style="${lastResult === "bad" ? "color:#fca5a5" : ""}">
          ${revealed && lastResult === "ok" ? t("hlNextSoon") : ""}
          ${gameOver ? t("hlOver", { n: streak, p: L(right), v: right.value, unit: hlCat(cat, "unit") }) : ""}
        </div>

        ${gameOver ? `
          <div class="row-center mt-12">
            <button type="button" class="btn btn-primary" id="hlRestart">${t("hlRestart")}</button>
          </div>
          <div id="hlShareMount"></div>
        ` : ""}
      </div>
    `;

    root.querySelectorAll("[data-hl]").forEach(btn => {
      btn.addEventListener("click", () => start(btn.dataset.hl));
    });
    root.querySelector("#hlHigher")?.addEventListener("click", () => guess("higher"));
    root.querySelector("#hlLower")?.addEventListener("click", () => guess("lower"));
    root.querySelector("#hlRestart")?.addEventListener("click", () => start(catKey));
    if (gameOver) {
      root.querySelector("#hlShareMount").appendChild(renderShareBox(getShareText()));
    }
  }

  start("goals");
  return onLangChange(() => render());
}
