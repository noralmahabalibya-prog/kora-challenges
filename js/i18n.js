// Bilingual (Arabic / English) support for تحديات الكورة — Kora Challenges
// Default language: Arabic. Priority on load: ?lang=en|ar  >  localStorage  >  Arabic.

const LANG_KEY = "kora_lang";

const STRINGS = {
  ar: {
    docTitle: "تحديات الكورة | 5 ألعاب كروية عربية",
    docDesc: "العب 5 تحديات كروية عربية مجانية بدون تسجيل: إكس أو كورة، خمّن اللاعب من مسيرته، التشكيلة الناقصة، من اللاعب الدخيل؟ وأعلى أم أقل.",
    brandHome: "العودة للرئيسية",
    brandName: "تحديات الكورة",
    brandBy: "بواسطة @Alaadin32",
    statsLabel: "إحصائياتك",
    statRoundsTitle: "الجولات المكتملة",
    statBestTitle: "أفضل سلسلة",
    langToggle: "EN",
    langToggleLabel: "Switch to English",
    tgClose: "إغلاق",
    tgBadge: "📢 قناة تيليجرام",
    tgTitle: "حبيّت التحديات؟ 🔥",
    tgText: 'انضم لقناة <strong>@Alaadin32</strong> على تيليجرام لأخبار كرة القدم اليومية وتحديات وألعاب جديدة أولاً بأول!',
    tgJoin: "اشترك في @Alaadin32 على تيليجرام",
    tgLater: "لاحقاً، كمّل اللعب",
    footerBrand: "⚽ تحديات الكورة — مجانية وسريعة بدون تسجيل",
    footerTg: "تيليجرام",

    heroBadge: "⚡ 5 تحديات كروية • مجانية بدون تسجيل",
    heroTitle: "تحديات الكورة",
    heroText: "اختبر ذاكرتك الكروية في 5 ألعاب سريعة وتنافسية، حطّم أرقامك القياسية، وشارك نتيجتك مباشرة مع أصدقائك على X!",
    gamesList: "قائمة الألعاب",
    playNow: "العب الآن ←",
    chipPlayers: "👥 {n}+ لاعب في القاعدة",
    chipFinals: "🏟️ {n} نهائي تاريخي",
    chipRounds: "🎮 جولاتك: {n}",
    chipBest: "🔥 أفضل سلسلة: {n}",
    backHome: "الرئيسية →",

    "ttt.title": "إكس أو كورة",
    "ttt.tag": "لاعبان / كمبيوتر",
    "ttt.desc": "شبكة 3×3 بين الأندية والمنتخبات — اكتب لاعباً يحقق الشرطين معاً واهزم صديقك أو الكمبيوتر!",
    "ttt.meta": "{n} لوحة مضمونة الحل",
    "career.title": "خمّن اللاعب من مسيرته",
    "career.tag": "تحدي يومي + حر",
    "career.desc": "شاهد الأندية بالترتيب الزمني وحاول معرفة اللاعب في 5 محاولات، وشارك نتيجتك بدون حرق!",
    "career.meta": "تحدي يومي يتجدد تلقائياً",
    "xi.title": "التشكيلة الناقصة",
    "xi.tag": "90 ثانية",
    "xi.desc": "نهائيات دوري الأبطال والمونديال على الملعب الأخضر — أكمل اللاعبين المخفيين قبل نفاد الوقت!",
    "xi.meta": "{n} مباراة تاريخية",
    "ooo.title": "من اللاعب الدخيل؟",
    "ooo.tag": "10 جولات سريعة",
    "ooo.desc": "4 لاعبين، 3 يجمعهم رابط كروي واحد وواحد دخيل — اكتشف المختلف مع الشرح الكامل!",
    "ooo.meta": "{n} سؤال موثّق",
    "hl.title": "أعلى أم أقل",
    "hl.tag": "لعبة السلاسل",
    "hl.desc": "قارن بين النجوم في الأهداف الرسمية، المباريات الدولية، وألقاب الأبطال وحطّم رقمك القياسي!",
    "hl.meta": "3 تصنيفات موثّقة",

    shareTitle: "📤 شارك نتيجتك وتحدَّ أصدقاءك",
    shareX: "شارك نتيجتك على X",
    shareCopy: "📋 نسخ النتيجة",
    copied: "تم نسخ النتيجة! ✅",
    acNone: "لا يوجد لاعب مطابق",
    close: "إغلاق",

    tttModeLabel: "وضع اللعب",
    tttVsAi: "🤖 ضد الكمبيوتر",
    tttVsFriend: "👥 ضد صديق",
    tttDrawToast: "تعادل! 🤝",
    tttWinAiToast: "كفو! فزت على الكمبيوتر 🏆",
    tttLoseAiToast: "فاز الكمبيوتر 🤖 حاول مجدداً",
    tttPvpWinToast: "مبروك فوز {p} 🏆",
    tttP1: "اللاعب 1 (X)",
    tttP2: "اللاعب 2 (O)",
    tttUsed: "{p} استُخدم بالفعل في مربع آخر!",
    tttWrong: "❌ {p} لا يحقق الشرطين معاً — انتقل الدور!",
    tttWrongToast: "إجابة خاطئة! انتقل الدور",
    tttShareDraw: "تعادلنا في إكس أو كورة! 🤝",
    tttShareWinAi: "هزمت الكمبيوتر في إكس أو كورة! 🏆",
    tttShareP1: "فاز اللاعب 1 في إكس أو كورة! 🏆",
    tttShareLoseAi: "الكمبيوتر خطف الفوز في إكس أو كورة! 😅",
    tttShareP2: "فاز اللاعب 2 في إكس أو كورة! 🏆",
    tttShareText: "⚽ إكس أو كورة — {board}\n{outcome}\n\n{grid}\n\nتحدّني هنا 👇\n{url}\n@Alaadin32",
    tttDraw: "🤝 تعادل!",
    tttP1Wins: "🏆 فاز اللاعب 1 (X)",
    tttAiWins: "🤖 فاز الكمبيوتر (O)",
    tttP2Wins: "🏆 فاز اللاعب 2 (O)",
    tttAiThinking: "🤖 الكمبيوتر يفكّر...",
    tttP1Turn: "دور اللاعب 1 (X)",
    tttAiTurn: "دور الكمبيوتر (O)",
    tttP2Turn: "دور اللاعب 2 (O)",
    tttBoard: "اللوحة:",
    tttReset: "إعادة",
    tttNext: "لوحة جديدة ↻",
    tttPickAria: "اختر لاعب",
    tttHint: "💡 اضغط على أي مربع واكتب اسم اللاعب بالعربي أو الإنجليزي (مثل: بنزيما / Benzema).",
    tttModalTitle: "اختر لاعباً يحقق الشرطين",
    tttModalCount: "يوجد أكثر من {n} خيار صحيح في القاعدة",
    tttPlaceholder: "اكتب اسم اللاعب... (مثال: رونالدو / Messi)",
    tttCancel: "إلغاء",

    careerDup: "جرّبت هذا اللاعب بالفعل!",
    careerCorrectToast: "إجابة صحيحة! إنه {p} 🎉",
    careerLossToast: "اللاعب هو {p}",
    careerWrongToast: "خطأ! حاول مرة أخرى",
    careerShareDaily: "تحدي اليوم ({d})",
    careerShareFree: "لعب حر",
    careerShareWin: "عرفته من المحاولة {n}/{m}! 🎯",
    careerShareLoss: "ما عرفته اليوم ({m}/{m}) 😅",
    careerShareText: "🛤️ خمّن اللاعب من مسيرته — {head}\n{result}\n{row}\n\nالعب وجرّب حظك 👇\n{url}\n@Alaadin32",
    careerNatFallback: "دولي",
    careerDailyTab: "📅 تحدي اليوم",
    careerFreeTab: "♾️ لعب حر",
    careerTries: "المحاولات: {n}/{m}",
    careerTriesLabel: "المحاولات",
    careerWho: "من هو هذا اللاعب؟",
    careerDailySub: "نفس اللاعب لجميع الزوار اليوم ({d})",
    careerFreeSub: "لاعب عشوائي جديد في كل جولة",
    careerNatHint: "الجنسية: {flag} {nat}",
    careerNatBtn: "💡 كشف الجنسية",
    careerPosHint: "المركز: {pos}",
    careerPosBtn: "💡 كشف المركز",
    careerPlaceholder: "اكتب اسم اللاعب بالعربي أو الإنجليزي...",
    careerWinBox: "🎉 <strong>ممتاز!</strong> الإجابة الصحيحة هي <strong>{p}</strong>{alt} من المحاولة {n}.",
    careerLossBox: "😅 انتهت المحاولات! اللاعب هو <strong>{p}</strong>{alt} — {flag} {pos}.",
    careerNext: "لاعب جديد ↻",
    careerSwitchFree: "العب وضع اللعب الحر ♾️",

    xiTimeoutToast: "انتهى الوقت! ⏰",
    xiCorrectToast: "صح! {p} ✅",
    xiDoneToast: "أكملت التشكيلة بنجاح! 🏆",
    xiWrongToast: "ليس {p}! حاول مرة أخرى",
    xiShareText: "📋 التشكيلة الناقصة — {title}\n{ok}/{total} في {s} ثانية {icon}\n{dots}\n\nكمّل التشكيلة بنفسك 👇\n{url}\n@Alaadin32",
    xiChooseMatch: "اختر المباراة",
    xiFormation: "الخطة {f}",
    xiSeconds: "⏱ {n}ث",
    xiPitch: "ملعب التشكيلة",
    xiPrompt: "من هو اللاعب المجهول رقم <strong class=\"text-gold\">#{n}</strong>؟ اضغط على أي مركز أصفر لتبديله",
    xiPlaceholder: "اكتب اسم اللاعب بالعربي أو الإنجليزي...",
    xiGiveUp: "كشف الإجابات",
    xiWinBox: "🏆 <strong>تشكيلة كاملة!</strong> عرفت كل اللاعبين ({n}/{m}) وبقي معك {s} ثانية.",
    xiLoseBox: "⏰ انتهى الوقت! كشفت {n} من أصل {m} لاعبين — راجع الأسماء الحمراء على الملعب.",
    xiNext: "المباراة التالية ↻",

    oooCorrectToast: "دقيق! اكتشفت اللاعب الدخيل ✅",
    oooWrongToast: "إجابة خاطئة! ❌",
    oooShareText: "🕵️ من اللاعب الدخيل؟\nحصلت على {s}/{n} (أفضل سلسلة: {b})\n{emojis}\n\nاختبر عينك الكروية 👇\n{url}\n@Alaadin32",
    oooResult: "نتيجتك: {s} من {n}",
    oooSummary: "أفضل سلسلة في الجولة: <strong class=\"text-gold\">{b}</strong> • أفضل رقم شخصي: <strong class=\"text-emerald\">{p}</strong>",
    oooRestart: "جولة جديدة (10 أسئلة) ↻",
    oooQuestion: "السؤال {i} / {n}",
    oooPrompt: "من هو اللاعب الدخيل بين الأربعة؟",
    oooSub: "3 لاعبين يجمعهم رابط كروي واحد وواحد مختلف!",
    oooWellDone: "✅ أحسنت!",
    oooWrong: "❌ إجابة خاطئة!",
    oooShowFinal: "عرض النتيجة النهائية 🏆",
    oooNext: "السؤال التالي ←",

    hlCorrectToast: "صح! 🔥 سلسلة: {n}",
    hlOverToast: "انتهت السلسلة! 😅",
    hlShareText: "⬆️⬇️ أعلى أم أقل ({cat})\nحققت سلسلة {n} إجابات صحيحة متتالية! 🔥\nأفضل رقم قياسي لي: {b}\n\nتقدر تكسر رقمي؟ 👇\n{url}\n@Alaadin32",
    hlPrompt: "هل رقم اللاعب الثاني أعلى أم أقل من الأول؟",
    hlVs: "ضد",
    hlHigher: "أعلى ⬆️",
    hlLower: "أقل ⬇️",
    hlNextSoon: "✅ إجابة صحيحة! جاري الانتقال للمقارنة التالية...",
    hlOver: "❌ انتهت السلسلة عند {n}! ({p}: {v} {unit})",
    hlRestart: "العب مجدداً ↻",
  },

  en: {
    docTitle: "Kora Challenges | 5 Football Quiz Games",
    docDesc: "Play 5 free football challenges with no sign-up: Football Tic-Tac-Toe, Guess the Player by Career, Missing XI, Find the Impostor and Higher or Lower.",
    brandHome: "Back to home",
    brandName: "Kora Challenges",
    brandBy: "by @Alaadin32",
    statsLabel: "Your stats",
    statRoundsTitle: "Rounds completed",
    statBestTitle: "Best streak",
    langToggle: "عربي",
    langToggleLabel: "التبديل إلى العربية",
    tgClose: "Close",
    tgBadge: "📢 Telegram Channel",
    tgTitle: "Enjoying the challenges? 🔥",
    tgText: 'Join <strong>@Alaadin32</strong> on Telegram for daily football news and new challenges and games as soon as they drop!',
    tgJoin: "Follow @Alaadin32 on Telegram",
    tgLater: "Later, keep playing",
    footerBrand: "⚽ Kora Challenges — free, fast, no sign-up",
    footerTg: "Telegram",

    heroBadge: "⚡ 5 football challenges • free, no sign-up",
    heroTitle: "Kora Challenges",
    heroText: "Test your football memory in 5 fast, competitive games, beat your high scores, and share your result with friends on X!",
    gamesList: "Games list",
    playNow: "Play now →",
    chipPlayers: "👥 {n}+ players in the database",
    chipFinals: "🏟️ {n} historic finals",
    chipRounds: "🎮 Your rounds: {n}",
    chipBest: "🔥 Best streak: {n}",
    backHome: "← Home",

    "ttt.title": "Football Tic-Tac-Toe",
    "ttt.tag": "2 Players / vs CPU",
    "ttt.desc": "A 3×3 grid of clubs and national teams — name a player who fits both criteria and beat your friend or the computer!",
    "ttt.meta": "{n} guaranteed-solvable boards",
    "career.title": "Guess the Career",
    "career.tag": "Daily + Unlimited",
    "career.desc": "See the clubs in chronological order and try to name the player in 5 guesses, then share your result spoiler-free!",
    "career.meta": "Daily challenge that refreshes automatically",
    "xi.title": "Missing XI",
    "xi.tag": "90 seconds",
    "xi.desc": "Champions League and World Cup finals on the green pitch — fill in the hidden players before time runs out!",
    "xi.meta": "{n} historic matches",
    "ooo.title": "Find the Impostor",
    "ooo.tag": "10 quick rounds",
    "ooo.desc": "4 players: 3 share one football link and one is the impostor — spot the odd one out with a full explanation!",
    "ooo.meta": "{n} verified questions",
    "hl.title": "Higher or Lower",
    "hl.tag": "Streak game",
    "hl.desc": "Compare stars on official goals, international caps and Champions League titles, and beat your high score!",
    "hl.meta": "3 verified categories",

    shareTitle: "📤 Share your result and challenge your friends",
    shareX: "Share your result on X",
    shareCopy: "📋 Copy result",
    copied: "Result copied! ✅",
    acNone: "No matching player",
    close: "Close",

    tttModeLabel: "Game mode",
    tttVsAi: "🤖 vs CPU",
    tttVsFriend: "👥 2 Players",
    tttDrawToast: "It's a draw! 🤝",
    tttWinAiToast: "Well done! You beat the CPU 🏆",
    tttLoseAiToast: "The CPU won 🤖 Try again",
    tttPvpWinToast: "Congratulations, {p} wins! 🏆",
    tttP1: "Player 1 (X)",
    tttP2: "Player 2 (O)",
    tttUsed: "{p} has already been used in another square!",
    tttWrong: "❌ {p} doesn't meet both criteria — turn passed!",
    tttWrongToast: "Wrong answer! Turn passed",
    tttShareDraw: "We drew at Football Tic-Tac-Toe! 🤝",
    tttShareWinAi: "I beat the CPU at Football Tic-Tac-Toe! 🏆",
    tttShareP1: "Player 1 won at Football Tic-Tac-Toe! 🏆",
    tttShareLoseAi: "The CPU snatched the win at Football Tic-Tac-Toe! 😅",
    tttShareP2: "Player 2 won at Football Tic-Tac-Toe! 🏆",
    tttShareText: "⚽ Football Tic-Tac-Toe — {board}\n{outcome}\n\n{grid}\n\nChallenge me here 👇\n{url}\n@Alaadin32",
    tttDraw: "🤝 Draw!",
    tttP1Wins: "🏆 Player 1 (X) wins",
    tttAiWins: "🤖 The CPU (O) wins",
    tttP2Wins: "🏆 Player 2 (O) wins",
    tttAiThinking: "🤖 CPU is thinking...",
    tttP1Turn: "Player 1's turn (X)",
    tttAiTurn: "CPU's turn (O)",
    tttP2Turn: "Player 2's turn (O)",
    tttBoard: "Board:",
    tttReset: "Reset",
    tttNext: "New board ↻",
    tttPickAria: "Pick a player",
    tttHint: "💡 Tap any square and type the player's name in English or Arabic (e.g. Benzema).",
    tttModalTitle: "Pick a player who meets both criteria",
    tttModalCount: "There are {n} or more correct options in the database",
    tttPlaceholder: "Type a player's name... (e.g. Messi)",
    tttCancel: "Cancel",

    careerDup: "You already tried this player!",
    careerCorrectToast: "Correct! It's {p} 🎉",
    careerLossToast: "The player is {p}",
    careerWrongToast: "Wrong! Try again",
    careerShareDaily: "Daily challenge ({d})",
    careerShareFree: "Unlimited play",
    careerShareWin: "Guessed it in {n}/{m} tries! 🎯",
    careerShareLoss: "Didn't get it today ({m}/{m}) 😅",
    careerShareText: "🛤️ Guess the Career — {head}\n{result}\n{row}\n\nPlay and try your luck 👇\n{url}\n@Alaadin32",
    careerNatFallback: "International",
    careerDailyTab: "📅 Daily Challenge",
    careerFreeTab: "♾️ Unlimited",
    careerTries: "Guesses: {n}/{m}",
    careerTriesLabel: "Guesses",
    careerWho: "Who is this player?",
    careerDailySub: "The same player for everyone today ({d})",
    careerFreeSub: "A new random player every round",
    careerNatHint: "Nationality: {flag} {nat}",
    careerNatBtn: "💡 Reveal nationality",
    careerPosHint: "Position: {pos}",
    careerPosBtn: "💡 Reveal position",
    careerPlaceholder: "Type a player's name in English or Arabic...",
    careerWinBox: "🎉 <strong>Excellent!</strong> The correct answer is <strong>{p}</strong>{alt} in {n} {tries}.",
    careerLossBox: "😅 Out of guesses! The player is <strong>{p}</strong>{alt} — {flag} {pos}.",
    careerNext: "New player ↻",
    careerSwitchFree: "Play Unlimited mode ♾️",

    xiTimeoutToast: "Time's up! ⏰",
    xiCorrectToast: "Correct! {p} ✅",
    xiDoneToast: "You completed the XI! 🏆",
    xiWrongToast: "Not {p}! Try again",
    xiShareText: "📋 Missing XI — {title}\n{ok}/{total} in {s} seconds {icon}\n{dots}\n\nComplete the XI yourself 👇\n{url}\n@Alaadin32",
    xiChooseMatch: "Choose a match",
    xiFormation: "Formation {f}",
    xiSeconds: "⏱ {n}s",
    xiPitch: "Lineup pitch",
    xiPrompt: "Who is the mystery player wearing <strong class=\"text-gold\">#{n}</strong>? Tap any yellow position to switch",
    xiPlaceholder: "Type a player's name in English or Arabic...",
    xiGiveUp: "Reveal answers",
    xiWinBox: "🏆 <strong>Full XI!</strong> You found every player ({n}/{m}) with {s} seconds left.",
    xiLoseBox: "⏰ Time's up! You found {n} of {m} players — check the red names on the pitch.",
    xiNext: "Next match ↻",

    oooCorrectToast: "Spot on! You found the impostor ✅",
    oooWrongToast: "Wrong answer! ❌",
    oooShareText: "🕵️ Find the Impostor\nI scored {s}/{n} (best streak: {b})\n{emojis}\n\nTest your football eye 👇\n{url}\n@Alaadin32",
    oooResult: "Your score: {s} out of {n}",
    oooSummary: "Best streak this round: <strong class=\"text-gold\">{b}</strong> • Personal best: <strong class=\"text-emerald\">{p}</strong>",
    oooRestart: "New round (10 questions) ↻",
    oooQuestion: "Question {i} / {n}",
    oooPrompt: "Which of the four players is the impostor?",
    oooSub: "3 players share one football link and one is different!",
    oooWellDone: "✅ Well done!",
    oooWrong: "❌ Wrong answer!",
    oooShowFinal: "Show final score 🏆",
    oooNext: "Next question →",

    hlCorrectToast: "Correct! 🔥 Streak: {n}",
    hlOverToast: "Streak over! 😅",
    hlShareText: "⬆️⬇️ Higher or Lower ({cat})\nI got a streak of {n} correct answers in a row! 🔥\nMy high score: {b}\n\nCan you beat my score? 👇\n{url}\n@Alaadin32",
    hlPrompt: "Is the second player's number higher or lower than the first?",
    hlVs: "VS",
    hlHigher: "Higher ⬆️",
    hlLower: "Lower ⬇️",
    hlNextSoon: "✅ Correct! Moving on to the next comparison...",
    hlOver: "❌ Streak ended at {n}! ({p}: {v} {unit})",
    hlRestart: "Play again ↻",
  },
};

