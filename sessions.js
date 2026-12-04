/* «Тушь» — занятия: карточки темы/повторения, экзамен урока, тоны, итог.
 * window.ZhSessions.mount(root, {kind, lesson, topic, words, state, record, onDone}) → {destroy()}.
 * События занятия: answer / boss / tone / session (поля — CONTRACT.md). XP и «до → после» — через ZhProgress.replay.
 * ES2019, без зависимостей. */
(function (root) {
  'use strict';

  /* ---------------- стили ---------------- */
  var CSS = [
    '.zs{--zs-bg:#f4efe4;--zs-band:#eae3d3;--zs-ink:#1c1a17;--zs-sub:#5d574d;--zs-red:#c8301f;--zs-line:#d8cfbd;--zs-mute:#8a8170;--zs-soft:#b8ae9a;',
    'box-sizing:border-box;width:100%;max-width:520px;margin:0 auto;min-height:100dvh;height:100dvh;display:flex;flex-direction:column;',
    'background:var(--zs-bg);color:var(--zs-ink);font-family:"Golos Text",system-ui,sans-serif;overflow-x:hidden;overflow-y:auto;padding:0 16px}',
    '.zs *,.zs *::before,.zs *::after{box-sizing:border-box}',
    '.zs button{font-family:inherit;line-height:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.zs button:focus{outline:none}',
    '.zs button:focus-visible{outline:2px solid var(--zs-ink);outline-offset:2px}',
    '.zs button:disabled{cursor:default}',
    '.zs-main:focus,.zs-res:focus{outline:none}',
    '.zs-hz{font-family:"Noto Serif SC","Songti SC",serif;font-weight:500}',
    '.zs-serif{font-family:Lora,Georgia,serif}',
    '.zs-head{display:flex;align-items:center;gap:12px;min-height:60px;padding:8px 0}',
    '.zs-chain{display:flex;align-items:center;gap:10px;padding:10px 0 0;font-size:13px;color:var(--zs-sub)}',
    '.zs-chain-t{flex:none;white-space:nowrap}',
    '.zs-chain-b{flex:1;display:flex;gap:4px;min-width:0}',
    '.zs-chain-b i{flex:1;height:3px;border-radius:2px;background:var(--zs-line)}',
    '.zs-chain-b i.zs-on{background:var(--zs-ink)}.zs-chain-b i.zs-now{background:var(--zs-red)}',
    '.zs-talk{border:0;background:none;padding:10px 0;min-height:44px;font-size:15px;color:var(--zs-ink);text-decoration:underline;text-underline-offset:3px}',
    '.zs-x{flex:none;width:44px;height:44px;border:0;background:none;border-radius:50%;display:flex;align-items:center;justify-content:center;margin-left:-10px}',
    '.zs-x svg{width:22px;height:22px;stroke:var(--zs-ink);stroke-width:2;fill:none;stroke-linecap:round}',
    '.zs-segs{flex:1;display:flex;gap:3px;min-width:0}',
    '.zs-seg{flex:1;height:6px;border-radius:3px;background:var(--zs-line)}',
    '.zs-seg.zs-ok{background:var(--zs-ink)}.zs-seg.zs-miss{background:var(--zs-red)}.zs-seg.zs-cur{background:var(--zs-soft)}',
    '.zs-xp{flex:none;min-width:44px;text-align:right;font-family:Lora,Georgia,serif;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--zs-ink)}',
    '.zs-main{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px 0;gap:10px}',
    '.zs-cap{font-size:13px;color:var(--zs-sub)}',
    '.zs-big{--n:2;font-weight:700;font-size:clamp(40px,calc((min(100vw,480px) - 56px) / var(--n)),96px);line-height:1.15;margin:8px 0;white-space:nowrap;word-break:keep-all;max-width:100%}',
    '.zs-big>span{display:block;white-space:nowrap}',
    '.zs-big.zs-boss{font-size:clamp(40px,calc((min(100vw,480px) - 56px) / var(--n)),84px)}',
    '.zs-py{font-family:Lora,Georgia,serif;font-size:22px;color:var(--zs-ink);overflow-wrap:anywhere}',
    '.zs-ru{font-size:20px;font-weight:500}',
    '.zs-ex{margin-top:14px;padding:14px 16px;border-top:1px solid var(--zs-line);border-bottom:1px solid var(--zs-line);width:100%;text-align:center;display:flex;flex-direction:column;gap:4px}',
    '.zs-expy{font-size:13px;color:var(--zs-sub);overflow-wrap:anywhere}',
    '.zs-pyres{min-height:2.8em;line-height:1.4}',
    '.zs-ex .zs-hz{font-size:22px}.zs-ex b{color:var(--zs-red);font-weight:600}',
    '.zs-ex .zs-exkey{color:var(--zs-red);font-weight:600}',
    '.zs-clz ruby rt,.zs-fx ruby rt{font-size:max(11px,.4em);color:var(--zs-sub)}.zs-fx.zs-right ruby rt{color:var(--zs-bg)}',
    '.zs-exru{font-size:14px;color:var(--zs-sub)}',
    '.zs-why{font-size:15px;line-height:1.4;color:var(--zs-ink)}',
    '.zs .zs-tl{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;min-height:44px;max-width:100%;padding:0;border:0;background:none;font-size:15px;font-weight:600;color:var(--zs-ink);text-align:left}',
    '.zs-tl span{text-decoration:underline;text-decoration-color:var(--zs-red);text-decoration-thickness:1.5px;text-underline-offset:4px}',
    '.zs-tl svg{flex:none;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
    '.zs-say{flex:none;width:48px;height:48px;border-radius:50%;border:1.5px solid var(--zs-ink);background:transparent;display:inline-flex;align-items:center;justify-content:center}',
    '.zs-say svg{width:22px;height:22px;stroke:var(--zs-ink);stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}',
    '.zs-stage{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--zs-sub);margin-top:4px}',
    '.zs-dots{display:inline-flex;gap:3px}.zs-dot{width:7px;height:7px;border-radius:50%;background:var(--zs-line)}.zs-dot.zs-on{background:var(--zs-ink)}',
    '.zs-foot{position:sticky;bottom:0;z-index:1;flex:none;display:flex;gap:12px;background:var(--zs-bg);padding:12px 0 calc(16px + env(safe-area-inset-bottom,0px))}',
    '.zs .zs-btn{flex:1;min-height:56px;border-radius:12px;border:1.5px solid var(--zs-ink);background:transparent;color:var(--zs-ink);',
    'font-size:17px;font-weight:600;text-align:center;justify-content:center;align-items:center;display:inline-flex;padding:0 12px}',
    '.zs .zs-btn.zs-pri{background:var(--zs-ink);border-color:var(--zs-ink);color:var(--zs-bg)}',
    '.zs .zs-btn.zs-pri:disabled{background:transparent;border:1.5px solid var(--zs-line);color:var(--zs-mute)}',
    '.zs-seal{width:44px;height:44px;border:2px solid var(--zs-red);color:var(--zs-red);border-radius:8px;display:inline-flex;align-items:center;justify-content:center;font-size:24px;transform:rotate(-4deg)}',
    '.zs-bossh{display:flex;align-items:center;gap:12px;flex:1;min-width:0}',
    '.zs-bossh .zs-t,.zs-tt{font-family:Lora,Georgia,serif;font-size:17px;font-weight:600}',
    '.zs-bar{position:relative;height:8px;border-radius:4px;background:var(--zs-line);overflow:visible;width:100%}',
    '.zs-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:var(--zs-ink)}',
    '.zs-bar i.zs-gain{background:var(--zs-red);border-radius:0 4px 4px 0}',
    '.zs-mark{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--zs-red)}',
    '.zs-marklbl{position:absolute;top:12px;transform:translateX(-50%);font-size:12px;color:var(--zs-red)}',
    '.zs-opts{display:flex;flex-direction:column;gap:10px;width:100%;margin-top:8px}',
    '.zs .zs-opt{min-height:52px;width:100%;border-radius:12px;border:1.5px solid var(--zs-line);background:transparent;text-align:left;padding:10px 48px 10px 16px;font-size:17px;position:relative}',
    '.zs-opt .zs-hz{font-size:22px;white-space:nowrap}',
    '.zs .zs-opt.zs-right{background:var(--zs-ink);border-color:var(--zs-ink);color:var(--zs-bg)}',
    '.zs .zs-opt.zs-wrong{border:2px solid var(--zs-red);color:var(--zs-red)}',
    '.zs .zs-opt:disabled:not(.zs-right):not(.zs-wrong){color:var(--zs-sub)}',
    '.zs-opt .zs-ic{position:absolute;right:14px;top:50%;margin-top:-11px;width:22px;height:22px;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
    '.zs-opt.zs-right .zs-ic{stroke:var(--zs-bg)}.zs-opt.zs-wrong .zs-ic{stroke:var(--zs-red)}',
    '.zs-listen{flex:none;width:112px;height:112px;border-radius:50%;border:0;background:var(--zs-ink);display:flex;align-items:center;justify-content:center}',
    '.zs-listen svg{width:44px;height:44px;stroke:var(--zs-bg);stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}',
    '.zs .zs-slow{min-height:44px;border:1px solid var(--zs-soft);border-radius:999px;background:transparent;padding:0 18px;font-size:14px}',
    '.zs-syls{display:flex;gap:16px;justify-content:center;width:100%;margin-top:12px}',
    '.zs-syl{display:flex;flex-direction:column;align-items:center;gap:8px;flex:1 1 0;min-width:0;max-width:240px}',
    '.zs-syl .zs-pl{font-family:Lora,Georgia,serif;font-size:22px;font-weight:600}',
    '.zs-tg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%}',
    '.zs .zs-tb{min-height:56px;border-radius:10px;border:1.5px solid var(--zs-line);background:transparent;display:flex;align-items:center;justify-content:center}',
    '.zs-tb svg{width:40px;height:28px}',
    '.zs .zs-tb[aria-pressed="true"]{background:var(--zs-ink);border-color:var(--zs-ink)}',
    '.zs .zs-tb.zs-right{background:var(--zs-ink);border:1.5px solid var(--zs-ink)}',
    '.zs .zs-tb.zs-wrong{background:transparent;border:2px solid var(--zs-red)}',
    '.zs-streak{flex:none;display:flex;gap:3px;align-items:center}',
    '.zs-sd{width:8px;height:8px;border-radius:50%;border:1px solid var(--zs-soft)}.zs-sd.zs-on{background:var(--zs-ink);border-color:var(--zs-ink)}',
    '.zs-res{flex:1 0 auto;display:flex;flex-direction:column;gap:18px;padding:28px 0 12px}',
    '.zs-resxp{font-family:Lora,Georgia,serif;font-size:48px;font-weight:700;line-height:1.1;color:var(--zs-ink)}',
    '.zs-row{display:flex;align-items:center;gap:12px}',
    '.zs-lv{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:13px;color:var(--zs-sub)}',
    '.zs-lv b{font-weight:400}',
    '.zs-cnt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:14px 0;border-top:1px solid var(--zs-line);border-bottom:1px solid var(--zs-line)}',
    '.zs-cnt b{display:block;font-family:Lora,Georgia,serif;font-size:28px;font-weight:600;font-variant-numeric:tabular-nums}',
    '.zs-cnt b.zs-bad{color:var(--zs-red)}',
    '.zs-cnt span{font-size:12px;color:var(--zs-sub)}',
    '.zs-sec{display:flex;flex-direction:column;gap:8px}',
    '.zs-sec h3{margin:0;font-family:Lora,Georgia,serif;font-size:17px;font-weight:600;color:var(--zs-ink)}',
    '.zs-pass{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:15px;font-variant-numeric:tabular-nums}',
    '.zs-forgot{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}',
    '.zs-forgot li{display:flex;flex-direction:column;padding:8px 12px;border:1px solid var(--zs-red);border-radius:10px;max-width:100%}',
    '.zs-forgot .zs-hz{font-size:20px;white-space:nowrap;color:var(--zs-ink)}',
    '.zs-forgot span{color:var(--zs-sub);font-size:12px}',
    '.zs-forgot li.zs-more{border-color:var(--zs-line);justify-content:center;font-size:14px;color:var(--zs-sub)}',
    '.zs-tag{display:inline-block;padding:4px 10px;border-radius:8px;font-size:14px;font-weight:600}',
    '.zs-tag.zs-ok{background:var(--zs-ink);color:var(--zs-bg)}.zs-tag.zs-no{border:1px solid var(--zs-red);color:var(--zs-red)}',
    '.zs-quest{display:flex;align-items:center;gap:10px;font-size:15px}.zs-quest b{font-weight:600}',
    '.zs-qc{flex:none;width:20px;height:20px;border-radius:50%;background:var(--zs-red);display:flex;align-items:center;justify-content:center}',
    '.zs-qc svg{width:12px;height:12px;stroke:var(--zs-bg);stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round}',
    '.zs-empty{flex:1 0 auto;display:flex;align-items:center;justify-content:center;font-family:Lora,Georgia,serif;font-size:22px;font-weight:600}',
    '.zs-main.zs-left{align-items:stretch;text-align:left;justify-content:flex-start;gap:14px}',
    '.zs-q{font-size:26px;font-weight:600;line-height:1.3}',
    '.zs-bz{display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;min-height:124px;padding:8px 0;border-top:1px solid var(--zs-line);border-bottom:1px solid var(--zs-line)}',
    '.zs-bk{display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;min-height:124px;padding:8px 0}',
    '.zs .zs-chip{min-width:44px;min-height:56px;padding:4px 10px;border:1.5px solid var(--zs-ink);border-radius:10px;background:transparent;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;color:var(--zs-ink)}',
    '.zs-chip .zs-hz{font-size:22px;line-height:1.2;white-space:nowrap}',
    '.zs-cpy{font-size:13px;line-height:1.2;color:var(--zs-sub);font-family:Lora,Georgia,serif}',
    '.zs .zs-chip.zs-ok{background:var(--zs-ink);color:var(--zs-bg)}.zs-chip.zs-ok .zs-cpy{color:var(--zs-bg)}',
    '.zs .zs-chip.zs-bad{border:2px solid var(--zs-red);color:var(--zs-red)}',
    '.zs .zs-chip.zs-ghost{border:1.5px dashed var(--zs-line);color:transparent;pointer-events:none}.zs-chip.zs-ghost .zs-cpy{color:transparent}',
    '.zs-foot.zs-fcol{flex-direction:column;gap:12px;margin:0 -16px;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));background:var(--zs-band)}',
    '.zs-foot.zs-fcol.zs-ok{border-top:2px solid var(--zs-ink)}.zs-foot.zs-fcol.zs-bad{border-top:2px solid var(--zs-red)}',
    '.zs-pn{display:flex;flex-direction:column;gap:6px;text-align:left}',
    '.zs-pnh{display:flex;align-items:center;gap:10px}.zs-pnt{font-size:20px;font-weight:600}',
    '.zs-pi svg{width:22px;height:22px;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;display:block}',
    '.zs-pn.zs-ok .zs-pi svg{stroke:var(--zs-ink)}.zs-pn.zs-bad .zs-pi svg,.zs-pn.zs-bad .zs-pnt{stroke:var(--zs-red);color:var(--zs-red)}',
    '.zs-pn .zs-say{width:44px;height:44px;margin-left:auto}',
    '.zs-pcn{font-size:24px}',
    '.zs-mid{margin:auto 0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px}',
    '.zs-clz{font-size:30px;line-height:1.5;font-weight:500}',
    '.zs-gap{display:inline-block;min-width:1.6em;min-height:1.1em;border-bottom:3px solid var(--zs-red);margin:0 4px;text-align:center;font-weight:700;vertical-align:bottom}',
    '.zs-og{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:100%}',
    '.zs .zs-oc{min-height:76px;border-radius:12px;border:1.5px solid var(--zs-ink);background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px}',
    '.zs-oc .zs-hz{font-size:30px;line-height:1.2;white-space:nowrap}',
    '.zs .zs-oc.zs-right{background:var(--zs-ink);color:var(--zs-bg)}.zs-oc.zs-right .zs-cpy{color:var(--zs-bg)}',
    '.zs .zs-oc.zs-wrong{border:2px solid var(--zs-red);color:var(--zs-red)}',
    '.zs .zs-oc.zs-dim{border-color:var(--zs-line);color:var(--zs-soft)}',
    '.zs .zs-oc.zs-dim .zs-cpy,.zs .zs-fx.zs-dim .zs-cpy{color:var(--zs-soft)}',
    '.zs-fxs{display:flex;flex-direction:column;gap:10px;width:100%;margin-top:auto}',
    '.zs .zs-fx{min-height:72px;width:100%;border-radius:12px;border:1.5px solid var(--zs-ink);background:transparent;padding:10px 14px;text-align:center}',
    '.zs-fx .zs-hz{font-size:24px;line-height:1.4}',
    '.zs .zs-fx.zs-right{background:var(--zs-ink);color:var(--zs-bg)}.zs .zs-fx.zs-wrong{border:2px solid var(--zs-red);color:var(--zs-red)}.zs .zs-fx.zs-dim{border-color:var(--zs-line);color:var(--zs-soft)}',
    '.zs-mh{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.zs-cnt2{font-size:18px;font-weight:600;font-variant-numeric:tabular-nums}',
    '.zs-mg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:100%}.zs-mc{display:flex;flex-direction:column;gap:10px;min-width:0}',
    '.zs .zs-mt{min-height:64px;border-radius:12px;border:1.5px solid var(--zs-ink);background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px 8px;overflow-wrap:anywhere}',
    '.zs-mt .zs-hz{font-size:24px;line-height:1.2}.zs-mru{font-family:Lora,Georgia,serif;font-weight:600;font-size:16px;line-height:1.25}',
    '.zs .zs-mt.zs-sel{background:var(--zs-ink);color:var(--zs-bg)}.zs-mt.zs-sel .zs-cpy{color:var(--zs-bg)}',
    '.zs .zs-mt.zs-bad{border:2px solid var(--zs-red);color:var(--zs-red)}',
    '.zs .zs-mt.zs-done{border:1.5px dashed var(--zs-line);color:var(--zs-soft)}',
    '.zs-mt.zs-done .zs-cpy{color:var(--zs-soft)}',
    '.zs .zs-mt{position:relative}.zs-mx{position:absolute;top:4px;right:6px;line-height:0}',
    '.zs-mx .zs-ic{width:16px;height:16px;fill:none;stroke:var(--zs-red);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}',
    '@media (max-width:380px){.zs-big.zs-boss{font-size:clamp(40px,calc((min(100vw,480px) - 56px) / var(--n)),76px)}}'
  ].join('\n');

  function injectStyle(doc) {
    if (doc.getElementById('zs-style')) return;
    var st = doc.createElement('style');
    st.id = 'zs-style';
    st.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(st);
  }

  /* ---------------- утилиты ---------------- */
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') e.textContent = v;
      else if (k === 'cls') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) {
      if (c == null || c === false) return;
      e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return e;
  }
  function btn(cls, label, onclick, extra) {
    var a = { type: 'button', cls: cls, onclick: onclick };
    if (extra) Object.keys(extra).forEach(function (k) { a[k] = extra[k]; });
    var b = h('button', a);
    if (typeof label === 'string') b.textContent = label; else if (label) b.appendChild(label);
    return b;
  }
  var ICON = {
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    say: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14"/></svg>',
    ok: '<svg class="zs-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    no: '<svg class="zs-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  };
  var TONE_PATH = { 1: 'M6 6 H34', 2: 'M6 22 L34 6', 3: 'M6 12 Q16 28 22 22 T34 6', 4: 'M6 6 L34 22' };
  var TONE_NAME = { 1: 'Первый тон', 2: 'Второй тон', 3: 'Третий тон', 4: 'Четвёртый тон' };
  function toneSvg(t, color) {
    return '<svg viewBox="0 0 40 28" aria-hidden="true"><path d="' + TONE_PATH[t] + '" stroke="' + color +
      '" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>';
  }
  var SEAL_INFO = {
    words100: ['百', '100 слов'], words300: ['识', '300 слов'], words600: ['学', '600 слов'], hsk1: ['一', 'HSK 1'],
    boss1: ['印', 'Первый экзамен'], streak7: ['七', '7 дней'], streak30: ['月', '30 дней'],
    talk_clean: ['话', 'Без поправок'], tones100: ['声', '100 тонов'], grammar10: ['法', 'Грамматика']
  };
  var STAGE_RU = { 'new': 'новое', learning: 'учу', familiar: 'знакомые', strong: 'крепкие', mature: 'выученные' };
  var STAGE_IX = { 'new': 0, learning: 1, familiar: 2, strong: 3, mature: 4 };

  var CND = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  function cnNumLocal(n) {
    n = Math.max(0, Math.floor(n));
    if (n <= 10) return n === 10 ? '十' : CND[n];
    if (n < 20) return '十' + CND[n % 10];
    if (n < 100) return CND[Math.floor(n / 10)] + '十' + (n % 10 ? CND[n % 10] : '');
    return String(n);
  }
  function topicName(lesson, t) {
    var A = root.ZhApp;
    try { if (A && typeof A.topicTitle === 'function') { var nm = A.topicTitle(lesson, Number(t)); if (nm) return nm; } } catch (e) { /* номер */ }
    return 'Тема ' + (Number(t) + 1);
  }
  function cnNum(n) {
    var A = root.ZhApp;
    try { if (A && typeof A.cnNum === 'function') return A.cnNum(n); } catch (e) { /* локальная */ }
    return cnNumLocal(n);
  }
  function localDate(d) {
    d = d || new Date();
    var p = function (x) { return (x < 10 ? '0' : '') + x; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function lessonNum(id) { var m = /(\d+)/.exec(String(id || '')); return m ? parseInt(m[1], 10) : 0; }
  function rngOf(str) {
    var a = 2166136261;
    for (var i = 0; i < str.length; i++) { a ^= str.charCodeAt(i); a = Math.imul(a, 16777619); }
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function hzOf(w) { return w ? (w.hz || w.id) : ''; }
  function pyOf(w) { return w ? (w.pyw || w.py || '') : ''; }
  /* крупный иероглиф: размер под число знаков (--n); > 8 знаков — две строки поровну, без висячего знака */
  function bigHz(hz, extraCls) {
    var ch = Array.from(String(hz || '')), n = ch.length, kids = [hz];
    if (n > 8) {
      var k = Math.ceil(n / 2);
      kids = [h('span', null, [ch.slice(0, k).join('')]), h('span', null, [ch.slice(k).join('')])];
      n = k;
    }
    return h('div', { cls: 'zs-big zs-hz' + (extraCls ? ' ' + extraCls : ''), lang: 'zh-CN', style: '--n:' + Math.max(2, n) }, kids);
  }

  /* ---------------- речь ---------------- */
  function canSpeak() {
    return typeof root.speechSynthesis !== 'undefined' && root.speechSynthesis &&
      typeof root.SpeechSynthesisUtterance === 'function';
  }
  function speak(text, rate) {
    if (!canSpeak() || !text) return;
    try {
      root.speechSynthesis.cancel();
      var u = new root.SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = rate || 0.9;
      root.speechSynthesis.speak(u);
    } catch (e) { /* без звука */ }
  }

  /* ---------------- тоны: разбор пиньиня ---------------- */
  var MARKS = {
    'ā': ['a', 1], 'á': ['a', 2], 'ǎ': ['a', 3], 'à': ['a', 4],
    'ē': ['e', 1], 'é': ['e', 2], 'ě': ['e', 3], 'è': ['e', 4],
    'ī': ['i', 1], 'í': ['i', 2], 'ǐ': ['i', 3], 'ì': ['i', 4],
    'ō': ['o', 1], 'ó': ['o', 2], 'ǒ': ['o', 3], 'ò': ['o', 4],
    'ū': ['u', 1], 'ú': ['u', 2], 'ǔ': ['u', 3], 'ù': ['u', 4],
    'ǖ': ['ü', 1], 'ǘ': ['ü', 2], 'ǚ': ['ü', 3], 'ǜ': ['ü', 4],
    'ń': ['n', 2], 'ň': ['n', 3], 'ǹ': ['n', 4], 'ḿ': ['m', 2]
  };
  var SYL_RE = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(iang|iong|uang|ueng|ian|iao|ing|uai|uan|üan|ang|eng|ong|ai|ao|an|ei|en|er|ia|ie|in|iu|ou|ua|ui|un|uo|ue|üe|ün|ü|a|o|e|i|u)$/;
  function stripMarks(s) {
    var plain = '', tone = 0, marks = 0;
    var src = String(s || '').normalize ? String(s || '').normalize('NFC') : String(s || '');
    for (var i = 0; i < src.length; i++) {
      var c = src.charAt(i), m = MARKS[c];
      if (m) { plain += m[0]; tone = m[1]; marks++; } else plain += c === 'v' ? 'ü' : c;
    }
    return { plain: plain, tone: tone, marks: marks };
  }
  function validPlain(p) {
    var m = SYL_RE.exec(p);
    if (!m) return false;
    if (!m[1] && /^[iuü]/.test(m[2])) return false;    // без инициали — только через y/w
    if (m[1] && m[2] === 'er') return false;
    return true;
  }
  /* слог → {raw, plain, tone 0..4, erhua} или null (не слог) */
  function parseSyllable(s) {
    var raw = String(s || '').toLowerCase().replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüńňǹḿ]/g, '');
    if (!raw) return null;
    var st = stripMarks(raw);
    if (st.marks > 1) return null;
    if (validPlain(st.plain)) return { raw: raw, plain: st.plain, tone: st.tone, erhua: false };
    if (st.plain.length > 1 && st.plain.slice(-1) === 'r' && validPlain(st.plain.slice(0, -1)))
      return { raw: raw, plain: st.plain, tone: st.tone, erhua: true };
    return null;
  }
  function segOne(str, k, first) {
    if (k === 1) {
      if (!first && /^[aoe]/.test(stripMarks(str).plain)) return [];
      return parseSyllable(str) ? [[str]] : [];
    }
    var out = [];
    for (var i = 1; i < str.length; i++) {
      var head = str.slice(0, i);
      if (!first && /^[aoe]/.test(stripMarks(head).plain)) continue;
      if (!parseSyllable(head)) continue;
      segOne(str.slice(i), k - 1, false).forEach(function (rest) { out.push([head].concat(rest)); });
    }
    return out;
  }
  function segParts(parts, n) {
    if (!parts.length) return n === 0 ? [[]] : [];
    var out = [], left = parts.length - 1;
    for (var k = 1; k <= n - left; k++) {
      var heads = segOne(parts[0], k, true);
      if (!heads.length) continue;
      var tails = segParts(parts.slice(1), n - k);
      heads.forEach(function (a) { tails.forEach(function (b) { out.push(a.concat(b)); }); });
    }
    return out;
  }
  /* пиньинь слова → n слогов (строки) или null */
  function splitPinyin(py, n) {
    var parts = String(py || '').toLowerCase().trim().split(/[\s'’ʼ‘\-·]+/).filter(Boolean);
    if (!parts.length || n < 1) return null;
    var cands = segParts(parts, n);
    if (cands.length > 1) {
      var one = cands.filter(function (c) { return c.every(function (x) { return stripMarks(x).marks === 1; }); });
      if (one.length) cands = one;
    }
    return cands.length === 1 ? cands[0] : null;
  }
  /* задания тренажёра: слова из 1–2 иероглифов с разбираемым пиньинем */
  function toneTasks(words) {
    var seen = {}, out = [];
    (words || []).forEach(function (w) {
      var hz = hzOf(w), chars = Array.from(hz || '');
      if (!chars.length || chars.length > 2 || !/^[㐀-鿿]+$/.test(hz) || !w.py) return;
      // 一 и 不 меняют тон по соседу (yí ge, bú shì) — словарный тон расходится с произношением
      if (chars.length > 1 && /[一不]/.test(hz)) return;
      var syl = null;
      if (w.pys) {
        var ps = String(w.pys).trim().split(/\s+/);
        if (ps.length === chars.length) syl = ps;
      }
      if (!syl) syl = splitPinyin(w.py, chars.length);
      if (!syl) return;
      var items = syl.map(function (s) {
        var p = parseSyllable(s);
        return { raw: s, plain: p ? p.plain : s, tone: p ? p.tone : 0, ask: !!(p && p.tone > 0 && !p.erhua) };
      });
      if (!items.some(function (x) { return x.ask; })) return;
      // третий + третий: первый слог произносится вторым тоном (nǐ hǎo → ní hǎo)
      if (items.length === 2 && items[0].tone === 3 && items[1].tone === 3) return;
      var key = hz + '|' + w.py;
      if (seen[key]) return;
      seen[key] = 1;
      out.push({ word: w, hz: hz, py: pyOf(w), syls: items });
    });
    return out;
  }

  /* ---------------- занятие: общий каркас ---------------- */
  var GAP_MS = 120000, MAX_SEC = 3600;
  function Pg() { return root.ZhProgress; }
  function tzNow() { return -new Date().getTimezoneOffset(); }
  /* ts событий строго растёт: session блока идёт после его последнего answer, следующий блок — после session
     (при равном ts порядок по id случаен — ответ ушёл бы в счёт соседнего пункта плана) */
  var lastTs = 0;
  function tsNow() { var t = Date.now(); if (t <= lastTs) t = lastTs + 1; lastTs = t; return t; }
  var EMPTY_STATE = { srs: {}, xp: 0, level: 1, levelXp: 0, nextLevelXp: 300, lessons: {}, seals: [], due: [] };

  function Session(holder, rootEl, opts) {
    var A = root.ZhApp || null;
    this.holder = holder;
    this.root = rootEl;
    this.opts = opts;
    this.kind = opts.kind;
    this.before = Array.isArray(opts._before) ? opts._before
      : (A && Array.isArray(A.events) ? A.events.slice() : []);
    var own = (opts.words || []).map(function (w) { return { id: hzOf(w), lesson: w.lesson, topic: w.topic }; });
    this.allWords = A && Array.isArray(A.words) && A.words.length ? A.words : own;
    this.hsk = A ? A.hsk : null;
    var dict = this.dict = {};
    (opts.words || []).forEach(function (w) { if (hzOf(w)) dict[hzOf(w)] = w; });
    this.events = [];
    this.answers = 0;
    this.S0 = this.replay(this.before);
    this.cur = this.S0;
    this.activeMs = 0;
    this.lastAct = Date.now();
    this.ended = false;
    this.sessionDone = false;
    this.closed = false;
    this.stats = { cards: 0, ok: 0, miss: 0, syl: 0, sylOk: 0, best: 0, score: 0, total: 0 };
    this.forgot = [];
    this.box = h('div', { cls: 'zs', 'data-kind': this.kind });
    rootEl.appendChild(this.box);
    var self = this;
    this.kbd = false;
    this.onKey = function (e) { self.kbd = true; if (e.key === 'Escape' && !self.sheetOpen) { e.preventDefault(); self.exit(); } };
    this.onPtr = function () { self.kbd = false; };
    document.addEventListener('keydown', this.onKey);
    document.addEventListener('pointerdown', this.onPtr, true);
  }
  var SP = Session.prototype;

  SP.replay = function (evs) {
    var P = Pg();
    if (!P || typeof P.replay !== 'function') return EMPTY_STATE;
    try { return P.replay(evs, this.allWords, { hsk: this.hsk }) || EMPTY_STATE; } catch (e) { return EMPTY_STATE; }
  };
  SP.touch = function () {
    var now = Date.now(), gap = now - this.lastAct;
    if (gap > 0 && gap <= GAP_MS) this.activeMs += gap;
    this.lastAct = now;
  };
  SP.emit = function (kind, fields) {
    this.touch();
    var P = Pg();
    var ts = tsNow();
    var ev = P && P.newEvent ? P.newEvent(kind, fields, ts, tzNow(), 'session')
      : Object.assign({ id: String(Math.random()), ts: ts, tz: tzNow(), dev: 'session', kind: kind }, fields);
    this.events.push(ev);
    if (kind === 'answer' || kind === 'tone') this.answers++;
    try { if (typeof this.opts.record === 'function') this.opts.record(kind, fields); } catch (e) { /* запись — забота sync */ }
    this.cur = this.replay(this.before.concat(this.events));
    this.updXp();
  };
  SP.lim = function (def) { var n = this.opts.limit; return typeof n === 'number' && n > 0 ? Math.min(n, def) : def; };
  SP.xpGain = function () { return Math.max(0, (this.cur.xp || 0) - (this.S0.xp || 0)); };
  SP.updXp = function () { if (this.xpEl) this.xpEl.textContent = '+' + this.xpGain(); };

  /* шапка: × + произвольная середина + XP */
  /* шапка: × + середина + справа XP (или свой узел right — у тонов серия) */
  SP.head = function (middle, exitLabel, right) {
    var self = this;
    var x = btn('zs-x', null, function () { self.exit(); }, { 'aria-label': exitLabel || 'Закончить занятие' });
    x.innerHTML = ICON.x;
    this.xpEl = right ? null : h('div', { cls: 'zs-xp', 'aria-label': 'Опыт за занятие' }, ['+' + this.xpGain()]);
    return h('div', { cls: 'zs-head' }, [x, middle, right || this.xpEl]);
  };
  /* смена экрана: фокус на контейнер содержимого (tabindex=-1, без кольца); с клавиатуры — на focusEl */
  SP.paint = function (nodes, focusEl) {
    this.box.innerHTML = '';
    var self = this;
    if (this.opts.chain && this.opts.chain.strip) nodes = [this.opts.chain.strip()].concat(nodes);
    nodes.forEach(function (n) { if (n) self.box.appendChild(n); });
    var main = this.box.querySelector('.zs-main,.zs-res');
    if (main) main.setAttribute('tabindex', '-1');
    var target = this.kbd && focusEl ? focusEl : main;
    if (target && typeof target.focus === 'function') { try { target.focus({ preventScroll: true }); } catch (e) { /* нет фокуса */ } }
  };
  SP.wordMeta = function (w) {
    var o = this.opts;
    return {
      lesson: w && w.lesson != null ? w.lesson : (o.lesson || null),
      topic: w && w.topic != null ? w.topic : (o.topic == null ? null : o.topic)
    };
  };
  SP.addForgot = function (w) {
    var hz = hzOf(w);
    if (!this.forgot.some(function (x) { return hzOf(x) === hz; })) this.forgot.push(w);
  };

  SP.start = function () {
    if (this.kind === 'boss') return this.startBoss();
    if (this.kind === 'tones') return this.startTones();
    if (this.kind === 'build') return this.startBuild();
    if (this.kind === 'cloze') return this.startCloze();
    if (this.kind === 'match') return this.startMatch();
    if (this.kind === 'gdrill') return this.startGdrill();
    return this.startCards();
  };
  SP.exit = function () {
    if (this.closed) return;
    if (this.ended) return this.done();
    this.gdFlushAll();
    if (this.answers > 0) return this.finish({ aborted: true });
    this.done();
  };
  SP.done = function () {
    if (this.closed) return;
    this.destroy();
    var cb = this.opts.onDone;
    if (typeof cb === 'function') cb();
  };
  SP.destroy = function () {
    if (this.closed) return;
    this.closed = true;
    if (this.flashT) { clearTimeout(this.flashT); this.flashT = null; }
    document.removeEventListener('keydown', this.onKey);
    document.removeEventListener('pointerdown', this.onPtr, true);
    if (canSpeak()) { try { root.speechSynthesis.cancel(); } catch (e) { /* нет */ } }
    if (this.box && this.box.parentNode) this.box.parentNode.removeChild(this.box);
  };
  SP.again = function () {
    var o2 = Object.assign({}, this.opts, {
      _before: this.before.concat(this.events), state: this.cur, _attempt: (this.opts._attempt || 1) + 1
    });
    var r = this.root, holder = this.holder;
    this.destroy();
    var s = new Session(holder, r, o2);
    holder.cur = s;
    s.start();
  };
  SP.finish = function (extra) {
    if (this.ended) return;
    this.ended = true;
    if (extra && extra.empty) {
      if (this.opts.chain) { this.destroy(); this.opts.chain.next(this, false); return; }
      this.renderEmpty(); return;
    }
    this.gdFlushAll();
    if (!this.sessionDone) {
      this.touch();
      this.sessionDone = true;
      this.seconds = Math.min(MAX_SEC, Math.round(this.activeMs / 1000));
      this.emit('session', { mode: this.kind, seconds: this.seconds, lesson: this.opts.lesson || this.kindLesson || null,
        full: !(extra && extra.aborted) });   // full — блок дошёл до конца (план дня, progress.js §5)
    }
    if (canSpeak()) { try { root.speechSynthesis.cancel(); } catch (e) { /* нет */ } }
    if (this.opts.chain) { this.destroy(); this.opts.chain.next(this, !!(extra && extra.aborted)); return; }
    this.renderResult(extra || {});
  };

  /* ---------------- карточки: тема и повторение ---------------- */
  SP.cardTitle = function () {
    if (KIND_NAME[this.kind]) return KIND_NAME[this.kind];
    if (this.kind === 'review') {
      /* в занятии у новичка блок слов — только новые слова урока: так и называем */
      var srs = (this.S0 && this.S0.srs) || {}, pk = this.opts.pick || [];
      return pk.length && pk.every(function (hz) { return !srs[hz]; }) ? 'Новые слова' : 'Повторение';
    }
    var t = this.opts.topic;
    return t == null ? 'Урок ' + lessonNum(this.opts.lesson) : topicName(this.opts.lesson, t);
  };
  SP.startCards = function () {
    var o = this.opts, dict = this.dict, list;
    if (this.kind === 'review' && Array.isArray(o.pick)) {
      var seenP = {};
      list = o.pick.filter(function (hz) { if (!dict[hz] || seenP[hz]) return false; seenP[hz] = 1; return true; })
        .map(function (hz) { return dict[hz]; });
    } else if (this.kind === 'review') {
      var due = (o.state && Array.isArray(o.state.due) ? o.state.due : this.S0.due) || [];
      var srs = this.S0.srs || {}, seen = {};
      list = due.filter(function (hz) { if (!dict[hz] || seen[hz]) return false; seen[hz] = 1; return true; })
        .map(function (hz, i) { return { w: dict[hz], i: i, r: srs[hz] }; });
      list.sort(function (a, b) {
        var da = a.r ? a.r.d : Infinity, db = b.r ? b.r.d : Infinity;
        if (da !== db) return da - db;
        var ba = a.r ? a.r.b : 0, bb = b.r ? b.r.b : 0;
        return ba !== bb ? ba - bb : a.i - b.i;
      });
      list = list.slice(0, 20).map(function (x) { return x.w; });
    } else {
      var seen2 = {};
      list = (o.words || []).filter(function (w) { var k = hzOf(w); if (!k || seen2[k]) return false; seen2[k] = 1; return true; });
    }
    if (!list.length) return this.finish({ empty: true });
    this.queue = list.slice();
    this.uniq = list.map(hzOf);
    this.seg = {};
    this.idx = 0;
    this.renderCard(false);
  };
  SP.segBar = function () {
    var self = this, cur = hzOf(this.queue[this.idx]);
    var done = this.uniq.filter(function (k) { return self.seg[k] === 'ok'; }).length;
    return h('div', { cls: 'zs-segs', role: 'img', 'aria-label': 'Пройдено ' + done + ' из ' + this.uniq.length },
      this.uniq.map(function (k) {
        var s = self.seg[k];
        return h('span', { cls: 'zs-seg' + (s === 'miss' ? ' zs-miss' : s === 'ok' ? ' zs-ok' : k === cur ? ' zs-cur' : '') });
      }));
  };
  /* пиньинь над словами и перевод по нажатию (gloss.js); без данных — простой текст */
  function ZG() { var g = root.ZhGloss; return g && g.ready ? g : null; }
  function glossNodes(doc, text, o) {
    var g = ZG();
    return g && g.parts(String(text || '')) ? g.nodes(doc, String(text), o) : null;
  }
  function exampleNode(ex, hz) {
    var gn = glossNodes(root.document, ex, {});
    if (gn) {
      gn.forEach(function (n) { if (n.nodeType === 1 && n.getAttribute('data-g') === hz) n.classList.add('zs-exkey'); });
      return h('div', { cls: 'zs-hz', lang: 'zh-CN' }, gn);
    }
    var kids = [], parts = String(ex).split(hz);
    parts.forEach(function (p, i) {
      if (p) kids.push(p);
      if (i < parts.length - 1) kids.push(h('b', { text: hz }));
    });
    return h('div', { cls: 'zs-hz', lang: 'zh-CN' }, kids);
  }
  function dotsNode(n, total) {
    var a = [];
    for (var i = 0; i < total; i++) a.push(h('span', { cls: 'zs-dot' + (i < n ? ' zs-on' : '') }));
    return h('span', { cls: 'zs-dots', 'aria-hidden': 'true' }, a);
  }
  SP.renderCard = function (revealed) {
    var self = this, w = this.queue[this.idx], hz = hzOf(w), P = Pg();
    var kids = [
      h('div', { cls: 'zs-cap' }, [this.cardTitle() + ' · ' + (this.idx + 1) + ' / ' + this.queue.length]),
      bigHz(hz)
    ];
    var focus;
    if (revealed) {
      if (pyOf(w)) kids.push(h('div', { cls: 'zs-py' }, [pyOf(w)]));
      if (w.ru) kids.push(h('div', { cls: 'zs-ru' }, [w.ru]));
      if (canSpeak()) {
        var say = btn('zs-say', null, function () { speak(hz, 0.9); }, { 'aria-label': 'Произнести' });
        say.innerHTML = ICON.say;
        kids.push(say);
      }
      if (w.ex) {
        kids.push(h('div', { cls: 'zs-ex' }, [w.expy ? h('div', { cls: 'zs-expy' }, [w.expy]) : null,
          exampleNode(w.ex, hz), w.ex_ru ? h('div', { cls: 'zs-exru' }, [w.ex_ru]) : null]));
      }
      var rec = (this.cur.srs || {})[hz];
      var st0 = P && P.stageOf ? P.stageOf(rec) : 'new';
      /* срок ещё не наступил (уже повторяли сегодня или рано) — по FSRS ступень от «Помню» сегодня не растёт: стрелку не показываем */
      var early = rec && typeof this.cur.today === 'number' && rec.d > this.cur.today;
      var st1 = early ? st0 : P && P.stageOf ? P.stageOf({ b: rec ? Math.min(rec.b + 1, 7) : 1, d: 0 }) : 'learning';
      kids.push(h('div', { cls: 'zs-stage' }, [dotsNode(STAGE_IX[st1], 4),
        STAGE_RU[st0] + (st1 !== st0 ? ' → ' + STAGE_RU[st1] : '')]));
      var no = btn('zs-btn zs-miss', 'Не помню', function () { self.answerCard(false); });
      var yes = btn('zs-btn zs-pri', 'Помню', function () { self.answerCard(true); });
      this.paint([this.head(this.segBar()), h('div', { cls: 'zs-main' }, kids), h('div', { cls: 'zs-foot' }, [no, yes])], yes);
      return;
    }
    focus = btn('zs-btn zs-pri', 'Показать', function () { self.touch(); self.renderCard(true); });
    this.paint([this.head(this.segBar()), h('div', { cls: 'zs-main' }, kids), h('div', { cls: 'zs-foot' }, [focus])], focus);
  };
  SP.answerCard = function (ok) {
    if (this.ended) return;
    var w = this.queue[this.idx], hz = hzOf(w), m = this.wordMeta(w);
    this.emit('answer', { word: hz, ok: !!ok, mode: this.kind === 'review' ? 'review' : 'card', lesson: m.lesson, topic: m.topic });
    this.stats.cards++;
    if (ok) {
      this.stats.ok++;
      if (this.seg[hz] !== 'miss') this.seg[hz] = 'ok';
    } else {
      this.stats.miss++;
      this.seg[hz] = 'miss';
      this.addForgot(w);
      var at = this.idx + 4;
      if (at <= this.queue.length) this.queue.splice(at, 0, w); else this.queue.push(w);
    }
    this.idx++;
    if (this.idx >= this.queue.length) return this.finish({});
    this.renderCard(false);
  };

  /* ---------------- экзамен урока ---------------- */
  var BOSS_PASS = 0.8;
  function optField(type) { return type === 'ru2zh' ? 'hz' : type === 'py' ? 'py' : 'ru'; }
  function optValue(w, field) {
    if (field === 'hz') return hzOf(w);
    if (field === 'py') return String(pyOf(w)).trim();
    return String((w && w[field]) || '').trim();
  }
  SP.bossWords = function () {
    var L = String(this.opts.lesson), ws = (this.opts.words || []).filter(function (w) { return String(w.lesson) === L; });
    if (!ws.length) ws = (this.opts.words || []).map(function (w) { return Object.assign({}, w, { lesson: L }); });
    return ws;
  };
  SP.startBoss = function () {
    var P = Pg(), o = this.opts, dict = this.dict, att = o._attempt || 1;
    this.seed = String(o.lesson) + '|' + localDate() + (att > 1 ? '#' + att : '');
    this.lessonWordsList = this.bossWords();
    var src = this.lessonWordsList.map(function (w) { return Object.assign({}, w, { id: hzOf(w) }); });
    var qs = P && P.bossQuestions ? P.bossQuestions(o.lesson, src, this.seed) : [];
    this.qs = (qs || []).filter(function (q) { return dict[q.word]; });
    if (!this.qs.length) return this.finish({ empty: true });
    this.qi = 0;
    this.stats.total = this.qs.length;
    this.stats.score = 0;
    this.prepQuestion();
    this.renderBoss();
  };
  SP.bossOptions = function (q, qi) {
    var w = this.dict[q.word], field = optField(q.type), rnd = rngOf(this.seed + '|' + qi);
    var right = optValue(w, field), used = {};
    used[right.toLowerCase()] = 1;
    var pool = this.lessonWordsList.filter(function (x) { return hzOf(x) !== hzOf(w); });
    var same = shuffle(pool.filter(function (x) { return x.topic === q.topic; }), rnd);
    var other = shuffle(pool.filter(function (x) { return x.topic !== q.topic; }), rnd);
    var picked = [];
    same.concat(other).forEach(function (x) {
      if (picked.length >= 3) return;
      var v = optValue(x, field), k = v.toLowerCase();
      if (!v || used[k]) return;
      used[k] = 1;
      picked.push({ w: x, text: v, right: false });
    });
    return shuffle([{ w: w, text: right, right: true }].concat(picked), rnd);
  };
  SP.prepQuestion = function () {
    this.curQ = this.qs[this.qi];
    this.curOpts = this.bossOptions(this.curQ, this.qi);
    this.choice = null;
  };
  SP.renderBoss = function () {
    var self = this, q = this.curQ, w = this.dict[q.word], hz = hzOf(w), N = this.qs.length, k = this.stats.score;
    var title = h('div', { cls: 'zs-bossh' }, [
      h('span', { cls: 'zs-seal zs-hz', 'aria-hidden': 'true' }, ['印']),
      h('div', { style: 'text-align:left;min-width:0' }, [
        h('div', { cls: 'zs-t' }, ['Экзамен урока ' + cnNum(lessonNum(this.opts.lesson))]),
        h('div', { cls: 'zs-cap' }, ['вопрос ' + (this.qi + 1) + ' из ' + N + ' · верно ' + k])
      ])
    ]);
    var bar = h('div', { cls: 'zs-bar', role: 'img', 'aria-label': 'Верно ' + k + ' из ' + N + ', порог 80%' }, [
      h('i', { style: 'width:' + (100 * k / N).toFixed(1) + '%' }),
      h('span', { cls: 'zs-mark', style: 'left:80%' }),
      h('span', { cls: 'zs-marklbl', style: 'left:80%', 'aria-hidden': 'true' }, ['80%'])
    ]);
    var prompt = [], topicCap = q.topic != null ? h('div', { cls: 'zs-cap' }, [topicName(this.opts.lesson, q.topic)]) : null;
    if (q.type === 'ru2zh') {
      prompt.push(h('div', { cls: 'zs-cap' }, ['Как сказать']), h('div', { cls: 'zs-ru', style: 'font-size:26px' }, [w.ru || '']));
    } else if (q.type === 'audio' && canSpeak()) {
      var lis = btn('zs-listen', null, function () { speak(hz, 0.9); }, { 'aria-label': 'Прослушать' });
      lis.innerHTML = ICON.say;
      prompt.push(h('div', { cls: 'zs-cap' }, ['Что прозвучало']), lis);
    } else if (q.type === 'audio') {
      prompt.push(h('div', { cls: 'zs-cap' }, ['Что значит']), h('div', { cls: 'zs-py', style: 'font-size:32px' }, [pyOf(w) || hz]));
    } else {
      prompt.push(h('div', { cls: 'zs-cap' }, [q.type === 'py' ? 'Как читается' : 'Что значит']),
        bigHz(hz, 'zs-boss'));
    }
    prompt.push(topicCap);
    var answered = this.choice != null;
    var opts = h('div', { cls: 'zs-opts', role: 'group', 'aria-label': 'Варианты ответа' }, this.curOpts.map(function (op, i) {
      var cls = 'zs-opt';
      var mark = null;
      if (answered && op.right) { cls += ' zs-right'; mark = 'ok'; }
      else if (answered && i === self.choice) { cls += ' zs-wrong'; mark = 'no'; }
      var b = btn(cls, null, function () { self.pickBoss(i); }, { disabled: answered });
      b.appendChild(op.text && optField(q.type) === 'hz' ? h('span', { cls: 'zs-hz', lang: 'zh-CN' }, [op.text]) : document.createTextNode(op.text));
      if (mark) {
        var ic = h('span', { role: 'img', 'aria-label': mark === 'ok' ? 'Верно' : 'Неверно' });
        ic.innerHTML = ICON[mark];
        b.appendChild(ic);
      }
      return b;
    }));
    prompt.push(opts);
    var next = btn(answered ? 'zs-btn zs-pri' : 'zs-btn', 'Дальше', function () { self.nextBoss(); }, { disabled: !answered });
    this.paint([this.head(title, 'Выйти из экзамена'), bar, h('div', { cls: 'zs-main' }, prompt), h('div', { cls: 'zs-foot' }, [next])],
      answered ? next : null);
    if (!answered && q.type === 'audio' && canSpeak() && !this.spoke) { this.spoke = true; speak(hz, 0.9); }
  };
  SP.pickBoss = function (i) {
    if (this.choice != null || this.ended) return;
    var q = this.curQ, op = this.curOpts[i], w = this.dict[q.word];
    this.choice = i;
    this.emit('answer', { word: q.word, ok: !!op.right, mode: 'boss', lesson: this.opts.lesson || null, topic: q.topic == null ? null : q.topic });
    if (op.right) this.stats.score++; else this.addForgot(w);
    this.renderBoss();
  };
  SP.nextBoss = function () {
    if (this.choice == null || this.ended) return;
    this.qi++;
    this.spoke = false;
    if (this.qi >= this.qs.length) {
      this.bossDone = true;
      this.emit('boss', { lesson: this.opts.lesson || null, score: this.stats.score, total: this.qs.length });
      return this.finish({});
    }
    this.prepQuestion();
    this.renderBoss();
  };

  /* ---------------- тоны ---------------- */
  var STREAK_GOAL = 10, TONE_MAX = 20;
  SP.startTones = function () {
    var tasks = toneTasks(this.opts.words);
    if (!tasks.length) return this.finish({ empty: true });
    this.tasks = shuffle(tasks, Math.random).slice(0, this.lim(TONE_MAX));
    this.ti = 0;
    this.streak = 0;
    this.prepTone();
    this.renderTone();
  };
  SP.prepTone = function () { this.sel = {}; this.checked = false; };
  SP.renderTone = function () {
    var self = this, t = this.tasks[this.ti], dots = [];
    for (var i = 0; i < STREAK_GOAL; i++) dots.push(h('span', { cls: 'zs-sd' + (i < this.streak ? ' zs-on' : '') }));
    var mid = h('div', { style: 'flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left' }, [
      h('div', { cls: 'zs-tt' }, ['Тоны · ' + (t.syls.length > 1 ? 'пары' : 'слоги')]),
      h('div', { cls: 'zs-cap' }, [this.streak + ' подряд из ' + STREAK_GOAL])
    ]);
    var streak = h('div', { cls: 'zs-streak', role: 'img', 'aria-label': 'Серия верных: ' + this.streak + ' из ' + STREAK_GOAL }, dots);
    var kids = [];
    if (canSpeak()) {
      var lis = btn('zs-listen', null, function () { self.touch(); speak(t.hz, 0.9); }, { 'aria-label': 'Прослушать' });
      lis.innerHTML = ICON.say;
      kids.push(lis, btn('zs-slow', 'Медленнее', function () { self.touch(); speak(t.hz, 0.6); }));
    }
    if (this.checked) {
      kids.push(h('div', { cls: 'zs-hz', lang: 'zh-CN', style: 'font-size:48px' }, [t.hz]), h('div', { cls: 'zs-py' }, [t.py]));
    }
    var syls = h('div', { cls: 'zs-syls' }, t.syls.map(function (s, si) {
      var col = [h('div', { cls: 'zs-pl' }, [s.plain])];
      if (!s.ask) { col.push(h('div', { cls: 'zs-cap' }, ['без тона'])); return h('div', { cls: 'zs-syl' }, col); }
      var grid = h('div', { cls: 'zs-tg', role: 'group', 'aria-label': 'Тон слога ' + s.plain }, [1, 2, 3, 4].map(function (tn) {
        var on = self.sel[si] === tn, cls = 'zs-tb';
        if (self.checked && tn === s.tone) cls += ' zs-right';
        else if (self.checked && on) cls += ' zs-wrong';
        var label = TONE_NAME[tn] + (on ? ', выбран' : '') + (self.checked && tn === s.tone ? ', верный' : '');
        var b = btn(cls, null, function () { self.pickTone(si, tn); },
          { 'aria-label': label, 'aria-pressed': on ? 'true' : 'false', disabled: self.checked, 'data-tone': self.checked ? tn : null });
        var col = self.checked ? (tn === s.tone ? '#f4efe4' : on ? '#c8301f' : '#1c1a17') : (on ? '#f4efe4' : '#1c1a17');
        b.innerHTML = toneSvg(tn, col);
        return b;
      }));
      col.push(grid);
      return h('div', { cls: 'zs-syl' }, col);
    }));
    kids.push(syls);
    var ready = t.syls.every(function (s, si) { return !s.ask || self.sel[si]; });
    var foot = this.checked ? btn('zs-btn zs-pri', 'Дальше', function () { self.nextTone(); })
      : btn('zs-btn zs-pri', 'Проверить', function () { self.checkTone(); }, { disabled: !ready });
    this.paint([this.head(mid, 'Закончить', streak), h('div', { cls: 'zs-main' }, kids), h('div', { cls: 'zs-foot' }, [foot])],
      this.checked ? foot : null);
  };
  SP.pickTone = function (si, tn) {
    if (this.checked) return;
    this.touch();
    this.sel[si] = tn;
    this.renderTone();
    if (!this.kbd) return;
    var b = this.box.querySelectorAll('.zs-syl')[si];
    b = b && b.querySelectorAll('.zs-tb')[tn - 1];
    if (b) { try { b.focus({ preventScroll: true }); } catch (e) { /* нет */ } }
  };
  SP.checkTone = function () {
    if (this.checked || this.ended) return;
    var self = this, t = this.tasks[this.ti];
    var asked = t.syls.map(function (s, i) { return { s: s, i: i }; }).filter(function (x) { return x.s.ask; });
    if (!asked.every(function (x) { return self.sel[x.i]; })) return;
    var good = asked.filter(function (x) { return self.sel[x.i] === x.s.tone; }).length, ok = good === asked.length;
    /* CONTRACT.md: одно событие на задание; у пары syllable — из двух слогов */
    this.emit('tone', { syllable: asked.map(function (x) { return x.s.raw; }).join(''), ok: ok });
    this.stats.syl += asked.length;
    this.stats.sylOk += good;
    this.streak = ok ? this.streak + 1 : 0;
    this.stats.best = Math.max(this.stats.best, this.streak);
    this.checked = true;
    this.renderTone();
  };
  SP.nextTone = function () {
    if (!this.checked || this.ended) return;
    this.ti++;
    if (this.streak >= STREAK_GOAL || this.ti >= this.tasks.length) return this.finish({});
    this.prepTone();
    this.renderTone();
  };

  /* ---------------- новые виды: build / cloze / match / gdrill ---------------- */
  var KIND_NAME = { build: 'Составь предложение', cloze: 'Выбери слово', match: 'Найди пары', gdrill: 'Грамматика' };
  var FMT_NAME = { build: 'Составь предложение', cloze: 'Выбери слово', fix: 'Найди верное' };
  var NEWK = { build: 1, cloze: 1, match: 1, gdrill: 1 };
  var MATCH_HZ_MAX = 6;
  var PICK_MAX = 10, MATCH_N = 5, GDRILL_MAX = 12, FLASH_MS = 700;

  function sameArr(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function validToks(t) { return Array.isArray(t) && t.length >= 2 && t.every(function (x) { return typeof x === 'string' && x; }); }
  function validAt(s) {
    var a = s && s.at;
    return validToks(s && s.tok) && Array.isArray(a) && a.length === 2 && a[0] % 1 === 0 && a[1] % 1 === 0 &&
      a[0] >= 0 && a[0] < a[1] && a[1] <= s.tok.length;
  }
  /* пиньинь токенов: только из поля tp (длина = tok); иначе фишки без пиньиня */
  function tokPinyin(s) {
    var tp = s && s.tp, n = s.tok.length;
    if (Array.isArray(tp) && tp.length === n) return tp.map(function (x) { return typeof x === 'string' ? x.trim() : ''; });
    return s.tok.map(function () { return ''; });
  }
  /* пиньинь всего предложения: py, если есть, иначе tp через пробел */
  function sentPy(s) {
    if (s && typeof s.py === 'string' && s.py) return s.py;
    return s && Array.isArray(s.tp) ? s.tp.filter(Boolean).join(' ') : '';
  }
  /* границы токенов [a, b) в строке cn (с пунктуацией) или null */
  function spanInCn(cn, tok, a, b) {
    var pos = 0, st = -1, en = -1;
    for (var i = 0; i < tok.length; i++) {
      var j = cn.indexOf(tok[i], pos);
      if (j < 0) return null;
      if (i === a) st = j;
      pos = j + tok[i].length;
      if (i === b - 1) en = pos;
    }
    return st >= 0 && en >= 0 ? [st, en] : null;
  }

  SP.sentFor = function (hz) {
    var m = this.opts.sentences, s = m && m[hz];
    return s && typeof s === 'object' ? s : null;
  };
  SP.seedOf = function (salt) {
    var att = this.opts._attempt || 1, base = this.kind === 'gdrill' ? 'gdrill|' + this.opts.topicKey : this.kind;
    return localDate() + '|' + base + '|' + salt + (att > 1 ? '#' + att : '');
  };
  /* слова пула для занятия: просроченные, потом по ступени (слабее раньше), остальное — детерминированный порядок */
  SP.pickWords = function (accept) {
    var o = this.opts, srs = this.S0.srs || {}, rnd = rngOf(this.seedOf('pick'));
    var dueArr = (o.state && Array.isArray(o.state.due) ? o.state.due : this.S0.due) || [];
    var due = {}, seen = {}, list = [];
    dueArr.forEach(function (k, i) { if (due[k] == null) due[k] = i; });
    (o.words || []).forEach(function (w) {
      var k = hzOf(w);
      if (!k || seen[k]) return;
      seen[k] = 1;
      if (accept(w)) list.push(w);
    });
    var keyed = shuffle(list, rnd).map(function (w, i) {
      var k = hzOf(w), r = srs[k];
      return { w: w, i: i, d: due[k] == null ? -1 : due[k], b: r && r.b ? r.b : 0 };
    });
    keyed.sort(function (a, b) {
      var ad = a.d >= 0, bd = b.d >= 0;
      if (ad !== bd) return ad ? -1 : 1;
      if (ad && a.d !== b.d) return a.d - b.d;
      if (a.b !== b.b) return a.b - b.b;
      return a.i - b.i;
    });
    return keyed.map(function (x) { return x.w; });
  };
  SP.metaOf = function (hz) {
    var w = this.dict[hz], k = this.opts.topicKey;
    if (w && w.lesson != null) return { lesson: w.lesson, topic: w.topic == null ? null : w.topic };
    if (k) {
      var i = String(k).lastIndexOf(':');
      if (i > 0) { var tp = Number(String(k).slice(i + 1)); return { lesson: String(k).slice(0, i), topic: isFinite(tp) ? tp : null }; }
    }
    return this.wordMeta(w);
  };
  /* gdrill: слово получает РОВНО ОДИН answer за занятие (ok = все его задания верны), иначе SRS растёт до трёх раз за сессию;
     остальные виды — по одному заданию на слово, эмит сразу */
  SP.emitAnswer = function (hz, ok, mode, segIdx, fw) {
    var g = this.kind === 'gdrill' && this.gd ? this.gd[hz] : null;
    if (!g) return this.emitWord(hz, ok, mode, segIdx, fw);
    if (segIdx != null) this.segSt[segIdx] = ok ? 'ok' : 'miss';
    if (g.sent) return;
    g.done++;
    g.ok = g.ok && !!ok;
    g.mode = mode;
    if (fw) g.fw = fw;
    if (g.done >= g.total) this.gdFlushWord(hz);
  };
  SP.gdFlushWord = function (hz) {
    var g = this.gd && this.gd[hz];
    if (!g || g.sent || !g.done) return;
    g.sent = true;
    this.emitWord(hz, g.ok, g.mode, null, g.fw);
  };
  /* досрочное завершение: слова с частью выполненных заданий эмитят один answer по выполненным; без выполненных — ничего */
  SP.gdFlushAll = function () {
    var self = this;
    if (this.kind !== 'gdrill' || !this.gd) return;
    Object.keys(this.gd).forEach(function (hz) { self.gdFlushWord(hz); });
  };
  SP.emitWord = function (hz, ok, mode, segIdx, fw) {
    var m = this.metaOf(hz);
    this.emit('answer', { word: hz, ok: !!ok, mode: mode, lesson: m.lesson, topic: m.topic });
    this.stats.cards++;
    if (ok) this.stats.ok++;
    else { this.stats.miss++; this.addForgot(this.dict[hz] || fw || { hz: hz }); }
    if (segIdx != null) this.segSt[segIdx] = ok ? 'ok' : 'miss';
  };
  SP.segBar2 = function () {
    var st = this.segSt, cur = this.segCur, done = st.filter(function (x) { return x === 'ok'; }).length;
    return h('div', { cls: 'zs-segs', role: 'img', 'aria-label': 'Пройдено ' + done + ' из ' + st.length }, st.map(function (s, i) {
      return h('span', { cls: 'zs-seg' + (s === 'miss' ? ' zs-miss' : s === 'ok' ? ' zs-ok' : i === cur ? ' zs-cur' : '') });
    }));
  };
  SP.capOf = function (fmt) {
    var tt = this.opts.topicTitle, cn = tt && tt.cn;
    return this.kind === 'gdrill' ? 'Грамматика · ' + (cn ? cn + ' · ' : '') + FMT_NAME[fmt] : FMT_NAME[fmt];
  };
  SP.frame = function (cap, kids, foot, focusEl, cls) {
    this.paint([this.head(this.segBar2()),
      h('div', { cls: 'zs-main zs-left' + (cls ? ' ' + cls : '') }, [h('div', { cls: 'zs-cap' }, [cap])].concat(kids)), foot], focusEl);
  };
  SP.panelNode = function (ok, kids, sayText) {
    var head = [h('span', { cls: 'zs-pi', 'aria-hidden': 'true', html: ok ? ICON.ok : ICON.no }),
      h('span', { cls: 'zs-pnt zs-serif', text: ok ? 'Верно' : 'Не совсем' })];
    if (sayText && canSpeak()) {
      var say = btn('zs-say', null, function () { speak(sayText, 0.9); }, { 'aria-label': 'Произнести предложение' });
      say.innerHTML = ICON.say;
      head.push(say);
    }
    return h('div', { cls: 'zs-pn ' + (ok ? 'zs-ok' : 'zs-bad'), role: 'status' }, [h('div', { cls: 'zs-pnh' }, head)].concat(kids));
  };
  /* «почему так» после ошибки: фраза (why предложения или подсказка задания) и ссылка на тему грамматики.
     Тему рисует оболочка (opts.onTopic) листом поверх занятия; после закрытия фокус возвращается на ссылку. */
  SP.lessonNodes = function (t, text) {
    var self = this, o = this.opts, out = [];
    if (text) out.push(h('div', { cls: 'zs-why' }, [text]));
    var name = t.g && o.gnames ? o.gnames[t.g] : '';
    if (name && typeof o.onTopic === 'function') {
      var b = btn('zs-tl', null, function () {
        self.sheetOpen = true;
        o.onTopic(t.g, function () { self.sheetOpen = false; self.touch(); try { b.focus({ preventScroll: true }); } catch (e) { /* нет фокуса */ } });
      }, { 'data-g': t.g });
      b.appendChild(h('span', { text: 'Тема: ' + name }));
      b.insertAdjacentHTML('beforeend', ICON.go);
      out.push(b);
    }
    return out;
  };
  SP.footWith = function (b, panel, ok) {
    return h('div', { cls: 'zs-foot' + (panel ? ' zs-fcol ' + (ok ? 'zs-ok' : 'zs-bad') : '') }, [panel, b]);
  };
  SP.beginTasks = function () {
    this.ti = 0;
    this.segSt = this.tasks.map(function () { return null; });
    this.stats.total = this.tasks.length;
    this.prepTask();
    this.renderTask();
  };
  SP.prepTask = function () {
    var t = this.tasks[this.ti];
    this.segCur = this.ti;
    this.checked = false;
    this.choice = null;
    if (t.fmt === 'build') {
      var rnd = rngOf(this.seedOf('bank|' + t.word + '|' + this.ti)), idx = t.tok.map(function (x, i) { return i; }), order, tries = 0;
      do { order = shuffle(idx, rnd); tries++; }
      while (tries < 30 && sameArr(order.map(function (i) { return t.tok[i]; }), t.tok));
      this.bank = order;
      this.ans = [];
    }
  };
  SP.renderTask = function () {
    var f = this.tasks[this.ti].fmt;
    if (f === 'build') return this.renderBuild(null);
    if (f === 'cloze') return this.renderCloze();
    return this.renderFix();
  };
  SP.nextTask = function () {
    if (!this.checked || this.ended) return;
    this.touch();
    this.ti++;
    if (this.ti >= this.tasks.length) return this.finish({});
    this.prepTask();
    this.renderTask();
  };

  /* --- стартеры --- */
  SP.mkBuild = function (hz, s) {
    return { fmt: 'build', word: hz, tok: s.tok.slice(), cn: s.cn || s.tok.join(''), py: sentPy(s), ru: s.ru || '', pys: tokPinyin(s),
      why: typeof s.why === 'string' ? s.why : '', g: typeof s.g === 'string' ? s.g : '' };
  };
  SP.startBuild = function () {
    var self = this;
    var ws = this.pickWords(function (w) { var s = self.sentFor(hzOf(w)); return !!s && validToks(s.tok); }).slice(0, this.lim(PICK_MAX));
    if (ws.length < 3) return this.finish({ empty: true });
    this.tasks = ws.map(function (w) { return self.mkBuild(hzOf(w), self.sentFor(hzOf(w))); });
    this.beginTasks();
  };
  /* дистракторы: слова пула ДРУГИХ тем (слова той же темы — частые синонимы ключа, два верных ответа) без слов с тем же
     русским значением (общее слово ≥ 4 букв вне скобок), число иероглифов как у ключа (иначе ближайшее), без повторов и ключа */
  var DIS_BAD = /[\s\u2026.,;:!?'"()\[\]{}<>\/\\*+=~·•、。，；：！？“”‘’「」『』（）【】《》—–-]/;
  var DIS_MAXLEN = 4;
  function ruWords(ru) {
    var t = String(ru == null ? '' : ru), prev, out = {};
    do { prev = t; t = t.replace(/[(（][^()（）]*[)）]/g, ' '); } while (t !== prev);
    t.toLowerCase().replace(/ё/g, 'е').split(/[^a-zа-я]+/).forEach(function (x) { if (x.length >= 4) out[x] = 1; });
    return out;
  }
  function ruShare(a, b) {
    return Object.keys(a).some(function (k) { return b[k]; });
  }
  SP.clozeDistractors = function (w, key, cn) {
    var rnd = rngOf(this.seedOf('dis|' + hzOf(w))), L = Array.from(key).length, seen = {}, cand = [];
    var kd = this.dict[key], keyRu = ruWords(w.ru), kr2 = ruWords(kd && kd !== w ? kd.ru : '');
    Object.keys(kr2).forEach(function (k) { keyRu[k] = 1; });
    seen[key] = 1;
    (this.opts.words || []).forEach(function (x) {
      var k = hzOf(x);
      if (!k || seen[k]) return;
      seen[k] = 1;
      if (cn.indexOf(k) >= 0) return;
      if (DIS_BAD.test(k) || Array.from(k).length > DIS_MAXLEN) return;
      if (x.lesson === w.lesson && x.topic === w.topic) return;
      if (ruShare(keyRu, ruWords(x.ru))) return;
      cand.push(x);
    });
    var keyed = shuffle(cand, rnd).map(function (x, i) {
      return { x: x, i: i, d: Math.abs(Array.from(hzOf(x)).length - L) };
    });
    keyed.sort(function (a, b) { return a.d - b.d || a.i - b.i; });
    if (keyed.length < 3) return null;
    return keyed.slice(0, 3).map(function (k) { return { text: hzOf(k.x), py: String(pyOf(k.x)).trim(), right: false }; });
  };
  SP.mkClozeWord = function (w, s) {
    var hz = hzOf(w), a = s.at[0], b = s.at[1], key = s.tok.slice(a, b).join(''), cn = s.cn || s.tok.join('');
    if (cnCount(cn, key) !== 1) return null;
    var sp = spanInCn(cn, s.tok, a, b);
    var pre = sp ? cn.slice(0, sp[0]) : s.tok.slice(0, a).join(''), post = sp ? cn.slice(sp[1]) : s.tok.slice(b).join('');
    var kp = tokPinyin(s).slice(a, b);
    var dis = this.clozeDistractors(w, key, cn);
    if (!dis) return null;
    var opts = shuffle([{ text: key, py: kp.every(Boolean) ? kp.join('') : '', right: true }].concat(dis), rngOf(this.seedOf('copt|' + hz)));
    return { fmt: 'cloze', word: hz, pre: pre, post: post, key: key, cn: cn, py: sentPy(s), ru: s.ru || '', opts: opts };
  };
  SP.startCloze = function () {
    var self = this;
    var ws = this.pickWords(function (w) { return validAt(self.sentFor(hzOf(w))); });
    var tasks = [];
    ws.forEach(function (w) {
      if (tasks.length >= self.lim(PICK_MAX)) return;
      var t = self.mkClozeWord(w, self.sentFor(hzOf(w)));
      if (t) tasks.push(t);
    });
    if (tasks.length < 3) return this.finish({ empty: true });
    this.tasks = tasks;
    this.beginTasks();
  };
  /* gdrill: предложение берётся ТОЛЬКО из самого drill-элемента (cn/ru/tok/tp), не из sentences и не из словаря */
  function cnCount(cn, key) {
    var n = 0, i = cn.indexOf(key);
    while (i >= 0) { n++; i = cn.indexOf(key, i + 1); }
    return n;
  }
  function drillBuildOk(d) {
    return validToks(d.tok) && Array.isArray(d.tp) && d.tp.length === d.tok.length && !!spanInCn(d.cn, d.tok, 0, d.tok.length);
  }
  function drillClozeOpts(d) {
    var key = d.key, seen = {}, texts = [];
    if (typeof key !== 'string' || !key || cnCount(d.cn, key) !== 1 || !Array.isArray(d.opts)) return null;
    seen[key] = 1;
    d.opts.forEach(function (x) { if (typeof x === 'string' && x && !seen[x]) { seen[x] = 1; texts.push(x); } });
    if (d.opts.indexOf(key) < 0 || texts.length < 3) return null;
    return [key].concat(texts.slice(0, 3));
  }
  SP.startGdrill = function () {
    var o = this.opts, self = this, G = o.grammar && o.topicKey ? o.grammar[o.topicKey] : null;
    var drill = G && Array.isArray(G.drill) ? G.drill : [];
    var m = String(o.topicKey || '').lastIndexOf(':');
    if (m > 0) this.kindLesson = String(o.topicKey).slice(0, m);
    var rnd = rngOf(this.seedOf('mix')), lists = { build: [], cloze: [], fix: [] }, seenW = {};
    drill.forEach(function (d) {
      if (!d || !d.w || seenW[d.w] || typeof d.cn !== 'string' || !d.cn) return;
      seenW[d.w] = 1;
      if (drillBuildOk(d)) lists.build.push(d);
      if (drillClozeOpts(d)) lists.cloze.push(d);
      if (typeof d.wrong === 'string' && d.wrong && d.wrong !== d.cn) lists.fix.push(d);
    });
    var order = shuffle(['build', 'cloze', 'fix'], rnd), ptr = { build: 0, cloze: 0, fix: 0 }, tasks = [], moved = true;
    Object.keys(lists).forEach(function (k) { lists[k] = shuffle(lists[k], rnd); });
    var gmax = this.lim(GDRILL_MAX);
    while (tasks.length < gmax && moved) {
      moved = false;
      order.forEach(function (f) {
        if (tasks.length >= gmax || ptr[f] >= lists[f].length) return;
        var d = lists[f][ptr[f]++], t = f === 'build' ? self.mkBuildDrill(d) : f === 'fix' ? self.mkFix(d) : self.mkClozeDrill(d);
        moved = true;
        if (t) tasks.push(t);
      });
    }
    if (tasks.length < 3) return this.finish({ empty: true });
    this.tasks = tasks;
    this.gd = {};
    tasks.forEach(function (t) {
      var g = self.gd[t.word] || (self.gd[t.word] = { total: 0, done: 0, ok: true, mode: null, sent: false, fw: t.fw });
      g.total++;
    });
    this.beginTasks();
  };
  SP.mkBuildDrill = function (d) {
    var t = this.mkBuild(d.w, d), ru = typeof d.ru === 'string' ? d.ru : '';
    t.cn = d.cn;
    t.py = d.tp.join(' ');
    t.fw = { hz: d.w, ru: ru };
    t.tip = typeof d.tip === 'string' ? d.tip : '';
    t.why = '';
    t.g = this.opts.topicKey || '';
    return t;
  };
  SP.mkClozeDrill = function (d) {
    var texts = drillClozeOpts(d), key = d.key, i = d.cn.indexOf(key), ru = typeof d.ru === 'string' ? d.ru : '';
    if (!texts) return null;
    /* пиньинь вариантов — из gloss.json (у частиц-дистракторов нет записи в словаре уроков); нет данных — без пиньиня у всех */
    var g = ZG(), allPy = !!g && texts.every(function (x) { return !!g.py(x); });
    var opts = shuffle(texts, rngOf(this.seedOf('copt|' + d.w + '|' + key))).map(function (x) {
      return { text: x, py: allPy ? g.py(x) : '', right: x === key };
    });
    return { fmt: 'cloze', word: d.w, pre: d.cn.slice(0, i), post: d.cn.slice(i + key.length), key: key, cn: d.cn,
      py: Array.isArray(d.tp) ? d.tp.join(' ') : '', ru: ru, tip: typeof d.tip === 'string' ? d.tip : '', opts: opts, fw: { hz: d.w, ru: ru }, g: this.opts.topicKey || '' };
  };
  SP.mkFix = function (d) {
    var ru = typeof d.ru === 'string' ? d.ru : '';
    if (typeof d.wrong !== 'string' || !d.wrong || d.wrong === d.cn) return null;
    var vars = shuffle([{ cn: d.cn, right: true }, { cn: d.wrong, right: false }], rngOf(this.seedOf('fix|' + d.w)));
    return { fmt: 'fix', word: d.w, vars: vars, cn: d.cn, ru: ru, py: Array.isArray(d.tp) ? d.tp.join(' ') : '', tip: d.tip || '', fw: { hz: d.w, ru: ru }, g: this.opts.topicKey || '' };
  };

  /* --- build: составь предложение --- */
  function chipKids(tok, py) {
    return [h('span', { cls: 'zs-hz', lang: 'zh-CN', text: tok }), py ? h('span', { cls: 'zs-cpy', text: py }) : null];
  }
  SP.renderBuild = function (focusIdx) {
    var self = this, t = this.tasks[this.ti], n = t.tok.length, checked = this.checked, ans = this.ans;
    var inAns = {}, bad = {}, els = {};
    ans.forEach(function (ci, k) { inAns[ci] = 1; if (checked && !t.ok && t.tok[ci] !== t.tok[k]) bad[ci] = 1; });
    function chip(ci, cls, label, fn) {
      var b = btn(cls, null, fn, { 'data-ci': ci, 'aria-label': label + ' ' + t.tok[ci], disabled: checked });
      chipKids(t.tok[ci], t.pys && t.pys[ci]).forEach(function (k) { if (k) b.appendChild(k); });
      els[ci] = b;
      return b;
    }
    var zone = h('div', { cls: 'zs-bz', role: 'group', 'aria-label': 'Ответ' }, ans.map(function (ci) {
      return chip(ci, 'zs-chip' + (checked ? (t.ok ? ' zs-ok' : bad[ci] ? ' zs-bad' : '') : ''), 'Убрать', function () { self.buildBack(ci); });
    }));
    var bank = h('div', { cls: 'zs-bk', role: 'group', 'aria-label': 'Слова' }, this.bank.map(function (ci) {
      if (inAns[ci]) {
        var g = h('span', { cls: 'zs-chip zs-ghost', 'aria-hidden': 'true' });
        chipKids(t.tok[ci], t.pys && t.pys[ci]).forEach(function (k) { if (k) g.appendChild(k); });
        return g;
      }
      return chip(ci, 'zs-chip', 'Добавить', function () { self.buildPick(ci); });
    }));
    var kids = [h('div', { cls: 'zs-q zs-serif' }, [t.ru || 'Составь предложение']), zone, bank];
    var foot, focus = null, panel = null;
    if (!checked) {
      var chk = btn('zs-btn zs-pri', 'Проверить', function () { self.buildCheck(); }, { disabled: ans.length < n });
      foot = this.footWith(chk, null);
      focus = ans.length === n ? chk : (focusIdx != null ? els[focusIdx] : null) || null;
    } else {
      var tipNode = t.tip ? h('div', { cls: 'zs-exru' }, [t.tip]) : null;
      var nx = btn('zs-btn zs-pri', t.ok ? 'Дальше' : 'Понятно', function () { self.nextTask(); });
      panel = this.panelNode(t.ok, t.ok
        ? [h('div', { cls: 'zs-expy' }, [t.py]), tipNode]
        : [h('div', { cls: 'zs-pcn zs-hz', lang: 'zh-CN' }, glossNodes(root.document, t.cn, {}) || [t.cn]), h('div', { cls: 'zs-expy' }, [t.py])]
          .concat(this.lessonNodes(t, t.why || t.tip)), t.cn);
      foot = this.footWith(nx, panel, t.ok);
      focus = nx;
    }
    this.frame(this.capOf('build'), kids, foot, focus);
  };
  SP.buildPick = function (ci) {
    if (this.checked || this.ended || this.ans.indexOf(ci) >= 0) return;
    this.touch();
    this.ans.push(ci);
    this.renderBuild(ci);
  };
  SP.buildBack = function (ci) {
    if (this.checked || this.ended) return;
    var k = this.ans.indexOf(ci);
    if (k < 0) return;
    this.touch();
    this.ans.splice(k, 1);
    this.renderBuild(ci);
  };
  SP.buildCheck = function () {
    var t = this.tasks[this.ti];
    if (this.checked || this.ended || this.ans.length < t.tok.length) return;
    t.ok = sameArr(this.ans.map(function (ci) { return t.tok[ci]; }), t.tok);
    this.checked = true;
    this.emitAnswer(t.word, t.ok, 'build', this.ti, t.fw);
    this.renderBuild(null);
  };

  /* --- cloze: выбери слово --- */
  SP.renderCloze = function () {
    var self = this, t = this.tasks[this.ti], answered = this.choice != null, okChoice = answered && t.opts[this.choice].right;
    var gap = h('span', { cls: 'zs-gap', 'aria-label': answered ? null : 'Пропуск' }, [answered ? t.key : '']);
    var mid = h('div', { cls: 'zs-mid' }, [
      h('div', { cls: 'zs-clz zs-hz', lang: 'zh-CN' }, this.clozeLine(t, gap)),
      /* пиньинь предложения выдаёт пропущенное слово: до ответа блок пуст, но высота зарезервирована (zs-pyres) */
      t.py ? h('div', { cls: 'zs-expy zs-pyres' }, [answered ? t.py : '']) : null,
      t.ru ? h('div', { cls: 'zs-ru zs-serif' }, [t.ru]) : null
    ]);
    var grid = h('div', { cls: 'zs-og', role: 'group', 'aria-label': 'Варианты ответа' }, t.opts.map(function (op, i) {
      var cls = 'zs-oc';
      if (answered && op.right) cls += ' zs-right';
      else if (answered && i === self.choice) cls += ' zs-wrong';
      else if (answered) cls += ' zs-dim';
      var b = btn(cls, null, function () { self.clozePick(i); }, { disabled: answered });
      /* пиньинь варианта виден сразу: над пропуском пиньиня нет, сравнением ответ не находится */
      chipKids(op.text, op.py || '').forEach(function (k) { if (k) b.appendChild(k); });
      return b;
    }));
    var foot, focus = null;
    if (answered) {
      var nx = btn('zs-btn zs-pri', 'Дальше', function () { self.nextTask(); });
      foot = this.footWith(nx, this.panelNode(okChoice, okChoice ? [t.tip ? h('div', { cls: 'zs-exru' }, [t.tip]) : null]
        : this.lessonNodes(t, t.tip || this.clozeWhy(t, t.opts[this.choice].text)), t.cn), okChoice);
      focus = nx;
    } else {
      foot = this.footWith(btn('zs-btn', 'Дальше', function () { self.nextTask(); }, { disabled: true }), null);
    }
    this.frame(this.capOf('cloze'), [h('div', { cls: 'zs-q zs-serif' }, ['Что встанет в пропуск?']), mid, grid], foot, focus);
  };
  /* «Пропуск» во «Фразах»: ошибка в выборе слова — показываем значения верного и выбранного слова из словаря уроков */
  SP.clozeWhy = function (t, picked) {
    var d = this.dict, a = d[t.key], b = d[picked];
    function ru(w) { return w && typeof w.ru === 'string' ? w.ru.trim() : ''; }
    if (!ru(a)) return '';
    return t.key + ' — ' + ru(a) + (picked !== t.key && ru(b) ? '; ' + picked + ' — ' + ru(b) : '') + '.';
  };
  /* предложение с пропуском: слова до и после пропуска — с пиньинем и переводом по нажатию */
  SP.clozeLine = function (t, gap) {
    var doc = this.root.ownerDocument || root.document, cn = String(t.cn || ''), a = t.pre.length, b = cn.length - t.post.length, g = ZG();
    if (g && g.parts(cn) && cn.slice(0, a) === t.pre && cn.slice(b) === t.post) {
      return g.nodes(doc, cn, { ruby: true, from: 0, to: a }).concat([gap], g.nodes(doc, cn, { ruby: true, from: b, to: cn.length }));
    }
    return [t.pre, gap, t.post];
  };
  SP.clozePick = function (i) {
    if (this.choice != null || this.ended) return;
    var t = this.tasks[this.ti];
    this.choice = i;
    this.checked = true;
    this.emitAnswer(t.word, !!t.opts[i].right, 'cloze', this.ti, t.fw);
    this.renderCloze();
  };

  /* --- fix: найди верное --- */
  SP.renderFix = function () {
    var self = this, t = this.tasks[this.ti], answered = this.choice != null, okChoice = answered && t.vars[this.choice].right;
    var opts = h('div', { cls: 'zs-fxs', role: 'group', 'aria-label': 'Варианты предложения' }, t.vars.map(function (v, i) {
      var cls = 'zs-fx';
      if (answered && v.right) cls += ' zs-right';
      else if (answered && i === self.choice) cls += ' zs-wrong';
      else if (answered) cls += ' zs-dim';
      var b = btn(cls, null, function () { self.fixPick(i); }, { disabled: answered });
      var gn = glossNodes(b.ownerDocument, v.cn, { ruby: true });
      b.appendChild(gn ? h('span', { cls: 'zs-hz', lang: 'zh-CN' }, gn) : h('span', { cls: 'zs-hz', lang: 'zh-CN', text: v.cn }));
      return b;
    }));
    var foot, focus = null;
    if (answered) {
      var nx = btn('zs-btn zs-pri', 'Дальше', function () { self.nextTask(); });
      foot = this.footWith(nx, this.panelNode(okChoice, okChoice ? [t.tip ? h('div', { cls: 'zs-exru' }, [t.tip]) : null] : this.lessonNodes(t, t.tip), t.cn), okChoice);
      focus = nx;
    } else {
      foot = this.footWith(btn('zs-btn', 'Дальше', function () { self.nextTask(); }, { disabled: true }), null);
    }
    this.frame(this.capOf('fix'), [h('div', { cls: 'zs-q zs-serif' }, [t.ru || 'Какое предложение верное?']), opts], foot, focus);
  };
  SP.fixPick = function (i) {
    if (this.choice != null || this.ended) return;
    var t = this.tasks[this.ti];
    this.choice = i;
    this.checked = true;
    this.emitAnswer(t.word, !!t.vars[i].right, 'fix', this.ti, t.fw);
    this.renderFix();
  };

  /* --- match: найди пары --- */
  /* перевод для плитки: скобки с иероглифами (подсказка-ответ) вырезаются, русские пояснения остаются */
  function cleanRu(ru) {
    var t = String(ru == null ? '' : ru), prev;
    do {
      prev = t;
      t = t.replace(/[(（][^()（）]*[\u3400-\u9fff][^()（）]*[)）]/g, ' ');
    } while (t !== prev);
    return t.replace(/\s+([,.;:!?])/g, '$1').replace(/\s+/g, ' ').trim();
  }
  SP.startMatch = function () {
    var self = this, seenRu = {}, ws = [];
    /* длинные фразы (больше 6 иероглифов) в плитку не помещаются и ломают сетку — в пары не берём */
    this.pickWords(function (w) {
      return !!cleanRu(w.ru) && Array.from(hzOf(w).replace(/[\s,.;:!?'"()（）。，！？、；：“”‘’—…·~～《》\-]/g, '')).length <= MATCH_HZ_MAX;
    }).forEach(function (w) {
      var ru = cleanRu(w.ru).toLowerCase();
      if (ws.length >= self.lim(PICK_MAX) || seenRu[ru]) return;
      seenRu[ru] = 1;
      ws.push(w);
    });
    if (ws.length < 3) return this.finish({ empty: true });
    var rounds = [];
    for (var i = 0; i < ws.length; i += MATCH_N) rounds.push(ws.slice(i, i + MATCH_N));
    if (rounds.length > 1 && rounds[rounds.length - 1].length < 3) rounds.pop();
    this.rounds = rounds;
    this.allMatch = [].concat.apply([], rounds);
    this.segSt = this.allMatch.map(function () { return null; });
    this.stats.total = this.allMatch.length;
    this.ri = 0;
    this.startRound();
  };
  SP.startRound = function () {
    var ws = this.rounds[this.ri], off = 0, n = ws.length, rnd = rngOf(this.seedOf('round' + this.ri)), idx = [], i;
    for (i = 0; i < this.ri; i++) off += this.rounds[i].length;
    for (i = 0; i < n; i++) idx.push(i);
    var L = shuffle(idx, rnd), R = shuffle(idx, rnd), tries = 0;
    while (n > 1 && tries++ < 30 && L.some(function (x, k) { return x === R[k]; })) R = shuffle(idx, rnd);
    this.round = { words: ws, off: off, left: L, right: R, matched: {}, emitted: {}, sel: null, flash: null, count: 0 };
    this.renderMatch();
  };
  SP.renderMatch = function () {
    var self = this, R = this.round, ws = R.words, n = ws.length;
    var firstOpen = -1;
    for (var i = 0; i < n; i++) if (!R.matched[i]) { firstOpen = i; break; }
    this.segCur = firstOpen < 0 ? -1 : R.off + firstOpen;
    function tile(side, i) {
      var w = ws[i], isDone = !!R.matched[i], sel = !!R.sel && R.sel.side === side && R.sel.wi === i, bad = !!R.flash && R.flash[side] === i;
      var cls = 'zs-mt' + (isDone ? ' zs-done' : '') + (sel ? ' zs-sel' : '') + (bad ? ' zs-bad' : '');
      var b = btn(cls, null, function () { self.matchTap(side, i); },
        { disabled: isDone, 'aria-pressed': sel ? 'true' : 'false', 'data-w': i, 'data-side': side });
      if (bad) b.appendChild(h('span', { cls: 'zs-mx', 'aria-hidden': 'true', html: ICON.no }));
      if (side === 'l') chipKids(hzOf(w), String(pyOf(w)).trim()).forEach(function (k) { if (k) b.appendChild(k); });
      else b.appendChild(h('span', { cls: 'zs-mru', text: cleanRu(w.ru) }));
      return b;
    }
    var cols = h('div', { cls: 'zs-mg' }, [
      h('div', { cls: 'zs-mc', role: 'group', 'aria-label': 'Иероглифы' }, R.left.map(function (i) { return tile('l', i); })),
      h('div', { cls: 'zs-mc', role: 'group', 'aria-label': 'Переводы' }, R.right.map(function (i) { return tile('r', i); }))
    ]);
    var full = R.count === n;
    var nx = btn(full ? 'zs-btn zs-pri' : 'zs-btn', 'Дальше', function () { self.nextRound(); }, { disabled: !full });
    var title = h('div', { cls: 'zs-mh' }, [h('div', { cls: 'zs-tt zs-q zs-serif' }, ['Найди пары']),
      h('div', { cls: 'zs-cnt2 zs-serif', 'aria-live': 'polite' }, [(R.flash ? 'Неверно · ' : '') + R.count + ' / ' + n])]);
    this.paint([this.head(this.segBar2()),
      h('div', { cls: 'zs-main zs-left' }, [h('div', { cls: 'zs-cap' }, ['Свяжи по смыслу']), title, cols]),
      h('div', { cls: 'zs-foot' }, [nx])], full ? nx : null);
  };
  SP.matchWord = function (i, ok) {
    var R = this.round, w = R.words[i];
    if (R.emitted[i]) return;
    R.emitted[i] = true;
    this.emitAnswer(hzOf(w), ok, 'match', R.off + i, { hz: hzOf(w), py: pyOf(w), ru: w.ru });
  };
  SP.matchTap = function (side, wi) {
    var R = this.round, self = this;
    if (this.ended || this.flashT || R.matched[wi]) return;
    this.touch();
    var sel = R.sel;
    if (!sel || sel.side === side) {
      R.sel = sel && sel.side === side && sel.wi === wi ? null : { side: side, wi: wi };
      return this.renderMatch();
    }
    R.sel = null;
    var lw = side === 'r' ? sel.wi : wi, rw = side === 'r' ? wi : sel.wi;
    if (lw === rw) {
      R.matched[lw] = true;
      R.count++;
      this.matchWord(lw, true);
      return this.renderMatch();
    }
    this.matchWord(sel.wi, false); /* штрафуется только слово первой выбранной плитки */
    R.flash = { l: lw, r: rw };
    this.flashT = setTimeout(function () { self.clearFlash(); }, FLASH_MS);
    this.renderMatch();
  };
  SP.clearFlash = function () {
    if (this.flashT) { clearTimeout(this.flashT); this.flashT = null; }
    if (this.round) this.round.flash = null;
    if (!this.closed && !this.ended && this.round) this.renderMatch();
  };
  SP.nextRound = function () {
    var R = this.round;
    if (this.ended || !R || R.count < R.words.length) return;
    this.touch();
    this.ri++;
    if (this.ri >= this.rounds.length) return this.finish({});
    this.startRound();
  };

  /* ---------------- итог ---------------- */
  function pct(x) { return Math.round(Math.max(0, Math.min(1, x || 0)) * 100); }
  function progBar(a, b, label) {
    var pa = Math.max(0, Math.min(100, a)), pb = Math.max(pa, Math.min(100, b));
    return h('div', { cls: 'zs-bar', role: 'img', 'aria-label': label }, [
      h('i', { style: 'width:' + pa.toFixed(1) + '%' }),
      pb > pa ? h('i', { cls: 'zs-gain', style: 'left:' + pa.toFixed(1) + '%;width:' + (pb - pa).toFixed(1) + '%' }) : null
    ]);
  }
  SP.bossPassed = function () {
    return !!this.bossDone && this.stats.total > 0 && this.stats.score / this.stats.total >= BOSS_PASS;
  };
  SP.renderResult = function (extra) {
    var self = this, S0 = this.S0, S1 = this.cur, o = this.opts, kind = this.kind, st = this.stats;
    var label = kind === 'boss' ? 'Экзамен урока ' + cnNum(lessonNum(o.lesson)) : kind === 'tones' ? 'Тоны' : this.cardTitle();
    var min = Math.max(1, Math.round((this.seconds || 0) / 60));
    var kids = [h('div', { cls: 'zs-cap' }, [label + ' · ' + min + ' мин'])];
    kids.push(h('div', { cls: 'zs-resxp' }, ['+' + this.xpGain() + ' XP']));

    var had = {};
    (S0.seals || []).forEach(function (s) { had[s] = 1; });
    (S1.seals || []).filter(function (s) { return !had[s]; }).forEach(function (s) {
      var inf = SEAL_INFO[s] || ['印', s];
      kids.push(h('div', { cls: 'zs-row zs-newseal', 'data-seal': s, role: 'img', 'aria-label': 'Новая печать: ' + inf[1] }, [
        h('span', { cls: 'zs-seal zs-hz', 'aria-hidden': 'true' }, [inf[0]]),
        h('span', { cls: 'zs-serif', 'aria-hidden': 'true' }, ['Печать «' + inf[1] + '»'])
      ]));
    });

    var L1 = S1.level || 1, up = L1 > (S0.level || 1), next = S1.nextLevelXp;
    var lvKids = [h('div', { cls: 'zs-lv' }, [h('b', { cls: 'zs-level' }, ['Уровень ' + cnNum(L1)]),
      h('span', { cls: 'zs-cap' }, [next ? 'до ' + cnNum(L1 + 1) + ' — ' + Math.max(0, next - (S1.levelXp || 0)) + ' XP' : 'максимум'])])];
    if (next) {
      var a = up ? 0 : 100 * (S0.levelXp || 0) / next, b = 100 * (S1.levelXp || 0) / next;
      lvKids.push(progBar(a, b, 'Уровень: ' + (S1.levelXp || 0) + ' из ' + next + ' XP'));
    } else lvKids.push(progBar(100, 100, 'Максимальный уровень'));
    if (up) lvKids.push(h('div', { cls: 'zs-cap zs-lvup', style: 'color:var(--zs-red);font-weight:600' }, ['Новый уровень']));
    kids.push(h('div', { style: 'display:flex;flex-direction:column;gap:8px' }, lvKids));

    var cnt;
    if (kind === 'boss') cnt = [[this.answers, 'вопросов'], [st.score, 'верно'], [this.answers - st.score, 'ошибок', 1]];
    else if (kind === 'tones') cnt = [[st.syl, 'слогов'], [st.sylOk, 'верно'], [st.best, 'лучшая серия']];
    else if (NEWK[kind]) cnt = [[st.cards, kind === 'match' || kind === 'gdrill' ? 'слов' : 'заданий'], [st.ok, 'верно'], [st.miss, 'ошибок', 1]];
    else cnt = [[st.cards, 'карточек'], [st.ok, 'помню'], [st.miss, 'не вспомнил', 1]];
    kids.push(h('div', { cls: 'zs-cnt' }, cnt.map(function (c) {
      return h('div', null, [h('b', { cls: c[2] && c[0] > 0 ? 'zs-bad' : null }, [String(c[0])]), h('span', null, [c[1]])]);
    })));
    if (kind === 'boss') {
      var pass = this.bossPassed();
      kids.push(h('div', null, [h('span', { cls: 'zs-tag zs-verdict ' + (pass ? 'zs-ok' : 'zs-no') }, [pass ? 'Сдан' : 'Не сдан, нужно 80%'])]));
    }

    var L = o.lesson, l0 = (S0.lessons || {})[L], l1 = (S1.lessons || {})[L];
    if (kind === 'topic' && o.topic != null && l1) {
      var t0 = (l0 && l0.topics && l0.topics[o.topic]) || {}, t1 = (l1.topics && l1.topics[o.topic]) || {};
      kids.push(this.passSec('Тема', topicName(o.lesson, o.topic), t0.passed, t1.passed));
    } else if (kind === 'boss' && l1) {
      kids.push(this.passSec('Урок', 'Урок ' + lessonNum(L), l0 && l0.passed, l1.passed));
    }

    if (this.forgot.length) {
      var FMAX = 6, chips = this.forgot.slice(0, FMAX).map(function (w) {
        return h('li', null, [h('span', { cls: 'zs-hz', lang: 'zh-CN' }, [hzOf(w)]),
          h('span', null, [[pyOf(w), w.ru].filter(Boolean).join(' · ')])]);
      });
      if (this.forgot.length > FMAX) chips.push(h('li', { cls: 'zs-more' }, ['ещё ' + (this.forgot.length - FMAX)]));
      kids.push(h('div', { cls: 'zs-sec' }, [h('h3', null, ['Вернутся в повторение']), h('ul', { cls: 'zs-forgot' }, chips)]));
    }

    var q0 = {}, P1 = S1.plan;
    ((S0.plan && S0.plan.items) || []).forEach(function (q) { if (q.done) q0[q.id] = 1; });
    var qd = ((P1 && P1.items) || []).filter(function (q) { return q.done && !q0[q.id]; });
    if (qd.length) {
      kids.push(h('div', { cls: 'zs-sec' }, qd.map(function (q) {
        var qc = h('span', { cls: 'zs-qc', 'aria-hidden': 'true' });
        qc.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
        return h('div', { cls: 'zs-quest' }, [qc, h('span', null, ['План на сегодня: «' + q.title + '» — ' + P1.done + ' из ' + P1.total + ' ', h('b', null, ['+' + P1.xp])])]);
      })));
    }

    var again = btn('zs-btn', 'Ещё раз', function () { self.again(); });
    var fin = btn('zs-btn zs-pri', 'Готово', function () { self.done(); });
    this.xpEl = null;
    this.paint([h('div', { cls: 'zs-res', role: 'region', 'aria-label': 'Итог занятия' }, kids), h('div', { cls: 'zs-foot' }, [again, fin])], fin);
  };
  /* пустое занятие: только подпись и «Готово»; событие session не пишется */
  SP.renderEmpty = function () {
    var self = this;
    var msg = this.kind === 'review' ? 'Нечего повторять' : 'Нет заданий';
    var fin = btn('zs-btn zs-pri', 'Готово', function () { self.done(); });
    this.xpEl = null;
    this.paint([h('div', { cls: 'zs-res zs-empty', role: 'region', 'aria-label': msg }, [msg]), h('div', { cls: 'zs-foot' }, [fin])], fin);
  };
  SP.passSec = function (head, title, p0, p1) {
    var a = pct(p0), b = pct(p1);
    return h('div', { cls: 'zs-sec' }, [h('h3', null, [head]),
      h('div', { cls: 'zs-pass' }, [h('span', null, [title]), h('span', { cls: 'zs-passv' }, [a + '% → ' + b + '%'])]),
      progBar(a, b, 'Пройдено ' + a + '% → ' + b + '%')]);
  };

  /* ---------------- занятие: смешанная лента блоков ----------------
     Блоки по очереди FSRS (state.queue: просроченные — самое забытое первым, затем давно не повторённые):
     слова (карточки) → грамматика (тема из state.grammarQueue или новая) → фразы (сборка/пропуск по дням) →
     пары → тоны. Слова каждого блока берутся из СВЕЖЕГО состояния (после прошлых блоков), поэтому повторённое
     в этом занятии в следующие блоки не попадает. Пустой блок пропускается. Итог — один экран в конце. */
  var DAILY_N = { review: 6, gdrill: 6, phrase: 4, match: 5, tones: 5 };   // PRD; пары — 5: одна полная доска (MATCH_N), шестая пара ушла бы в отброшенный раунд
  var DAILY_NAME = { review: 'Слова', gdrill: 'Грамматика', build: 'Фразы', cloze: 'Фразы', match: 'Пары', tones: 'Тоны' };
  var DAILY_POOL = 40, DAILY_NEW = 2;
  /* план занятия на день: виды блоков по порядку (чистая функция, для тестов) */
  var PLAN_ID = { review: 'review', gdrill: 'gdrill', build: 'phrase', cloze: 'phrase', match: 'match', tones: 'tones' };
  /* plan — state.plan (progress.js): сделанные сегодня пункты пропускаются; всё сделано или plan нет — полный круг */
  function planDaily(day, plan) {
    var phrase = ((day || 0) % 2) === 0 ? 'build' : 'cloze';
    var all = ['review', 'gdrill', phrase, 'match', 'tones'];
    var done = {};
    ((plan && plan.items) || []).forEach(function (it) { if (it.done) done[it.id] = 1; });
    var left = all.filter(function (k) { return !done[PLAN_ID[k]]; });
    return left.length ? left : all;
  }
  /* слова для блока: очередь FSRS, затем непройденные слова текущего урока (новые), затем остальные */
  function dailyPool(st, dict, fresh, n) {
    var out = [], seen = {};
    function add(hz) { if (out.length < n && hz && dict[hz] && !seen[hz]) { seen[hz] = 1; out.push(hz); } }
    (st.queue || st.due || []).forEach(add);
    (fresh || []).forEach(function (hz) { if (!(st.srs || {})[hz]) add(hz); });
    return out;
  }
  function Daily(holder, rootEl, opts) {
    var A = root.ZhApp || null;
    this.holder = holder;
    this.root = rootEl;
    this.opts = opts;
    this.before = Array.isArray(opts._before) ? opts._before : (A && Array.isArray(A.events) ? A.events.slice() : []);
    var own = (opts.words || []).map(function (w) { return { id: hzOf(w), lesson: w.lesson, topic: w.topic }; });
    this.allWords = A && Array.isArray(A.words) && A.words.length ? A.words : own;
    this.hsk = A ? A.hsk : null;
    var dict = this.dict = {};
    (opts.words || []).forEach(function (w) { if (hzOf(w)) dict[hzOf(w)] = w; });
    this.events = [];
    this.S0 = SP.replay.call(this, this.before);
    this.round = opts._round || 1;
    this.plan = planDaily((this.S0.today || 0) + this.round - 1, this.round === 1 && !opts.all ? this.S0.plan : null);
    this.bi = -1;
    this.shown = 0;
    this.skipped = 0;
    this.done = [];
    this.stats = { cards: 0, ok: 0, miss: 0, seconds: 0 };
    this.forgot = [];
    this.closed = false;
  }
  var DP = Daily.prototype;
  DP.state = function () { return SP.replay.call(this, this.before.concat(this.events)); };
  DP.start = function () { this.next(null, false); };
  DP.strip = function () {
    /* пропущенные блоки (нет данных) не считаются: номер — среди показанных, всего — без пропущенных */
    var n = this.plan.length - this.skipped, at = this.shown, k = this.plan[this.bi], bars = [];
    for (var i = 1; i <= n; i++) bars.push(h('i', { cls: i < at ? 'zs-on' : i === at ? 'zs-now' : null }));
    return h('div', { cls: 'zs-chain', role: 'img', 'aria-label': 'Занятие: блок ' + at + ' из ' + n },
      [h('span', { cls: 'zs-chain-t', 'aria-hidden': 'true' }, [(DAILY_NAME[k] || 'Занятие') + ' · блок ' + at + ' из ' + n]),
        h('span', { cls: 'zs-chain-b', 'aria-hidden': 'true' }, bars)]);
  };
  /* собрать итоги блока и перейти к следующему; aborted — × посреди блока: сразу итог */
  DP.next = function (sess, aborted) {
    if (this.closed) return;
    var self = this;
    if (sess) {
      this.events = this.events.concat(sess.events);
      this.stats.cards += sess.stats.cards; this.stats.ok += sess.stats.ok; this.stats.miss += sess.stats.miss;
      if (sess.kind === 'tones') { this.stats.cards += sess.stats.syl; this.stats.ok += sess.stats.sylOk; this.stats.miss += sess.stats.syl - sess.stats.sylOk; }
      if (sess.kind === 'review') { /* карточки считают «помню/не вспомнил» в тех же полях */ }
      this.stats.seconds += sess.seconds || 0;
      sess.forgot.forEach(function (w) { if (!self.forgot.some(function (x) { return hzOf(x) === hzOf(w); })) self.forgot.push(w); });
      if (sess.answers > 0) this.done.push(sess.kind);
    }
    if (aborted) return this.summary();
    for (;;) {
      this.bi++;
      if (this.bi >= this.plan.length) return this.summary();
      var o = this.blockOpts(this.plan[this.bi]);
      if (!o) { this.skipped++; continue; }
      this.shown++;
      var s = new Session(this.holder, this.root, o);
      this.holder.cur = s;
      s.start();
      return;
    }
  };
  DP.blockOpts = function (kind) {
    var self = this, o = this.opts, st = this.state(), dict = this.dict, fresh = o.fresh || [];
    var base = {
      kind: kind, lesson: null, topic: null, state: st, record: o.record, _before: this.before.concat(this.events),
      sentences: o.sentences, grammar: o.grammar, gnames: o.gnames, onTopic: o.onTopic, limit: DAILY_N[kind] || DAILY_N.phrase,
      chain: { next: function (sess, ab) { self.next(sess, ab); }, strip: function () { return self.strip(); } },
      onDone: function () { self.summary(); }
    };
    if (kind === 'review') {
      var due = (st.due || []).filter(function (hz) { return dict[hz]; }).length;
      var pick = dailyPool(st, dict, [], DAILY_N.review);
      if (due < DAILY_N.review) {                      // мало просроченного — 1–2 новых слова текущего урока
        var add = 0;
        fresh.forEach(function (hz) { if (add < DAILY_NEW && dict[hz] && !(st.srs || {})[hz] && pick.indexOf(hz) < 0) { pick.push(hz); add++; } });
      }
      if (!pick.length) return null;
      base.pick = pick;
      base.words = pick.map(function (hz) { return dict[hz]; });
      return base;
    }
    if (kind === 'gdrill') {
      var key = this.grammarKey(st);
      if (!key) return null;
      var gt = (o.gtopics || []).filter(function (t) { return t.key === key; })[0];
      base.topicKey = key;
      base.topicTitle = { cn: gt ? gt.cn : '', ru: gt ? gt.ru : '' };
      base.words = (o.words || []).filter(function (w) { return w.lesson + ':' + w.topic === key; });
      if (!base.words.length) base.words = o.words || [];
      return base;
    }
    var pool = dailyPool(st, dict, fresh, DAILY_POOL);
    if (pool.length < 3) pool = Object.keys(dict).slice(0, DAILY_POOL);
    base.words = pool.map(function (hz) { return dict[hz]; });
    return base;
  };
  /* тема грамматики: просроченная по FSRS; если таких нет — ещё не тренированная (свежий урок первым);
     если и таких нет — та, что дольше всего не повторялась */
  DP.grammarKey = function (st) {
    var G = this.opts.grammar || {}, q = (st.grammarQueue || []).filter(function (k) { return G[k]; });
    var gtop = (st.grammar && st.grammar.topics) || {};
    if ((st.grammarDue || 0) > 0 && q.length) return q[0];
    var fresh = (this.opts.gtopics || []).filter(function (t) { return G[t.key] && !(gtop[t.key] && gtop[t.key].due != null); });
    if (fresh.length) return fresh[0].key;
    return q.length ? q[0] : null;
  };
  DP.summary = function () {
    if (this.closed) return;
    var self = this, S1 = this.state(), st = this.stats;
    if (this.holder.cur && !this.holder.cur.closed) this.holder.cur.destroy();
    this.holder.cur = null;
    if (!this.events.length) return this.finish();   // вышли, ничего не сделав, — сразу на главную
    var box = this.box = h('div', { cls: 'zs', 'data-kind': 'daily' });
    this.root.appendChild(box);
    var min = Math.max(1, Math.round(st.seconds / 60));
    var kids = [h('div', { cls: 'zs-cap' }, ['Занятие · ' + min + ' мин']),
      h('div', { cls: 'zs-resxp' }, ['+' + Math.max(0, (S1.xp || 0) - (this.S0.xp || 0)) + ' XP'])];
    var cnt = [[st.cards, 'заданий'], [st.ok, 'верно'], [st.miss, 'ошибок', 1]];
    kids.push(h('div', { cls: 'zs-cnt' }, cnt.map(function (c) {
      return h('div', null, [h('b', { cls: c[2] && c[0] > 0 ? 'zs-bad' : null }, [String(c[0])]), h('span', null, [c[1]])]);
    })));
    var dict = this.dict, left = (S1.due || []).filter(function (hz) { return dict[hz]; }).length;   // только то, что есть в словаре уроков
    kids.push(h('div', { cls: 'zs-cap' }, [left ? 'Ещё ждут повторения: ' + left : 'Всё, что пора повторить, повторено']));
    if (S1.plan) kids.push(h('div', { cls: 'zs-cap' }, ['План на сегодня: ' + S1.plan.done + ' из ' + S1.plan.total +
      (S1.plan.done === S1.plan.total ? ' — выполнен' : '')]));
    if (this.forgot.length) {
      var FMAX = 6, chips = this.forgot.slice(0, FMAX).map(function (w) {
        return h('li', null, [h('span', { cls: 'zs-hz', lang: 'zh-CN' }, [hzOf(w)]), h('span', null, [[pyOf(w), w.ru].filter(Boolean).join(' · ')])]);
      });
      if (this.forgot.length > FMAX) chips.push(h('li', { cls: 'zs-more' }, ['ещё ' + (this.forgot.length - FMAX)]));
      kids.push(h('div', { cls: 'zs-sec' }, [h('h3', null, ['Вернутся завтра']), h('ul', { cls: 'zs-forgot' }, chips)]));
    }
    if (typeof this.opts.onTalk === 'function') {
      kids.push(btn('zs-talk', 'Поговорить с собеседником', function () { self.destroy(); self.opts.onTalk(); }));
    }
    var again = btn('zs-btn', 'Ещё круг', function () { self.again(); });
    var fin = btn('zs-btn zs-pri', 'Готово', function () { self.finish(); });
    box.appendChild(h('div', { cls: 'zs-res', role: 'region', 'aria-label': 'Итог занятия', tabindex: '-1' }, kids));
    box.appendChild(h('div', { cls: 'zs-foot' }, [again, fin]));
    try { fin.focus({ preventScroll: true }); } catch (e) { /* нет фокуса */ }
  };
  DP.again = function () {
    var o2 = Object.assign({}, this.opts, { _before: this.before.concat(this.events), _round: this.round + 1 });
    this.destroy();
    var d = new Daily(this.holder, this.root, o2);
    this.holder.daily = d;
    d.start();
  };
  DP.finish = function () {
    this.destroy();
    if (typeof this.opts.onDone === 'function') this.opts.onDone();
  };
  DP.destroy = function () {
    if (this.closed) return;
    this.closed = true;
    if (this.holder.cur && !this.holder.cur.closed) this.holder.cur.destroy();
    if (this.box && this.box.parentNode) this.box.parentNode.removeChild(this.box);
  };

  /* ---------------- экспорт ---------------- */
  var KINDS = { topic: 1, review: 1, boss: 1, tones: 1, build: 1, cloze: 1, match: 1, gdrill: 1, daily: 1 };
  function mount(rootEl, opts) {
    opts = Object.assign({}, opts || {});
    if (!KINDS[opts.kind]) opts.kind = 'topic';
    injectStyle(rootEl.ownerDocument || document);
    var holder = { cur: null };
    if (opts.kind === 'daily') {
      var dl = new Daily(holder, rootEl, opts);
      holder.daily = dl;
      try { dl.start(); } catch (e) { dl.destroy(); throw e; }
      return {
        destroy: function () { dl.destroy(); },
        get session() { return holder.cur; },
        get daily() { return holder.daily; }
      };
    }
    var s = new Session(holder, rootEl, opts);
    holder.cur = s;
    try { s.start(); } catch (e) { s.destroy(); throw e; }
    return {
      destroy: function () { if (holder.cur) holder.cur.destroy(); },
      get session() { return holder.cur; }
    };
  }
  root.ZhSessions = {
    mount: mount,
    planDaily: planDaily,
    _tones: { parseSyllable: parseSyllable, splitPinyin: splitPinyin, toneTasks: toneTasks }
  };
})(typeof window !== 'undefined' ? window : this);
