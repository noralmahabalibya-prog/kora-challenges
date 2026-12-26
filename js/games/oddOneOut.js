import { ODD_ONE_OUT_ROUNDS } from "../data/oddOneOut.js";
import { getSiteUrl, loadState, recordRoundCompleted, renderShareBox, showToast, shuffle } from "../utils.js";

const SESSION_LEN = 10;

export function mountOddOneOut(root) {
  let deck = shuffle(ODD_ONE_OUT_ROUNDS).slice(0, SESSION_LEN);
  let idx = 0;
  let score = 0;
  let streak = 0;
  let maxStreak = 0;
  let picked = null; // display index clicked
  let shuffledOrder = []; // maps display slot -> original index
  let finished = false;
  let emojis = [];

  function prepareRound() {
    picked = null;
    shuffledOrder = shuffle([0, 1, 2, 3]);
  }

  function startSession() {
    deck = shuffle(ODD_ONE_OUT_ROUNDS).slice(0, SESSION_LEN);
    idx = 0;
    score = 0;
    streak = 0;
    maxStreak = 0;
    finished = false;
    emojis = [];
    prepareRound();
    render();
  }

  function pickOption(displayIdx) {
    if (picked !== null || finished) return;
    picked = displayIdx;
    const round = deck[idx];
    const origIdx = shuffledOrder[displayIdx];
    const isCorrect = origIdx === round.oddIndex;
    if (isCorrect) {
      score += 1;
      streak += 1;
      if (streak > maxStreak) maxStreak = streak;
      emojis.push("🟩");
      showToast("دقيق! اكتشفت اللاعب الدخيل ✅");
    } else {
      streak = 0;
      emojis.push("🟥");
      showToast("إجابة خاطئة! ❌");
    }
    render();
  }

  function nextRound() {
    if (idx + 1 >= deck.length) {
      finished = true;
      recordRoundCompleted("ooo", { streak: maxStreak });
      render();
    } else {
      idx += 1;
      prepareRound();
      render();
    }
  }

  function getShareText() {
    return `🕵️ من اللاعب الدخيل؟\nحصلت على ${score}/${deck.length} (أفضل سلسلة: ${maxStreak})\n${emojis.join("")}\n\nاختبر عينك الكروية 👇\n${getSiteUrl()}\n@Alaadin32`;
  }

  function render() {
    const best = loadState().oooBest || 0;
    if (finished) {
      root.innerHTML = `
        <div class="panel view-enter" style="text-align:center;">
          <div style="font-size:48px;margin-bottom:6px;">${score >= 8 ? "🏆" : score >= 5 ? "👏" : "😅"}</div>
          <h3 style="font-size:24px;font-weight:900;">نتيجتك: ${score} من ${deck.length}</h3>
          <p class="text-muted mt-12">أفضل سلسلة في الجولة: <strong class="text-gold">${maxStreak}</strong> • أفضل رقم شخصي: <strong class="text-emerald">${best}</strong></p>
          <div style="font-size:20px;margin:14px 0;">${emojis.join("")}</div>
          <div class="row-center">
            <button type="button" class="btn btn-primary" id="oooRestart">جولة جديدة (10 أسئلة) ↻</button>
          </div>
          <div id="oooShareMount"></div>
        </div>
      `;
      root.querySelector("#oooRestart").addEventListener("click", startSession);
      root.querySelector("#oooShareMount").appendChild(renderShareBox(getShareText()));
      return;
    }

    const round = deck[idx];
    const origPicked = picked !== null ? shuffledOrder[picked] : null;
    const correctDisplay = shuffledOrder.indexOf(round.oddIndex);

    root.innerHTML = `
      <div class="panel view-enter">
        <div class="row-between" style="margin-bottom:10px;">
          <span class="pill-stat">السؤال ${idx + 1} / ${deck.length}</span>
          <div style="display:flex;gap:8px;">
            <span class="pill-stat gold">🔥 ${streak}</span>
            <span class="pill-stat">✅ ${score}</span>
          </div>
        </div>

        <h3 style="font-size:19px;font-weight:900;text-align:center;margin-top:6px;">من هو اللاعب الدخيل بين الأربعة؟</h3>
        <p class="text-muted" style="text-align:center;">3 لاعبين يجمعهم رابط كروي واحد وواحد مختلف!</p>

        <div class="ooo-grid">
          ${shuffledOrder.map((origIdx, dispIdx) => {
            const p = round.players[origIdx];
            let cls = "ooo-card";
            if (picked !== null) {
              if (dispIdx === correctDisplay) cls += " correct";
              else if (dispIdx === picked) cls += " wrong";
              else cls += " dim";
            }
            return `
              <button type="button" class="${cls}" data-di="${dispIdx}" ${picked !== null ? "disabled" : ""}>
                <span class="flag">${p.flag}</span>
                <span class="name">${p.ar}</span>
                <span class="en-sub">${p.en}</span>
              </button>
            `;
          }).join("")}
        </div>

        ${picked !== null ? `
          <div class="explain-box ${origPicked === round.oddIndex ? "ok" : "bad"}">
            <strong>${origPicked === round.oddIndex ? "✅ أحسنت!" : "❌ إجابة خاطئة!"}</strong> ${round.explain}
          </div>
          <div class="row-center mt-12">
            <button type="button" class="btn btn-primary" id="oooNext">${idx + 1 >= deck.length ? "عرض النتيجة النهائية 🏆" : "السؤال التالي ←"}</button>
          </div>
        ` : ""}
      </div>
    `;

    root.querySelectorAll("[data-di]").forEach(btn => {
      btn.addEventListener("click", () => pickOption(Number(btn.dataset.di)));
    });
    root.querySelector("#oooNext")?.addEventListener("click", nextRound);
  }

  prepareRound();
  render();
}
