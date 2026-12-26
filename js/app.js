import { loadState, updateTopbarStats } from "./utils.js";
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
    emoji: "🎯",
    title: "إكس أو كورة",
    tag: "لاعبان / كمبيوتر",
    tagClass: "emerald",
    desc: "شبكة 3×3 بين الأندية والمنتخبات — اكتب لاعباً يحقق الشرطين معاً واهزم صديقك أو الكمبيوتر!",
    meta: `${TTT_BOARDS.length} لوحة مضمونة الحل`,
    mount: mountTicTacToe,
  },
  {
    key: "career",
    emoji: "🛤️",
    title: "خمّن اللاعب من مسيرته",
    tag: "تحدي يومي + حر",
    tagClass: "",
    desc: "شاهد الأندية بالترتيب الزمني وحاول معرفة اللاعب في 5 محاولات، وشارك نتيجتك بدون حرق!",
    meta: "تحدي يومي يتجدد تلقائياً",
    mount: mountCareerPath,
  },
  {
    key: "xi",
    emoji: "📋",
    title: "التشكيلة الناقصة",
    tag: "90 ثانية",
    tagClass: "emerald",
    desc: "نهائيات دوري الأبطال والمونديال على الملعب الأخضر — أكمل اللاعبين المخفيين قبل نفاد الوقت!",
    meta: `${MATCHES.length} مباراة تاريخية`,
    mount: mountMissingXI,
  },
  {
    key: "ooo",
    emoji: "🕵️",
    title: "من اللاعب الدخيل؟",
    tag: "10 جولات سريعة",
    tagClass: "",
    desc: "4 لاعبين، 3 يجمعهم رابط كروي واحد وواحد دخيل — اكتشف المختلف مع الشرح الكامل!",
    meta: `${ODD_ONE_OUT_ROUNDS.length} سؤال موثّق`,
    mount: mountOddOneOut,
  },
  {
    key: "hl",
    emoji: "⬆️⬇️",
    title: "أعلى أم أقل",
    tag: "لعبة السلاسل",
    tagClass: "emerald",
    desc: "قارن بين النجوم في الأهداف الرسمية، المباريات الدولية، وألقاب الأبطال وحطّم رقمك القياسي!",
    meta: "3 تصنيفات موثّقة",
    mount: mountHigherLower,
  },
];

let cleanupFn = null;
const root = document.getElementById("appRoot");

function clearCleanup() {
  if (typeof cleanupFn === "function") {
    try { cleanupFn(); } catch {}
    cleanupFn = null;
  }
}

function renderHome() {
  clearCleanup();
  const s = loadState();
  root.innerHTML = `
    <div class="view-enter">
      <section class="hero">
        <span class="hero-badge">⚡ 5 تحديات كروية • مجانية بدون تسجيل</span>
        <h1>تحديات الكورة</h1>
        <p>اختبر ذاكرتك الكروية في 5 ألعاب سريعة وتنافسية، حطّم أرقامك القياسية، وشارك نتيجتك مباشرة مع أصدقائك على X!</p>
      </section>

      <section class="games-grid" aria-label="قائمة الألعاب">
        ${GAMES.map(g => `
          <button type="button" class="game-card" data-open="${g.key}">
            <div class="game-card-top">
              <span class="game-emoji">${g.emoji}</span>
              <span class="game-tag ${g.tagClass}">${g.tag}</span>
            </div>
            <h3>${g.title}</h3>
            <p>${g.desc}</p>
            <div class="game-card-foot">
              <span>${g.meta}</span>
              <span>العب الآن ←</span>
            </div>
          </button>
        `).join("")}
      </section>

      <div class="home-summary">
        <span class="mini-chip">👥 ${PLAYERS.length}+ لاعب في القاعدة</span>
        <span class="mini-chip">🏟️ ${MATCHES.length} نهائي تاريخي</span>
        <span class="mini-chip">🎮 جولاتك: ${s.roundsCompleted || 0}</span>
        <span class="mini-chip">🔥 أفضل سلسلة: ${s.bestStreak || 0}</span>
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
  root.innerHTML = `
    <div class="view-enter">
      <div class="game-header">
        <div class="game-title-wrap">
          <span class="game-emoji" style="width:44px;height:44px;font-size:22px;">${g.emoji}</span>
          <div>
            <h2>${g.title}</h2>
            <p>${g.tag}</p>
          </div>
        </div>
        <button type="button" class="btn-back" id="btnBackHome">الرئيسية →</button>
      </div>
      <div id="gameMount"></div>
    </div>
  `;
  root.querySelector("#btnBackHome").addEventListener("click", () => {
    history.replaceState(null, "", location.pathname);
    renderHome();
  });
  const ret = g.mount(root.querySelector("#gameMount"));
  if (typeof ret === "function") cleanupFn = ret;
  try { history.replaceState(null, "", "#" + key); } catch {}
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Wire header home & Telegram modal
document.getElementById("btnHome").addEventListener("click", () => {
  try { history.replaceState(null, "", location.pathname); } catch {}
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
