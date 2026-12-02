/* «Тушь»: пиньинь над словами и перевод по нажатию (данные — gloss.json, см. zhhw/make_gloss.py).
 * ZhGloss.set(obj)              — данные {seg: {текст: [[кусок, пиньинь], …]}, ru: {слово: перевод}}
 * ZhGloss.parts(text)           — разбиение текста или null (нет данных)
 * ZhGloss.py(text)              — пиньинь текста через пробел по словам ('' — нет данных)
 * ZhGloss.html(text, {ruby, marks}) — HTML: слова в <span class="zg" data-g> (нажатие → перевод),
 *                                  ruby — пиньинь над словом; marks — [[от, до, класс]] по знакам (подсветка примеров)
 * ZhGloss.nodes(doc, text, {ruby, from, to}) — то же DOM-узлами; from/to — только кусок текста [from, to)
 * ZhGloss.runs(text)            — китайские фрагменты внутри русского текста (как make_gloss.han_runs)
 * ZhGloss.install(doc)          — нажатие на .zg вне кнопок показывает подсказку: слово, пиньинь, перевод
 * Без данных всё деградирует до простого текста. */
(function (root) {
  'use strict';
  var D = null;
  var HAN = '㐀-䶿一-鿿豈-﫿';
  var RUN = new RegExp('[' + HAN + '][' + HAN + '，、。！？：；…“”‘’（）·\\s]*', 'g');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function set(obj) { D = obj && obj.seg && typeof obj.seg === 'object' ? { seg: obj.seg, ru: obj.ru || {} } : null; }
  function parts(text) { return D && typeof text === 'string' && Object.prototype.hasOwnProperty.call(D.seg, text) ? D.seg[text] : null; }
  function ru(w) { return D && Object.prototype.hasOwnProperty.call(D.ru, w) ? D.ru[w] : ''; }
  function py(text) {
    var p = parts(text);
    return p ? p.filter(function (x) { return x[1]; }).map(function (x) { return x[1]; }).join(' ') : '';
  }
  function runs(text) {
    var out = [], m;
    RUN.lastIndex = 0;
    while ((m = RUN.exec(String(text || '')))) {
      var s = m[0].replace(/[\s，、：；]+$/, '');
      if (s) out.push({ at: m.index, text: s });
    }
    return out;
  }
  function word(w, p, ruby, inner) {
    return '<span class="zg" data-g="' + esc(w) + '" data-p="' + esc(p) + '">' +
      (ruby ? '<ruby>' + inner + '<rt>' + esc(p) + '</rt></ruby>' : inner) + '</span>';
  }
  /* по знакам: класс подсветки или '' */
  function markOf(text, marks) {
    var ch = Array.from(text), cls = ch.map(function () { return ''; });
    (marks || []).forEach(function (m) {
      if (!Array.isArray(m) || !(m[1] > m[0]) || !/^(key|obj|verb|res)$/.test(m[2])) return;
      for (var i = Math.max(0, m[0]); i < Math.min(m[1], ch.length); i++) cls[i] = m[2];
    });
    return { ch: ch, cls: cls };
  }
  function painted(chs, cls) {
    var h = '', i = 0;
    while (i < chs.length) {
      var j = i;
      while (j < chs.length && cls[j] === cls[i]) j++;
      var t = esc(chs.slice(i, j).join(''));
      h += cls[i] ? '<span class="m-' + cls[i] + '">' + t + '</span>' : t;
      i = j;
    }
    return h;
  }
  function html(text, o) {
    o = o || {};
    var p = parts(text), mk = markOf(String(text || ''), o.marks);
    if (!p) return painted(mk.ch, mk.cls);
    var h = '', at = 0;
    p.forEach(function (x) {
      var n = Array.from(x[0]).length, inner = painted(mk.ch.slice(at, at + n), mk.cls.slice(at, at + n));
      h += x[1] ? word(x[0], x[1], o.ruby, inner) : inner;
      at += n;
    });
    return h;
  }
  /* текст правила: китайские фрагменты — со словами и пиньинем, русский — как есть */
  function ruleHtml(text, o) {
    var s = String(text || ''), h = '', at = 0;
    runs(s).forEach(function (r) {
      h += esc(s.slice(at, r.at)) + (parts(r.text) ? html(r.text, o) : esc(r.text));
      at = r.at + r.text.length;
    });
    return h + esc(s.slice(at));
  }
  function nodes(doc, text, o) {
    o = o || {};
    var s = String(text || ''), from = o.from || 0, to = o.to == null ? s.length : o.to;
    var p = parts(s), out = [];
    function txt(t) { if (t) out.push(doc.createTextNode(t)); }
    if (!p) { txt(s.slice(from, to)); return out; }
    var at = 0;
    p.forEach(function (x) {
      var a = at, b = at + x[0].length;
      at = b;
      var lo = Math.max(a, from), hi = Math.min(b, to);
      if (lo >= hi) return;
      if (!x[1] || lo !== a || hi !== b) { txt(s.slice(lo, hi)); return; }   // кусок, задетый границей, — без подсказки
      var sp = doc.createElement('span');
      sp.className = 'zg';
      sp.setAttribute('data-g', x[0]);
      sp.setAttribute('data-p', x[1]);
      if (o.ruby) {
        var rb = doc.createElement('ruby'), rt = doc.createElement('rt');
        rb.appendChild(doc.createTextNode(x[0]));
        rt.textContent = x[1];
        rb.appendChild(rt);
        sp.appendChild(rb);
      } else sp.textContent = x[0];
      out.push(sp);
    });
    return out;
  }

  /* ---- подсказка по нажатию ---- */
  var CSS = '.zg{cursor:pointer;border-radius:4px;-webkit-tap-highlight-color:transparent}' +
    '.zg.zg-on{background:rgba(196,48,36,.14)}' +
    'ruby{ruby-position:over}.zg rt,rt.zg-rt{font-family:var(--sans,system-ui,sans-serif);font-size:max(12px,.42em);font-weight:400;color:var(--ink2,#6b6458);letter-spacing:0}' +
    '.pb .zg rt,.zs-oc .zg rt{color:inherit;opacity:.72}' +
    '.zg-pop{position:fixed;left:12px;right:12px;top:0;z-index:60;max-width:460px;margin:0 auto;' +
    'background:#1c1a17;color:#f3eee4;border-radius:14px;padding:14px 16px;box-shadow:0 8px 24px rgba(0,0,0,.25);display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}' +
    '.zg-pop b{font-family:var(--cn,serif);font-size:26px;font-weight:700;line-height:1.2}' +
    '.zg-pop i{font-style:normal;font-size:16px;color:#d8cfbf}' +
    '.zg-pop span{flex-basis:100%;font-size:16px;line-height:1.35}';
  var pop = null, on = null;
  function hide() {
    if (pop && pop.parentNode) pop.parentNode.removeChild(pop);
    if (on) on.classList.remove('zg-on');
    pop = null; on = null;
  }
  function show(doc, el) {
    hide();
    var w = el.getAttribute('data-g'), p = el.getAttribute('data-p') || '', r = ru(w);
    pop = doc.createElement('div');
    pop.className = 'zg-pop';
    pop.setAttribute('role', 'status');
    pop.setAttribute('aria-live', 'polite');
    var b = doc.createElement('b'), i = doc.createElement('i'), s = doc.createElement('span');
    b.lang = 'zh-CN'; b.textContent = w; i.textContent = p; s.textContent = r || 'нет перевода';
    pop.appendChild(b); pop.appendChild(i); pop.appendChild(s);
    doc.body.appendChild(pop);
    /* рядом со словом: под ним, если помещается, иначе над ним — ответы и кнопки внизу не закрываются */
    /* в примере правила — под всем примером (иероглифы, пиньинь, перевод), чтобы не закрывать его пиньинь и перевод */
    var blk = (el.closest && el.closest('.ex')) || el;
    var r = el.getBoundingClientRect(), b = blk.getBoundingClientRect(), vh = (doc.defaultView && doc.defaultView.innerHeight) || 800, ph = pop.offsetHeight || 90;
    var top = b.bottom + 8 + ph <= vh - 8 ? b.bottom + 8 : r.bottom + 8 + ph <= vh - 8 && blk === el ? r.bottom + 8 : Math.max(8, Math.min(b.top, r.top) - 8 - ph);
    pop.style.top = Math.round(top) + 'px';
    on = el;
    el.classList.add('zg-on');
  }
  function install(doc) {
    doc = doc || root.document;
    if (!doc || doc.__zgInstalled) return;
    doc.__zgInstalled = true;
    var st = doc.createElement('style');
    st.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(st);
    doc.addEventListener('click', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('.zg') : null;
      if (el && !el.closest('button') && el !== on) { show(doc, el); return; }
      hide();
    });
    doc.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') hide(); });
  }
  root.ZhGloss = { set: set, parts: parts, py: py, ru: ru, runs: runs, html: html, ruleHtml: ruleHtml, nodes: nodes, install: install, hide: hide,
    get ready() { return !!D; } };
})(typeof window !== 'undefined' ? window : this);
