import { PLAYERS, TTT_BOARDS, getAxisMeta, getValidPlayersForCell } from "../data/players.js";
import { t, L, isEn, onLangChange, boardName, axisLabel } from "../i18n.js";
import { attachAutocomplete, getSiteUrl, recordRoundCompleted, renderShareBox, showToast, shuffle } from "../utils.js";

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function mountTicTacToe(root) {
  let mode = "ai"; // "ai" | "pvp"
  let boardIdx = Math.floor(Math.random() * TTT_BOARDS.length);
  let board = TTT_BOARDS[boardIdx];
  let cells = Array(9).fill(null); // { owner: "X"|"O", player }
  let usedIds = new Set();
  let turn = "X"; // X = اللاعب 1, O = اللاعب 2 أو الكمبيوتر
  let winner = null; // "X" | "O" | "DRAW" | null
  let winLine = [];
  let activeCell = null;
  let aiThinking = false;
  let wrongMsg = null; // { key, player } — formatted at render time so it follows the language

  function checkEnd() {
    for (const line of WIN_LINES) {
      const [a, b, c] = line;
      if (cells[a] && cells[b] && cells[c] && cells[a].owner === cells[b].owner && cells[b].owner === cells[c].owner) {
        winner = cells[a].owner;
        winLine = line;
        return;
      }
    }
    if (cells.every(Boolean)) winner = "DRAW";
  }

  function finishRoundIfNeeded() {
    if (!winner) return;
    const isWin = winner === "X" || (mode === "pvp" && winner === "O");
    recordRoundCompleted("ttt", { win: winner === "X" });
    if (winner === "DRAW") showToast(t("tttDrawToast"));
    else if (mode === "ai") showToast(winner === "X" ? t("tttWinAiToast") : t("tttLoseAiToast"));
    else showToast(t("tttPvpWinToast", { p: winner === "X" ? t("tttP1") : t("tttP2") }));
  }

  function aiChooseCell() {
    const empties = [];
    for (let i = 0; i < 9; i++) {
      if (!cells[i]) empties.push(i);
    }
    if (!empties.length) return null;

    // 1. Win if possible
    for (const idx of empties) {
      const r = Math.floor(idx / 3), c = idx % 3;
      const cand = getValidPlayersForCell(board.rows[r], board.cols[c]).filter(p => !usedIds.has(p.id));
      if (!cand.length) continue;
      cells[idx] = { owner: "O", player: cand[0] };
      const won = WIN_LINES.some(([a, b, d]) => cells[a]?.owner === "O" && cells[b]?.owner === "O" && cells[d]?.owner === "O");
      cells[idx] = null;
      if (won) return { idx, player: shuffle(cand)[0] };
    }
    // 2. Block X from winning
    for (const idx of empties) {
      const r = Math.floor(idx / 3), c = idx % 3;
      const cand = getValidPlayersForCell(board.rows[r], board.cols[c]).filter(p => !usedIds.has(p.id));
      if (!cand.length) continue;
      cells[idx] = { owner: "X", player: cand[0] };
      const wouldWin = WIN_LINES.some(([a, b, d]) => cells[a]?.owner === "X" && cells[b]?.owner === "X" && cells[d]?.owner === "X");
      cells[idx] = null;
      if (wouldWin) return { idx, player: shuffle(cand)[0] };
    }
    // 3. Prefer center then corners then random
    const order = [4, 0, 2, 6, 8, 1, 3, 5, 7];
    for (const idx of order) {
      if (cells[idx]) continue;
      const r = Math.floor(idx / 3), c = idx % 3;
      const cand = getValidPlayersForCell(board.rows[r], board.cols[c]).filter(p => !usedIds.has(p.id));
      if (cand.length) return { idx, player: shuffle(cand)[0] };
    }
    return null;
  }

  function runAiTurn() {
    if (winner || mode !== "ai" || turn !== "O") return;
    aiThinking = true;
    render();
    setTimeout(() => {
      const move = aiChooseCell();
      aiThinking = false;
      if (!move) {
        winner = "DRAW";
        finishRoundIfNeeded();
        render();
        return;
      }
      cells[move.idx] = { owner: "O", player: move.player };
      usedIds.add(move.player.id);
      checkEnd();
      if (winner) finishRoundIfNeeded();
      else turn = "X";
      render();
    }, 650);
  }

  function newGame(nextBoard = false) {
    if (nextBoard) {
      boardIdx = (boardIdx + 1) % TTT_BOARDS.length;
      board = TTT_BOARDS[boardIdx];
    }
    cells = Array(9).fill(null);
    usedIds = new Set();
    turn = "X";
    winner = null;
    winLine = [];
    activeCell = null;
    aiThinking = false;
    wrongMsg = null;
    render();
  }

  function submitGuess(player) {
    if (activeCell === null || winner) return;
    const r = Math.floor(activeCell / 3), c = activeCell % 3;
    const valid = getValidPlayersForCell(board.rows[r], board.cols[c]);
    if (usedIds.has(player.id)) {
      wrongMsg = { key: "tttUsed", player };
      renderModalError();
      return;
    }
    if (valid.some(v => v.id === player.id)) {
      cells[activeCell] = { owner: turn, player };
      usedIds.add(player.id);
      activeCell = null;
      wrongMsg = "";
      checkEnd();
      if (winner) {
        finishRoundIfNeeded();
        render();
      } else {
        turn = turn === "X" ? "O" : "X";
        render();
        if (mode === "ai" && turn === "O") runAiTurn();
      }
    } else {
      wrongMsg = { key: "tttWrong", player };
      showToast(t("tttWrongToast"));
      activeCell = null;
      turn = turn === "X" ? "O" : "X";
      render();
      if (mode === "ai" && turn === "O") runAiTurn();
    }
  }

  function renderModalError() {
    const err = root.querySelector("#tttModalErr");
    if (err) err.textContent = wrongMsg ? t(wrongMsg.key, { p: L(wrongMsg.player) }) : "";
  }

  function renderShareText() {
    const gridEmoji = [0, 3, 6].map(r =>
      [0, 1, 2].map(c => {
        const cell = cells[r + c];
        if (!cell) return "⬜";
        return cell.owner === "X" ? "🟩" : "🟨";
      }).join("")
    ).join("\n");
    const outcome = winner === "DRAW"
      ? t("tttShareDraw")
      : winner === "X"
        ? (mode === "ai" ? t("tttShareWinAi") : t("tttShareP1"))
        : (mode === "ai" ? t("tttShareLoseAi") : t("tttShareP2"));
    return t("tttShareText", { board: boardName(board), outcome, grid: gridEmoji, url: getSiteUrl() });
  }

  function render() {
    const turnText = winner
      ? (winner === "DRAW" ? t("tttDraw") : winner === "X" ? t("tttP1Wins") : (mode === "ai" ? t("tttAiWins") : t("tttP2Wins")))
      : aiThinking
        ? t("tttAiThinking")
        : turn === "X"
          ? t("tttP1Turn")
          : (mode === "ai" ? t("tttAiTurn") : t("tttP2Turn"));

    root.innerHTML = `
      <div class="panel view-enter">
        <div class="ttt-status-bar">
          <div class="mode-tabs" role="tablist" aria-label="${t("tttModeLabel")}">
            <button type="button" class="mode-tab ${mode === "ai" ? "active" : ""}" data-mode="ai">${t("tttVsAi")}</button>
            <button type="button" class="mode-tab ${mode === "pvp" ? "active" : ""}" data-mode="pvp">${t("tttVsFriend")}</button>
          </div>
          <span class="turn-badge ${turn === "O" ? "p2" : ""}">${turnText}</span>
        </div>

        <div class="row-between" style="margin-bottom:12px;">
          <span class="text-muted">${t("tttBoard")} <strong class="text-gold">${boardName(board)}</strong></span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-ghost btn-sm" id="tttReset">${t("tttReset")}</button>
            <button type="button" class="btn btn-primary btn-sm" id="tttNext">${t("tttNext")}</button>
          </div>
        </div>

        <div class="ttt-board-wrap">
          <div class="ttt-grid" id="tttGrid">
            <div class="ttt-corner" aria-hidden="true">⚽</div>
            ${board.cols.map(c => {
              const m = getAxisMeta(c);
              return `<div class="ttt-header-cell"><span class="em">${m.emoji}</span><span class="lbl">${axisLabel(m, true)}</span></div>`;
            }).join("")}
            ${board.rows.map((rAxis, r) => {
              const rm = getAxisMeta(rAxis);
              const rowHtml = `<div class="ttt-header-cell"><span class="em">${rm.emoji}</span><span class="lbl">${axisLabel(rm, true)}</span></div>`;
              const cellsHtml = [0, 1, 2].map(c => {
                const idx = r * 3 + c;
                const cell = cells[idx];
                const isWin = winLine.includes(idx);
                if (cell) {
                  return `<button type="button" class="ttt-cell filled-${cell.owner.toLowerCase()} ${isWin ? "win-cell" : ""}" disabled>
                    <span class="mark-${cell.owner.toLowerCase()}">${cell.owner}</span>
                    <span class="pname">${L(cell.player)}</span>
                  </button>`;
                }
                return `<button type="button" class="ttt-cell" data-idx="${idx}" ${winner || aiThinking ? "disabled" : ""} aria-label="${t("tttPickAria")}">
                  <span class="plus-hint">+</span>
                </button>`;
              }).join("");
              return rowHtml + cellsHtml;
            }).join("")}
          </div>
        </div>

        <p class="text-muted mt-12" style="text-align:center;">
          ${t("tttHint")}
        </p>

        <div id="tttShareMount"></div>

        ${activeCell !== null ? (() => {
          const r = Math.floor(activeCell / 3), c = activeCell % 3;
          const rm = getAxisMeta(board.rows[r]);
          const cm = getAxisMeta(board.cols[c]);
          const count = getValidPlayersForCell(board.rows[r], board.cols[c]).length;
          return `
            <div class="modal-backdrop" id="tttModal">
              <div class="modal-card">
                <button type="button" class="modal-close" id="tttCloseModal" aria-label="${t("close")}">×</button>
                <h3 style="font-size:19px;font-weight:900;">${t("tttModalTitle")}</h3>
                <div class="ttt-modal-criteria">
                  <span class="criteria-pill">${rm.emoji} ${axisLabel(rm)}</span>
                  <span class="text-gold" style="font-weight:900;">+</span>
                  <span class="criteria-pill">${cm.emoji} ${axisLabel(cm)}</span>
                </div>
                <p class="text-muted" style="margin-bottom:12px;">${t("tttModalCount", { n: count })}</p>
                <div class="ac-wrap">
                  <input type="text" id="tttSearch" class="ac-input" placeholder="${t("tttPlaceholder")}" autocomplete="off" />
                  <ul class="ac-list hidden" id="tttAcList"></ul>
                </div>
                <p id="tttModalErr" style="color:#fca5a5;font-size:13px;font-weight:700;min-height:20px;margin-top:8px;">${wrongMsg ? t(wrongMsg.key, { p: L(wrongMsg.player) }) : ""}</p>
                <button type="button" class="btn btn-ghost btn-sm mt-12" id="tttCancelBtn">${t("tttCancel")}</button>
              </div>
            </div>
          `;
        })() : ""}
      </div>
    `;

    root.querySelectorAll("[data-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.mode;
        newGame(false);
      });
    });
    root.querySelector("#tttReset")?.addEventListener("click", () => newGame(false));
    root.querySelector("#tttNext")?.addEventListener("click", () => newGame(true));

    root.querySelectorAll(".ttt-cell[data-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeCell = Number(btn.dataset.idx);
        wrongMsg = null;
        render();
        setTimeout(() => root.querySelector("#tttSearch")?.focus(), 40);
      });
    });

    if (activeCell !== null) {
      const inp = root.querySelector("#tttSearch");
      const list = root.querySelector("#tttAcList");
      attachAutocomplete(inp, list, PLAYERS, submitGuess);
      root.querySelector("#tttCloseModal")?.addEventListener("click", () => { activeCell = null; render(); });
      root.querySelector("#tttCancelBtn")?.addEventListener("click", () => { activeCell = null; render(); });
      root.querySelector("#tttModal")?.addEventListener("click", (e) => {
        if (e.target.id === "tttModal") { activeCell = null; render(); }
      });
    }

    if (winner) {
      const mount = root.querySelector("#tttShareMount");
      mount.appendChild(renderShareBox(renderShareText()));
    }
  }

  render();
  return onLangChange(() => render());
}
