/* zhapp/progress.js — правила прогресса «Тушь» (волна 1).
 *
 * Контракт: /root/chinese/tools/zhapp/CONTRACT.md, PRD: /root/docs/private/2026-10-16-zh-app-tush.md.
 * UMD: window.ZhProgress в браузере, module.exports в node. ES2019, без зависимостей, без DOM и сети.
 * Всё производное считается из журнала событий функцией replay(); она детерминирована:
 * дедуп по id (остаётся первое вхождение), сортировка по (ts, id).
 *
 * Принятые толкования мест, где контракт допускает варианты (самое простое прозрачное):
 *  1. srs_seed: сначала сливаются ВСЕ seed-события (по слову побеждает больший n, затем больший d, затем
 *     больший b, затем больший l — порядок seed не важен), потом поверх применяются answer в порядке (ts, id).
 *  2. answer любого mode обновляет SRS (как grade() старых страниц: n++ всегда, l++ при ошибке).
 *  3. XP за answer: mode learn/card/test/review и режимы грамматики build/cloze/match/fix (GRAMMAR_CONTRACT.md §4) —
 *     база 2 (review в таблице XP не назван, считаем как карточку);
 *     первый в жизни ok по слову — 5, ok по просроченному (d < day до ответа) — 3; boss/tone/listen — 1 без
 *     надбавок; неизвестный mode — 0. «Первый в жизни ok» — у слова нет ни одного прежнего ok-ответа любого
 *     mode и в слитом seed b < 1. Потолок «3 раза в день» считает только ответы, принёсшие XP > 0.
 *  4. Пройдено (passed) — слово имеет хотя бы один ok-ответ или seed с b ≥ 1; не убывает.
 *  5. План дня (state.plan) — пункты review «Слова», gdrill «Грамматика», phrase «Фразы» (build|cloze), match «Пары»,
 *     tones «Тоны». Событие session с mode пункта засчитывает его, если full === true (блок дошёл до конца) или за
 *     день по пункту набрано заданий ≥ нормы (6/4/4/5/5). Задания — answer (кроме boss) и tone того же дня с прошлого
 *     события session. Пункт даёт +20 XP один раз в день. plan = {items: [{id,title,units,norm,done}], done, total,
 *     xp, next} (next — первый несделанный пункт или null). Прежние «Задания дня» сняты (XP прошлых дней — по плану).
 *  6. Серия: день засчитан при сумме session.seconds ≥ 120 или ≥ 10 answer. Заморозка +1 при каждом
 *     streak % 7 === 0 (максимум 2); пропущенный прошедший день тратит заморозку (серия не растёт и не рвётся),
 *     без заморозки серия = 0. Сегодня не засчитан — серия до вчера.
 *  7. week: скользящие 7 локальных дней [today-6..today] и предыдущие 7; XP пункта плана — в его день.
 *  8. Уровень 50 — потолок: levelXp = остаток сверх, nextLevelXp = null.
 *  9. Печати постоянны (условие хоть раз выполнялось): words100/300/600 и hsk1 отслеживаются по ходу replay;
 *     tones100 — 100 ok-событий kind=tone; talk_clean — сессия talk_turn, где у всех реплик corrected === false.
 * 10. stages считаются по объединению слов из words и записей srs; new — слова из words без записи.
 * 11. boss.best — лучшая доля score/total (0..1); XP 100 только при первом score/total ≥ 0.8 по уроку.
 * 12. Грамматика: words[].g === true помечает слово грамматической темы. state.grammar = {topics, mastered, total}:
 *     ключ темы "<lesson>:<topic>", passed/strength — как у state.lessons[].topics (по g-словам темы), share — доля
 *     g-слов со ступенью familiar+ (b ≥ 3), 0..1; тема освоена,
 *     если ≥ 80 % её g-слов имеют b ≥ 3. total — число тем с g-словами. state.grammar.mastered — по ТЕКУЩЕМУ состоянию.
 *     Печать grammar10 — «постоянная», как остальные: выдаётся, если хоть в один момент replay (включая srs_seed)
 *     было ≥ 10 освоенных тем одновременно (grammarMax), и больше не снимается.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ZhProgress = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var IV = [0, 1, 2, 4, 7, 15, 30, 60];
  var B_MAX = IV.length - 1;
  var DAY_MS = 86400000;
  var MAX_LEVEL = 50;
  var XP_BASE2 = { learn: 1, card: 1, test: 1, review: 1, build: 1, cloze: 1, match: 1, fix: 1 };
  var GRAMMAR_MASTER_NUM = 4, GRAMMAR_MASTER_DEN = 5; // освоена тема: ≥ 80 % слов со ступенью familiar+ (b ≥ 3)
  var GRAMMAR_SEAL_TOPICS = 10;
  var XP_BASE1 = { boss: 1, tone: 1, listen: 1 };
  var WORD_XP_TIMES_PER_DAY = 3;
  /* план дня (PRD 2026-12-02, дополнение): пункты = блоки занятия; mode события session → пункт */
  var PLAN = [{ id: 'review', title: 'Слова' }, { id: 'gdrill', title: 'Грамматика' }, { id: 'phrase', title: 'Фразы' },
    { id: 'match', title: 'Пары' }, { id: 'tones', title: 'Тоны' }];
  var PLAN_OF = { review: 'review', gdrill: 'gdrill', build: 'phrase', cloze: 'phrase', match: 'match', tones: 'tones' };
  var PLAN_NORM = { review: 6, gdrill: 4, phrase: 4, match: 5, tones: 5 };
  var PLAN_XP = 20;
  var TALK_XP = 3, TALK_XP_DAY_CAP = 60, TONE_XP = 1, BOSS_XP = 100, BOSS_PASS = 0.8;
  var STREAK_SECONDS = 120, STREAK_ANSWERS = 10, FREEZE_EVERY = 7, FREEZE_MAX = 2;
  var DEFAULT_GOAL = 10;
  var BOSS_SIZE = 25;
  var TEST_TYPES = ['zh2ru', 'ru2zh', 'audio', 'py'];
  var SEALS = ['words100', 'words300', 'words600', 'hsk1', 'boss1', 'streak7', 'streak30', 'talk_clean', 'tones100', 'grammar10'];
  var MATURE_SEALS = [['words100', 100], ['words300', 300], ['words600', 600]];

  function dayOf(ts, tz) { return Math.floor((ts + (tz || 0) * 60000) / DAY_MS); }
  function localTz() { return -new Date().getTimezoneOffset(); }
  function isNum(x) { return typeof x === 'number' && isFinite(x); }

  function stageOf(rec) {
    if (!rec) return 'new';
    var b = rec.b;
    return b <= 2 ? 'learning' : b <= 4 ? 'familiar' : b === 5 ? 'strong' : 'mature';
  }
  function strengthOf(rec, today) {
    if (!rec) return 0;
    var s = rec.b / B_MAX;
    if (isNum(rec.s) && isNum(rec.lr)) return s * Math.min(1, retrievability(today - rec.lr, rec.s) / FSRS_RETENTION);
    if (rec.d < today) s *= Math.pow(0.5, (today - rec.d) / Math.max(IV[rec.b], 1));
    return s;
  }

  /* ---- FSRS-5 (как в Anki с 23.10): параметры по умолчанию, целевая вероятность вспомнить 0,9 ----
     Оценка: верно → Good (3), ошибка → Again (1). Все ответы по элементу за локальный день сводятся в ОДНО
     повторение от состояния на начало дня (была ошибка → Again), поэтому повторы в один день интервал не раздувают. */
  var FSRS_W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925,
    1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
  var FSRS_DECAY = -0.5, FSRS_FACTOR = 19 / 81, FSRS_RETENTION = 0.9, FSRS_MAX_IVL = 365, FSRS_MIN_S = 0.1;
  function clampD(d) { return Math.max(1, Math.min(10, d)); }
  function retrievability(t, s) {
    if (!isNum(s) || s <= 0) return 0;
    return Math.pow(1 + FSRS_FACTOR * Math.max(0, t) / s, FSRS_DECAY);
  }
  function initD(g) { return clampD(FSRS_W[4] - Math.exp(FSRS_W[5] * (g - 1)) + 1); }
  function nextD(d, g) {
    var d1 = d + (-FSRS_W[6] * (g - 3)) * (10 - d) / 9;
    return clampD(FSRS_W[7] * initD(4) + (1 - FSRS_W[7]) * d1);
  }
  function nextS(s, d, t, g) {
    var W = FSRS_W, out;
    if (t <= 0) out = s * Math.exp(W[17] * (g - 3 + W[18]));
    else {
      var r = retrievability(t, s);
      if (g === 1) out = Math.min(W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)),
        s / Math.exp(W[17] * W[18]));
      else out = s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1));
    }
    return Math.max(FSRS_MIN_S, Math.min(out, 36500));
  }
  function ivlOf(s) {
    var v = s / FSRS_FACTOR * (Math.pow(FSRS_RETENTION, 1 / FSRS_DECAY) - 1);
    return Math.max(1, Math.min(FSRS_MAX_IVL, Math.round(v)));
  }
  function bOfS(s) { var b = 0; for (var i = 1; i <= B_MAX; i++) if (s >= IV[i]) b = i; return b; }
  /* перенос записи seed (b,d,n,l) в FSRS: стабильность = старый интервал ступени, последний повтор = d − интервал */
  function seedFsrs(r) {
    var iv = IV[r.b];
    r.s = Math.max(0.5, iv);
    r.lr = r.d - iv;
    r.df = clampD(5 + 4 * (r.n > 0 ? Math.min(1, r.l / r.n) : 0));
    return r;
  }
  /* одно повторение дня: состояние на начало дня (pre) + свёртка всех ответов дня в одну оценку */
  function fsrsAnswer(rec, day, ok) {
    if (rec.dd !== day) { rec.dd = day; rec.bad = false; rec.pre = isNum(rec.s) ? { s: rec.s, df: rec.df, lr: rec.lr } : null; }
    if (!ok) rec.bad = true;
    var g = rec.bad ? 1 : 3, pre = rec.pre;
    if (!pre) { rec.s = FSRS_W[g - 1]; rec.df = initD(g); }
    else { rec.s = nextS(pre.s, pre.df, day - pre.lr, g); rec.df = nextD(pre.df, g); }
    rec.lr = day;
    rec.d = g === 1 ? day + 1 : day + ivlOf(rec.s);
    rec.b = bOfS(rec.s);
  }
  /* порядок повторения: просроченные (d ≤ today) по возрастанию вероятности вспомнить, затем остальные, не
     повторённые сегодня, тоже по возрастанию вероятности («давно не повторял» — первыми) */
  function rankQueue(map, today) {
    var dueL = [], rest = [];
    map.forEach(function (r, k) {
      if (!isNum(r.s) || !isNum(r.lr)) return;
      var x = [retrievability(today - r.lr, r.s), k];
      if (r.d <= today) dueL.push(x); else if (r.lr < today) rest.push(x);
    });
    var cmp = function (a, b) { return a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0); };
    dueL.sort(cmp); rest.sort(cmp);
    return { due: dueL.map(function (x) { return x[1]; }), rest: rest.map(function (x) { return x[1]; }) };
  }
  function levelCost(L) { return 200 + 100 * L; }
  function levelFromXp(xp) {
    var L = 1, rest = xp;
    while (L < MAX_LEVEL && rest >= levelCost(L)) { rest -= levelCost(L); L++; }
    return { level: L, levelXp: rest, nextLevelXp: L < MAX_LEVEL ? levelCost(L) : null };
  }

  function cleanRec(r) {
    if (!r || typeof r !== 'object' || !isNum(r.b) || !isNum(r.d)) return null;
    var b = Math.max(0, Math.min(B_MAX, Math.floor(r.b)));
    return { b: b, d: Math.floor(r.d), n: isNum(r.n) ? Math.floor(r.n) : 0, l: isNum(r.l) ? Math.floor(r.l) : 0 };
  }
  function seedBetter(a, c) { // a лучше текущей c?
    if (a.n !== c.n) return a.n > c.n;
    if (a.d !== c.d) return a.d > c.d;
    if (a.b !== c.b) return a.b > c.b;
    return a.l > c.l;
  }

  /* Индекс слов: уроки → темы → id. Порядок — порядок первого появления в words. */
  function buildIndex(words) {
    var lessons = new Map(), topics = [], topicByKey = new Map(), ids = [], idSet = new Set();
    (words || []).forEach(function (w) {
      if (!w || typeof w.id !== 'string') return;
      var lesson = w.lesson == null ? '' : String(w.lesson);
      var ti = isNum(w.topic) ? w.topic : 0;
      if (!idSet.has(w.id)) { idSet.add(w.id); ids.push(w.id); }
      var L = lessons.get(lesson);
      if (!L) { L = { id: lesson, ids: [], set: new Set(), topics: [] }; lessons.set(lesson, L); }
      if (!L.set.has(w.id)) { L.set.add(w.id); L.ids.push(w.id); }
      var key = lesson + '\u0001' + ti, T = topicByKey.get(key);
      if (!T) { T = { lesson: lesson, topic: ti, ids: [], set: new Set(), gids: [], gset: new Set() }; topicByKey.set(key, T); topics.push(T); L.topics.push(T); }
      if (!T.set.has(w.id)) { T.set.add(w.id); T.ids.push(w.id); }
      if (w.g === true && !T.gset.has(w.id)) { T.gset.add(w.id); T.gids.push(w.id); } // слово грамматической темы
    });
    return { lessons: lessons, topics: topics, ids: ids };
  }

  function avgOver(ids, srs, today, everOk) {
    var n = ids.length, p = 0, s = 0;
    for (var i = 0; i < n; i++) {
      if (everOk.has(ids[i])) p++;
      s += strengthOf(srs.get(ids[i]), today);
    }
    return { passed: n ? p / n : 0, strength: n ? s / n : 0, started: p > 0 };
  }

  function replay(events, words, opts) {
    opts = opts || {};
    var today = isNum(opts.today) ? opts.today : dayOf(Date.now(), localTz());
    var idx = buildIndex(words);
    var hsk = opts.hsk && typeof opts.hsk === 'object' ? opts.hsk : null;

    // дедуп по id + сортировка (ts, id)
    var seen = new Set(), list = [];
    (events || []).forEach(function (e) {
      if (!e || typeof e.id !== 'string' || !isNum(e.ts) || seen.has(e.id)) return;
      seen.add(e.id); list.push(e);
    });
    list.sort(function (a, b) { return a.ts - b.ts || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });

    var srs = new Map(), everOk = new Set();
    // 1) слияние всех seed
    list.forEach(function (e) {
      if (e.kind !== 'srs_seed' || !e.srs || typeof e.srs !== 'object') return;
      Object.keys(e.srs).forEach(function (hz) {
        var r = cleanRec(e.srs[hz]); if (!r) return;
        var c = srs.get(hz);
        if (!c || seedBetter(r, c)) srs.set(hz, r);
      });
    });
    srs.forEach(function (r, hz) { seedFsrs(r); if (r.b >= 1) everOk.add(hz); });

    // счётчики для постоянных печатей
    var hsk1 = hsk && Array.isArray(hsk['1']) ? new Set(hsk['1']) : null;
    var matureNow = 0, matureMax = 0, hsk1Known = 0, hsk1Reached = false;
    srs.forEach(function (r, hz) { if (r.b >= 6) matureNow++; if (hsk1 && hsk1.has(hz) && r.b >= 3) hsk1Known++; });
    // грамматические темы: сколько g-слов темы на ступени familiar+ и сколько тем освоено сейчас / максимум за replay
    var gOf = new Map(), gKnownBy = new Map(), grammarNow = 0, grammarMax = 0, gSrs = new Map();
    function gIsMastered(T) { return gKnownBy.get(T) * GRAMMAR_MASTER_DEN >= T.gids.length * GRAMMAR_MASTER_NUM; }
    idx.topics.forEach(function (T) {
      if (!T.gids.length) return;
      var known = 0;
      T.gids.forEach(function (hz) {
        var arr = gOf.get(hz); if (!arr) { arr = []; gOf.set(hz, arr); } arr.push(T);
        var r = srs.get(hz); if (r && r.b >= 3) known++;
      });
      gKnownBy.set(T, known);
      if (gIsMastered(T)) grammarNow++;
    });
    function checkMarks() {
      if (matureNow > matureMax) matureMax = matureNow;
      if (grammarNow > grammarMax) grammarMax = grammarNow;
      if (hsk1 && hsk1.size > 0 && hsk1Known === hsk1.size) hsk1Reached = true;
    }
    checkMarks();

    var xp = 0, xpByDay = new Map(), wordXpTimes = new Map(), talkXpByDay = new Map();
    var answersByDay = new Map(), secondsByDay = new Map();
    var goal = DEFAULT_GOAL, currentLesson = null;
    var boss = new Map(), tonesOk = 0, talkSessions = new Map();

    function addXp(day, x) { if (x <= 0) return; xp += x; xpByDay.set(day, (xpByDay.get(day) || 0) + x); }
    function bump(map, day, x) { map.set(day, (map.get(day) || 0) + x); }

    /* план дня: пункт засчитан, когда блок этого вида дошёл до конца (session.full === true)
       или за день набрано заданий не меньше нормы. Задания блока = answer (кроме boss) и tone с прошлого
       события session того же дня; относятся к виду из session.mode. */
    var planDays = new Map(), pendDay = null, pendUnits = 0;
    function planFor(day) {
      var p = planDays.get(day);
      if (!p) { p = { units: {}, done: {} }; PLAN.forEach(function (it) { p.units[it.id] = 0; p.done[it.id] = false; }); planDays.set(day, p); }
      return p;
    }
    function pend(day) { if (pendDay !== day) { pendDay = day; pendUnits = 0; } pendUnits++; }

    // 2) остальные события по порядку
    for (var k = 0; k < list.length; k++) {
      var e = list[k];
      if (e.kind === 'srs_seed') continue;
      var day = dayOf(e.ts, isNum(e.tz) ? e.tz : 0);
      if (e.lesson != null && e.kind !== 'settings') currentLesson = String(e.lesson);

      if (e.kind === 'answer') {
        var hz = e.word;
        if (typeof hz !== 'string' || !hz) continue;
        var ok = e.ok === true, rec = srs.get(hz);
        var oldB = rec ? rec.b : -1, wasOverdue = rec ? rec.d < day : false, first = ok && !everOk.has(hz);
        if (!rec) { rec = { b: 0, d: day, n: 0, l: 0 }; srs.set(hz, rec); }
        rec.n++;
        if (!ok) rec.l++;
        fsrsAnswer(rec, day, ok);
        if (gOf.has(hz)) gOf.get(hz).forEach(function (T) {
          var gk = T.lesson + ':' + T.topic, gr = gSrs.get(gk);
          if (!gr) { gr = { b: 0, d: day, n: 0, l: 0 }; gSrs.set(gk, gr); }
          if (gr.dd !== day || gr.dw !== hz) { gr.n++; gr.dw = hz; }
          if (!ok) gr.l++;
          fsrsAnswer(gr, day, ok);
        });
        if ((oldB >= 6) !== (rec.b >= 6)) matureNow += rec.b >= 6 ? 1 : -1;
        if (hsk1 && hsk1.has(hz) && (oldB >= 3) !== (rec.b >= 3)) hsk1Known += rec.b >= 3 ? 1 : -1;
        if (gOf.has(hz) && (oldB >= 3) !== (rec.b >= 3)) gOf.get(hz).forEach(function (T) {
          var was = gIsMastered(T);
          gKnownBy.set(T, gKnownBy.get(T) + (rec.b >= 3 ? 1 : -1));
          var now = gIsMastered(T);
          if (was !== now) grammarNow += now ? 1 : -1;
        });
        checkMarks();

        var x = 0;
        if (ok) {
          if (XP_BASE2[e.mode] === 1) x = first ? 5 : wasOverdue ? 3 : 2;
          else if (XP_BASE1[e.mode] === 1) x = 1;
        }
        if (x > 0) {
          var wk = hz + '\u0001' + day, times = wordXpTimes.get(wk) || 0;
          if (times < WORD_XP_TIMES_PER_DAY) { wordXpTimes.set(wk, times + 1); addXp(day, x); }
        }
        if (ok) everOk.add(hz);
        bump(answersByDay, day, 1);

        if (e.mode !== 'boss') pend(day);
      } else if (e.kind === 'session') {
        if (isNum(e.seconds) && e.seconds > 0) bump(secondsByDay, day, e.seconds);
        var pid = PLAN_OF[e.mode], units = pendDay === day ? pendUnits : 0;
        pendUnits = 0;
        if (pid) {
          var P = planFor(day);
          P.units[pid] += units;
          if (!P.done[pid] && (e.full === true || P.units[pid] >= PLAN_NORM[pid])) { P.done[pid] = true; addXp(day, PLAN_XP); }
        }
      } else if (e.kind === 'talk_turn') {
        var talkGot = talkXpByDay.get(day) || 0, add = Math.min(TALK_XP, TALK_XP_DAY_CAP - talkGot);
        if (add > 0) { talkXpByDay.set(day, talkGot + add); addXp(day, add); }
        var sk = String(e.session), sess = talkSessions.get(sk);
        if (!sess) { sess = { clean: true }; talkSessions.set(sk, sess); }
        if (e.corrected !== false) sess.clean = false;
      } else if (e.kind === 'tone') {
        if (e.ok === true) { tonesOk++; addXp(day, TONE_XP); }
        pend(day);
      } else if (e.kind === 'boss') {
        var lid = String(e.lesson), br = boss.get(lid) || { passed: false, best: 0 };
        var ratio = isNum(e.score) && isNum(e.total) && e.total > 0 ? e.score / e.total : 0;
        if (ratio > br.best) br.best = ratio;
        if (ratio >= BOSS_PASS && !br.passed) { br.passed = true; addXp(day, BOSS_XP); }
        boss.set(lid, br);
      } else if (e.kind === 'settings') {
        if (isNum(e.goal_minutes) && e.goal_minutes > 0) goal = e.goal_minutes;
      }
    }

    // серия и заморозки
    var counted = new Set(), minDay = Infinity;
    function markCounted(d) { if (d <= today) { counted.add(d); if (d < minDay) minDay = d; } }
    secondsByDay.forEach(function (s, d) { if (s >= STREAK_SECONDS) markCounted(d); });
    answersByDay.forEach(function (n, d) { if (n >= STREAK_ANSWERS) markCounted(d); });
    var streak = 0, freezes = 0, maxStreak = 0;
    for (var d = minDay; d <= today && isFinite(minDay); d++) {
      if (counted.has(d)) {
        streak++;
        if (streak % FREEZE_EVERY === 0) freezes = Math.min(FREEZE_MAX, freezes + 1);
        if (streak > maxStreak) maxStreak = streak;
      } else if (d < today) {
        if (freezes > 0) freezes--;
        else streak = 0;
      }
    }

    // уроки и темы
    var lessonsOut = {};
    idx.lessons.forEach(function (L) {
      var a = avgOver(L.ids, srs, today, everOk), maxT = -1;
      L.topics.forEach(function (T) { if (T.topic > maxT) maxT = T.topic; });
      var topics = [];
      for (var t = 0; t <= maxT; t++) topics.push({ passed: 0, strength: 0 });
      L.topics.forEach(function (T) { var b = avgOver(T.ids, srs, today, everOk); topics[T.topic] = { passed: b.passed, strength: b.strength }; });
      var br = boss.get(L.id);
      lessonsOut[L.id] = { passed: a.passed, strength: a.strength, topics: topics,
        boss: br ? { passed: br.passed, best: br.best } : { passed: false, best: 0 } };
    });

    // грамматика: темы, у которых есть слова с g:true (считаем по этим словам)
    var grammarTopics = {}, grammarMastered = 0, grammarTotal = 0;
    idx.topics.forEach(function (T) {
      if (!T.gids.length) return;
      var a = avgOver(T.gids, srs, today, everOk), known = 0;
      T.gids.forEach(function (hz) { var r = srs.get(hz); if (r && r.b >= 3) known++; });
      var mastered = known * GRAMMAR_MASTER_DEN >= T.gids.length * GRAMMAR_MASTER_NUM;
      var gk = T.lesson + ':' + T.topic, gr = gSrs.get(gk);
      grammarTopics[gk] = { passed: a.passed, strength: a.strength, share: known / T.gids.length, mastered: mastered,
        due: gr ? gr.d : null, r: gr ? retrievability(today - gr.lr, gr.s) : null, s: gr ? gr.s : null };
      grammarTotal++;
      if (mastered) grammarMastered++;
    });

    // ступени, due, srs наружу
    var stages = { new: 0, learning: 0, familiar: 0, strong: 0, mature: 0 };
    idx.ids.forEach(function (hz) { if (!srs.has(hz)) stages.new++; });
    var srsOut = {};
    srs.forEach(function (r, hz) {
      stages[stageOf(r)]++;
      srsOut[hz] = { b: r.b, d: r.d, n: r.n, l: r.l };
    });
    var wq = rankQueue(srs, today), gq = rankQueue(gSrs, today);

    // HSK
    var hskOut = {};
    if (hsk) Object.keys(hsk).forEach(function (lv) {
      if (!Array.isArray(hsk[lv])) return; // служебные поля файла (source, license, version)
      var arr = Array.from(new Set(hsk[lv])), known = 0;
      arr.forEach(function (hz) { var r = srs.get(hz); if (r && r.b >= 3) known++; });
      hskOut[lv] = { known: known, total: arr.length };
    });

    // печати
    var got = new Set();
    MATURE_SEALS.forEach(function (m) { if (matureMax >= m[1]) got.add(m[0]); });
    if (hsk1Reached) got.add('hsk1');
    boss.forEach(function (b) { if (b.passed) got.add('boss1'); });
    if (grammarMax >= GRAMMAR_SEAL_TOPICS) got.add('grammar10'); // постоянная: по максимуму за replay, не по текущему grammarMastered
    if (maxStreak >= 7) got.add('streak7');
    if (maxStreak >= 30) got.add('streak30');
    talkSessions.forEach(function (s) { if (s.clean) got.add('talk_clean'); });
    if (tonesOk >= 100) got.add('tones100');
    var seals = SEALS.filter(function (s) { return got.has(s); });

    // план сегодня
    var tp = planFor(today), planDone = 0;
    var planItems = PLAN.map(function (it) {
      if (tp.done[it.id]) planDone++;
      return { id: it.id, title: it.title, units: tp.units[it.id], norm: PLAN_NORM[it.id], done: tp.done[it.id] };
    });
    var plan = { items: planItems, done: planDone, total: PLAN.length, xp: PLAN_XP,
      next: (planItems.filter(function (x) { return !x.done; })[0] || {}).id || null };

    var week = { xp: 0, prevXp: 0 };
    xpByDay.forEach(function (v, d) {
      if (d <= today && d > today - 7) week.xp += v;
      else if (d <= today - 7 && d > today - 14) week.prevXp += v;
    });
    var calendar = {};
    secondsByDay.forEach(function (s, d) { calendar[d] = s / 60; });
    var todayMinutes = (secondsByDay.get(today) || 0) / 60;
    var lv = levelFromXp(xp);

    return {
      today: today,
      srs: srsOut,
      xp: xp, level: lv.level, levelXp: lv.levelXp, nextLevelXp: lv.nextLevelXp,
      streak: streak, freezes: freezes,
      todayMinutes: todayMinutes, goalMinutes: goal, goalDone: todayMinutes >= goal,
      plan: plan,
      lessons: lessonsOut,
      grammar: { topics: grammarTopics, mastered: grammarMastered, total: grammarTotal },
      stages: stages,
      hsk: hskOut,
      seals: seals,
      due: wq.due,
      queue: wq.due.concat(wq.rest),
      grammarQueue: gq.due.concat(gq.rest),
      grammarDue: gq.due.length,
      week: week,
      calendar: calendar
    };
  }

  /* Экзамен урока: min(25, слов) разных слов, поровну из тем (по кругу, остаток — первым темам),
     детерминированно от seed; тип вопроса — из типов «Теста». */
  function hashSeed(seed) {
    var s = String(seed), h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h;
  }
  function rng(seed) {
    var a = hashSeed(seed);
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function bossQuestions(lesson, words, seed) {
    var idx = buildIndex((words || []).filter(function (w) { return w && String(w.lesson) === String(lesson); }));
    var L = idx.lessons.get(String(lesson));
    if (!L) return [];
    var rnd = rng(String(lesson) + '|' + String(seed));
    var topics = L.topics.slice().sort(function (a, b) { return a.topic - b.topic; })
      .map(function (T) { return { topic: T.topic, ids: shuffle(T.ids, rnd), pos: 0 }; });
    var count = Math.min(BOSS_SIZE, L.ids.length), taken = new Set(), picked = [];
    while (picked.length < count) {
      var progressed = false;
      for (var i = 0; i < topics.length && picked.length < count; i++) {
        var T = topics[i];
        while (T.pos < T.ids.length && taken.has(T.ids[T.pos])) T.pos++;
        if (T.pos < T.ids.length) { var hz = T.ids[T.pos++]; taken.add(hz); picked.push({ word: hz, topic: T.topic }); progressed = true; }
      }
      if (!progressed) break;
    }
    return shuffle(picked, rnd).map(function (q) {
      return { word: q.word, topic: q.topic, type: TEST_TYPES[Math.floor(rnd() * TEST_TYPES.length)] };
    });
  }

  function uuid4() {
    var c = typeof crypto !== 'undefined' ? crypto : null;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
    var h = '';
    for (var i = 0; i < 32; i++) {
      var r = Math.floor(Math.random() * 16);
      if (i === 12) r = 4; else if (i === 16) r = (r & 3) | 8;
      h += r.toString(16);
    }
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  var RESERVED = { id: 1, ts: 1, tz: 1, dev: 1, kind: 1 };
  function newEvent(kind, fields, now, tz, dev) {
    var e = { id: uuid4(), ts: isNum(now) ? now : Date.now(), tz: isNum(tz) ? tz : localTz(), dev: dev || '', kind: kind };
    if (fields) Object.keys(fields).forEach(function (k) { if (!RESERVED[k]) e[k] = fields[k]; });
    return e;
  }
  function fromLegacy(srsObj, now, tz, dev) {
    var copy = {};
    if (srsObj && typeof srsObj === 'object') Object.keys(srsObj).forEach(function (hz) { var r = cleanRec(srsObj[hz]); if (r) copy[hz] = r; });
    return newEvent('srs_seed', { srs: copy }, now, tz, dev);
  }
  function toLegacySrs(state) { return state.srs; }

  return {
    IV: IV, SEALS: SEALS, TEST_TYPES: TEST_TYPES,
    replay: replay, bossQuestions: bossQuestions, dayOf: dayOf, newEvent: newEvent,
    fromLegacy: fromLegacy, toLegacySrs: toLegacySrs,
    stageOf: stageOf, strengthOf: strengthOf, levelFromXp: levelFromXp,
    retrievability: retrievability, ivlOf: ivlOf, FSRS_W: FSRS_W
  };
});
