// English and Spanish for pinservs.com and stores.pinservs.com. Keep both copies the same.
// English is the page's own text. Spanish comes from i18n/es.js and is put in after the page loads, and for anything added later.
// The choice is kept in this browser. ?lang=es or ?lang=en in a link sets it, and links to our other sites carry it along.
(function () {
  var KEY = 'pin_lang';
  var SUPPORTED = { en: 'English', es: 'Español' };

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var q = new URLSearchParams(location.search).get('lang');
  var lang = SUPPORTED[q] ? q : stored();
  if (SUPPORTED[q]) store(q);
  if (!SUPPORTED[lang]) {
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
    lang = /^es\b/i.test(nav) ? 'es' : 'en';
  }
  window.PinLang = lang;
  var root = document.documentElement;

  var css = document.createElement('style');
  css.textContent = 'html.i18n-wait body{opacity:0}' +
    '.lb{background:#11172e;color:#fff;font:500 15px/1.25 Figtree,Archivo,Arial,sans-serif}' +
    '.lb>div{max-width:1180px;margin:auto;padding:7px 20px;display:flex;align-items:center;justify-content:flex-end;gap:8px}' +
    '.lb p{margin:0 6px 0 0;text-align:left}.lb p span+span::before{content:" / "}' +
    '.lb a.l,.lb .lang-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 16px;border:2px solid #ffffff99;border-radius:8px;background:none;color:#fff;font:600 15px/1 Figtree,Archivo,Arial,sans-serif;text-decoration:none;cursor:pointer;white-space:nowrap}' +
    '.lb a.l:hover,.lb .lang-btn:hover{border-color:#fff;background:#ffffff1f}.lb a.l[aria-current]{background:#fff;border-color:#fff;color:#11172e}' +
    '.lb a:focus-visible,.lb button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '@media(max-width:640px){.lb>div{justify-content:space-between;gap:6px}.lb p{flex:1;font-size:13px}.lb p span{display:block}.lb p span+span::before{content:none}.lb a.l,.lb .lang-btn{padding:0 11px;font-size:14px}}' +
    '.i18n-note{margin:0 0 20px;padding:12px 16px;border-radius:12px;background:#fff3d3;font-size:14px}';
  document.head.appendChild(css);

  var D = null, PATTERNS = [];
  if (lang === 'es') {
    root.classList.add('i18n-wait');
    setTimeout(function () { root.classList.remove('i18n-wait'); }, 2500);
    var s = document.createElement('script');
    s.src = '/i18n/es.js?v=3';
    s.onload = function () { D = window.PIN_ES || {}; PATTERNS = (D.p || []).map(function (p) { return [new RegExp(p[0]), p[1]]; }); start(); };
    s.onerror = function () { root.classList.remove('i18n-wait'); };
    document.head.appendChild(s);
  }

  // ---------- translating ----------
  function norm(t) { return t.replace(/\s+/g, ' ').trim(); }
  function tr(text) {
    var k = norm(text);
    if (!k || !/[A-Za-z]/.test(k)) return null;
    var t = D.t[k];
    if (t != null) return t;
    for (var i = 0; i < PATTERNS.length; i++) {
      var m = k.match(PATTERNS[i][0]);
      if (m) return PATTERNS[i][1].replace(/\$(\d)/g, function (_, n) { var v = m[+n] || ''; return D.t[v] != null ? D.t[v] : v; });
    }
    if (k.indexOf(' · ') > 0) { // "Style · detail · detail": translate each part
      var parts = k.split(' · '), hit = false;
      var out = parts.map(function (p) { var x = tr(p); if (x != null) { hit = true; return x; } return p; });
      if (hit) return out.join(' · ');
    }
    return null;
  }
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1 };
  function skipped(el) {
    for (; el && el !== document.body; el = el.parentNode) {
      if (el.nodeType === 1 && (SKIP[el.nodeName] || el.hasAttribute('data-no-i18n'))) return true;
    }
    return false;
  }
  function doText(node) {
    var v = node.nodeValue;
    var t = tr(v);
    if (t == null || t === norm(v)) return;
    var lead = /^[.,:;!?)]/.test(t) ? '' : v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
    node.nodeValue = lead + t + trail;
  }
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v) { var t = tr(v); if (t != null && t !== v) el.setAttribute(ATTRS[i], t); }
    }
  }
  function walk(rootEl) {
    if (!rootEl || skipped(rootEl.nodeType === 1 ? rootEl : rootEl.parentNode)) return;
    if (rootEl.nodeType === 3) { doText(rootEl); return; }
    if (rootEl.nodeType !== 1) return;
    doAttrs(rootEl);
    var w = document.createTreeWalker(rootEl, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { if (n.nodeType === 1 && (SKIP[n.nodeName] || n.hasAttribute('data-no-i18n'))) { if (n.nodeName === 'TEXTAREA') doAttrs(n); return NodeFilter.FILTER_REJECT; } return NodeFilter.FILTER_ACCEPT; }
    });
    var n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  function head() {
    var t = tr(document.title); if (t) document.title = t;
    ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]'].forEach(function (sel) {
      var m = document.querySelector(sel); if (m) { var x = tr(m.getAttribute('content') || ''); if (x) m.setAttribute('content', x); }
    });
  }
  function legalNote() {
    var h1 = document.querySelector('#v-privacy h1'); if (!h1) return;
    var p = document.createElement('p'); p.className = 'i18n-note'; p.setAttribute('data-no-i18n', ''); p.style.marginTop = '16px';
    p.innerHTML = 'Esta es una traducción de cortesía. Si hay alguna diferencia, la versión en inglés es la que aplica. <a href="?lang=en#privacy">Ver en inglés</a>';
    h1.insertAdjacentElement('afterend', p);
  }
  // A select's answer is its option's words, so keep the English ones as the value before they are translated.
  function keepValues() { Array.prototype.forEach.call(document.querySelectorAll('option:not([value])'), function (o) { o.setAttribute('value', o.textContent); }); }
  var started = false;
  function start() {
    if (started || !D) return;
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); return; }
    started = true;
    root.lang = 'es';
    keepValues(); head(); walk(document.body); legalNote();
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'characterData') { if (!skipped(m.target.parentNode)) doText(m.target); }
        else if (m.type === 'attributes') { if (!skipped(m.target)) doAttrs(m.target); }
        else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    var tt = new MutationObserver(function () { var t = tr(document.title); if (t && t !== document.title) document.title = t; });
    if (document.querySelector('title')) tt.observe(document.querySelector('title'), { childList: true });
    root.classList.remove('i18n-wait');
  }

  // ---------- "Change your language" bar, at the very top of every page ----------
  function withLang(l) { var u = new URL(location.href); u.searchParams.set('lang', l); return u.pathname + u.search + u.hash; }
  function bar() {
    if (document.querySelector('.lb')) return;
    var el = document.createElement('div'); el.className = 'lb'; el.setAttribute('data-no-i18n', ''); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Change your language / Cambia tu idioma');
    var box = document.createElement('div');
    box.innerHTML = '<p><span lang="en">Change your language</span><span lang="es">Cambia tu idioma</span></p>' + Object.keys(SUPPORTED).map(function (l) {
      return '<a class="l" data-lang="' + l + '" lang="' + l + '" href="' + withLang(l).replace(/"/g, '%22').replace(/&/g, '&amp;') + '"' + (l === lang ? ' aria-current="true"' : '') + '>' + SUPPORTED[l] + '</a>'; }).join('');
    // The address can change while the page is open (a tab, a product), so the link is made again on click.
    box.addEventListener('click', function (e) { var a = e.target.closest('a[data-lang]'); if (a) { a.href = withLang(a.dataset.lang); store(a.dataset.lang); } });
    el.appendChild(box); document.body.insertBefore(el, document.body.firstChild);
  }
  // As soon as the page has a body, so nothing jumps.
  if (document.body) bar(); else { var early = new MutationObserver(function () { if (document.body) { early.disconnect(); bar(); } }); early.observe(root, { childList: true }); }
  // Our other sites open in the same language.
  function carry() {
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      if (!/^https:\/\/(stores\.|portal\.)?pinservs\.com(\/|$|\?|#)|^https:\/\/(shellby|stitchbee)\.shop/.test(a.href) || a.closest('.lb')) return;
      var u = new URL(a.href); u.searchParams.set('lang', lang); a.href = u.href;
    });
  }
  if (stored() || lang === 'es') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', carry); else carry(); }
})();