function detectLang() {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "en" || q === "ar") {
      try { localStorage.setItem(LANG_KEY, q); } catch {}
      return q;
    }
  } catch {}
  try {
    const s = localStorage.getItem(LANG_KEY);
    if (s === "en" || s === "ar") return s;
  } catch {}
  return "ar";
}

let currentLang = typeof location !== "undefined" ? detectLang() : "ar";

export function getLang() { return currentLang; }
export function isEn() { return currentLang === "en"; }

export function t(key, vars) {
  let s = STRINGS[currentLang][key];
  if (s === undefined) s = STRINGS.ar[key];
  if (s === undefined) return key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.split("{" + k + "}").join(String(v));
  }
  return s;
}

// Localized display name for any record with { ar, en }
export function L(obj) {
  if (!obj) return "";
  return currentLang === "en" ? (obj.en || obj.ar || "") : (obj.ar || obj.en || "");
}

export function applyDocumentLang() {
  const html = document.documentElement;
  html.lang = currentLang;
  html.dir = currentLang === "en" ? "ltr" : "rtl";
  document.title = t("docTitle");
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute("content", t("docDesc"));
}

export function setLang(lang) {
  if (lang !== "en" && lang !== "ar") return;
  currentLang = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch {}
  applyDocumentLang();
  try {
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  } catch {}
  window.dispatchEvent(new CustomEvent("kora:langchange", { detail: { lang } }));
}

