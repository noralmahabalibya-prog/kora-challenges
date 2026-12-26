import { MATCHES } from "../data/matches.js";
import { PLAYERS } from "../data/players.js";
import { t, L, isEn, onLangChange, matchTitle, matchSubtitle, slotLabel } from "../i18n.js";
import { attachAutocomplete, getSiteUrl, recordRoundCompleted, renderShareBox, showToast } from "../utils.js";

export function mountMissingXI(root) {
  let matchIdx = 0;
  let match = MATCHES[matchIdx];
  let solved = new Set();
  let selectedId = null;
  let timeLeft = 90;
  let timer = null;
  let status = "playing"; // "playing" | "win" | "timeout"

  function hiddenSlots() {
    return match.lineup.filter(s => s.hidden);
  }

  function stopTimer() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function startMatch(idx) {
    stopTimer();
    matchIdx = idx;
    match = MATCHES[matchIdx];
    solved = new Set();
    const h = hiddenSlots();
    selectedId = h.length ? h[0].id : null;
    timeLeft = 90;
    status = "playing";
    render();
    timer = setInterval(() => {
      if (!document.body.contains(root)) { stopTimer(); return; }
      timeLeft -= 1;
      const tb = root.querySelector("#xiTimer");
      if (tb) {
        tb.textContent = t("xiSeconds", { n: timeLeft });
        tb.classList.toggle("danger", timeLeft <= 15);
      }
      if (timeLeft <= 0) {
        stopTimer();
        status = "timeout";
        selectedId = null;
        showToast(t("xiTimeoutToast"));
        recordRoundCompleted("xi", { win: false });
        render();
      }
    }, 1000);
  }

  function handleGuess(player) {
    if (status !== "playing" || !selectedId) return;
    if (player.id === selectedId) {
      solved.add(selectedId);
      showToast(t("xiCorrectToast", { p: L(player) }));
      const remaining = hiddenSlots().filter(s => !solved.has(s.id));
      if (!remaining.length) {
        stopTimer();
        status = "win";
        selectedId = null;
        recordRoundCompleted("xi", { win: true });
        showToast(t("xiDoneToast"));
      } else {
        selectedId = remaining[0].id;
      }
      render();
      if (status === "playing") setTimeout(() => root.querySelector("#xiSearch")?.focus(), 40);
    } else {
      showToast(t("xiWrongToast", { p: L(player) }));
      const inp = root.querySelector("#xiSearch");
      if (inp) { inp.value = ""; inp.focus(); }
    }
  }

  function getShareText() {
    const total = hiddenSlots().length;
    const ok = solved.size;
    const dots = "🟩".repeat(ok) + "🟥".repeat(total - ok);
    return t("xiShareText", { title: matchTitle(match), ok, total, s: 90 - timeLeft, icon: status === "win" ? "🏆" : "⏰", dots, url: getSiteUrl() });
  }

  function render() {
    const totalHidden = hiddenSlots().length;
    const activeSlot = match.lineup.find(s => s.id === selectedId);
    root.innerHTML = `
      <div class="panel view-enter">
        <div class="match-selector" role="tablist" aria-label="${t("xiChooseMatch")}">
          ${MATCHES.map((m, i) => `
            <button type="button" class="match-pill ${i === matchIdx ? "active" : ""}" data-mi="${i}">${matchTitle(m)}</button>
          `).join("")}
        </div>

        <div class="pitch-meta">
          <div>
            <h3 style="font-size:17px;font-weight:900;">${matchTitle(match)}</h3>
            <p class="text-muted">${matchSubtitle(match)} • ${t("xiFormation", { f: match.formation })}</p>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="pill-stat gold">✅ ${solved.size}/${totalHidden}</span>
            <span class="timer-badge ${timeLeft <= 15 ? "danger" : ""}" id="xiTimer">${t("xiSeconds", { n: timeLeft })}</span>
          </div>
        </div>

        <div class="football-pitch" aria-label="${t("xiPitch")}">
          <div class="pitch-line-mid"></div>
          <div class="pitch-circle"></div>
          <div class="pitch-box-top"></div>
          <div class="pitch-box-bot"></div>
          ${match.lineup.map(s => {
            const isMissing = s.hidden;
            const isSolved = solved.has(s.id);
            const isMissed = status === "timeout" && isMissing && !isSolved;
            const isSelected = s.id === selectedId;
            const cls = [
              "xi-slot",
              isMissing && !isSolved && !isMissed ? "missing" : "",
              isSolved ? "solved" : "",
              isMissed ? "missed" : "",
              isSelected ? "selected" : "",
            ].filter(Boolean).join(" ");
            const jersey = (isMissing && !isSolved && !isMissed) ? "?" : s.num;
            const name = (isMissing && !isSolved && !isMissed) ? `#${s.num} ${isEn() ? "?" : "؟"}` : slotLabel(s);
            return `
              <button type="button" class="${cls}" style="left:${s.x}%;top:${s.y}%;" data-sid="${s.id}" ${(!isMissing || isSolved || status !== "playing") ? "disabled" : ""}>
                <span class="xi-jersey">${jersey}</span>
                <span class="xi-name">${name}</span>
              </button>
            `;
          }).join("")}
        </div>

        ${status === "playing" && activeSlot ? `
          <div class="mt-16">
            <p class="text-muted" style="margin-bottom:8px;text-align:center;">
              ${t("xiPrompt", { n: activeSlot.num })}
            </p>
            <div class="ac-wrap" style="max-width:440px;margin:0 auto;">
              <input type="text" id="xiSearch" class="ac-input" placeholder="${t("xiPlaceholder")}" autocomplete="off" />
              <ul class="ac-list hidden" id="xiAcList"></ul>
            </div>
            <div class="row-center mt-12">
              <button type="button" class="btn btn-ghost btn-sm" id="xiGiveUp">${t("xiGiveUp")}</button>
            </div>
          </div>
        ` : `
          <div class="explain-box ${status === "win" ? "ok" : "bad"} mt-16">
            ${status === "win"
              ? t("xiWinBox", { n: solved.size, m: totalHidden, s: timeLeft })
               : t("xiLoseBox", { n: solved.size, m: totalHidden })}
          </div>
          <div class="row-center mt-12">
            <button type="button" class="btn btn-primary" id="xiNext">${t("xiNext")}</button>
          </div>
        `}

        <div id="xiShareMount"></div>
      </div>
    `;

    root.querySelectorAll("[data-mi]").forEach(btn => {
      btn.addEventListener("click", () => startMatch(Number(btn.dataset.mi)));
    });
    root.querySelectorAll("[data-sid]").forEach(btn => {
      btn.addEventListener("click", () => {
        selectedId = btn.dataset.sid;
        render();
        setTimeout(() => root.querySelector("#xiSearch")?.focus(), 40);
      });
    });
    root.querySelector("#xiGiveUp")?.addEventListener("click", () => {
      stopTimer();
      status = "timeout";
      selectedId = null;
      recordRoundCompleted("xi", { win: false });
      render();
    });
    root.querySelector("#xiNext")?.addEventListener("click", () => startMatch((matchIdx + 1) % MATCHES.length));

    if (status === "playing" && activeSlot) {
      attachAutocomplete(root.querySelector("#xiSearch"), root.querySelector("#xiAcList"), PLAYERS, handleGuess);
    } else {
      root.querySelector("#xiShareMount").appendChild(renderShareBox(getShareText()));
    }
  }

  startMatch(0);
  const offLang = onLangChange(() => render());
  return () => { stopTimer(); offLang(); };
}