// Subscribe to language changes; returns an unsubscribe function.
export function onLangChange(fn) {
  window.addEventListener("kora:langchange", fn);
  return () => window.removeEventListener("kora:langchange", fn);
}

applyDocumentLang();

import { CLUB_NAME_EN, POSITION_EN, TTT_BOARD_NAMES_EN, MATCH_EN, XI_SHORT_EN, OOO_EXPLAIN_EN, HL_CATEGORY_EN, HL_NOTE_EN } from "./data/i18nData.js";
import { TTT_BOARDS } from "./data/players.js";

export function clubName(club) {
  if (currentLang !== "en") return club;
  const loan = /\s*\(إعارة\)\s*$/.test(club);
  const base = club.replace(/\s*\(إعارة\)\s*$/, "");
  const en = CLUB_NAME_EN[base] || base;
  return loan ? en + " (loan)" : en;
}

export function positionName(pos) {
  return currentLang === "en" ? (POSITION_EN[pos] || pos) : pos;
}

export function yearsText(years) {
  return currentLang === "en" ? String(years).replace(/،/g, ",") : years;
}

export function boardName(board) {
  if (currentLang !== "en") return board.name;
  const i = TTT_BOARDS.indexOf(board);
  return TTT_BOARD_NAMES_EN[i] || board.name;
}

// Axis header / criteria label for Tic-Tac-Toe (club or nation meta)
export function axisLabel(meta, short = false) {
  if (currentLang === "en") return meta.en || meta.ar;
  return short ? (meta.short || meta.ar) : meta.ar;
}

export function matchTitle(m) {
  return currentLang === "en" ? (MATCH_EN[m.id]?.title || m.title) : m.title;
}
export function matchSubtitle(m) {
  return currentLang === "en" ? (MATCH_EN[m.id]?.subtitle || m.subtitle) : m.subtitle;
}
export function slotLabel(slot) {
  return currentLang === "en" ? (XI_SHORT_EN[slot.id] || slot.label) : slot.label;
}

export function oooExplain(round, rounds) {
  if (currentLang !== "en") return round.explain;
  const i = rounds.indexOf(round);
  return OOO_EXPLAIN_EN[i] || round.explain;
}

export function hlCat(cat, field) {
  if (currentLang === "en") return HL_CATEGORY_EN[cat.id]?.[field] || cat[field];
  return cat[field];
}
export function hlNote(item) {
  return currentLang === "en" ? (HL_NOTE_EN[item.note] || item.note) : item.note;
}
