/* Pinservs ads. One script for every brand website:
     <script async src="https://pinservs.com/ads.js" data-site="baycast"></script>
   It shows ads just above the page's footer. Several ads take turns as a slideshow. To choose the spot yourself, put
     <div data-pinservs-ad></div>
   anywhere on the page. Ads are managed at https://ads.pinservs.com/admin
   No cookies, no tracking: it only counts that an ad was seen or clicked. */
(function () {
  var me = document.currentScript;
  if (!me || !me.dataset.site || window.__pinservsAds) return;
  window.__pinservsAds = 1;
  var SECONDS = 8, MOST = 8; // time for each ad, and how many different ads one page can show
  var site = me.dataset.site, API = me.dataset.api || "https://ads.pinservs.com";
  // Never on sign-in, account, checkout or dashboard pages
  if (/^\/(account|admin|members?|checkout|cart|login|success)(\/|\.|$)/i.test(location.pathname)) return;

  function spots() {
    var own = document.querySelectorAll("[data-pinservs-ad]");
    if (own.length) return [].slice.call(own);
    var foot = document.querySelectorAll(me.dataset.before || "body > footer, footer");
    foot = foot[foot.length - 1];
    if (!foot) return [];
    var d = document.createElement("div");
    foot.parentNode.insertBefore(d, foot);
    return [d];
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  var CSS = ":host{display:block;clear:both}*{box-sizing:border-box}"
    + ".w{max-width:970px;margin:28px auto;padding:0 16px;font:16px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#142030;text-align:left}"
    + ".s{display:grid}.s>a{grid-area:1/1;opacity:0;visibility:hidden;transition:opacity .5s,visibility .5s}.s>a.on{opacity:1;visibility:visible}.pic{align-self:center}"
    + "a{display:block;position:relative;color:inherit;text-decoration:none;background:#fff;border:1px solid #cfd6df;border-radius:12px;overflow:hidden}"
    + "a:focus-visible{outline:3px solid #2743e6;outline-offset:3px}"
    + ".t{height:100%;display:flex;align-items:center;gap:12px 24px;flex-wrap:wrap;padding:30px 22px 20px}.t div{flex:1 1 260px;min-width:0}"
    + "b{display:block;font-size:20px;line-height:1.2;overflow-wrap:anywhere}p{margin:4px 0 0;color:#4d5870}"
    + ".b{background:#142030;color:#fff;font-weight:600;border-radius:99px;padding:11px 20px}a:hover .b{background:#2743e6}"
    + "img{display:block;width:100%;height:auto;max-height:280px;object-fit:contain}"
    + ".c{display:flex;width:max-content;margin:6px auto 0;background:#142030;border-radius:99px;padding:0 6px}button{width:26px;height:26px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center}button:focus-visible{outline:2px solid #fff;outline-offset:-3px;border-radius:99px}"
    + ".d::before{content:'';width:8px;height:8px;border-radius:50%;background:#fff;opacity:.45}.d[aria-current]::before{opacity:1;width:16px;border-radius:9px}.p::before{content:'';width:8px;height:10px;border:solid #fff;border-width:0 3px}.p.off::before{border-width:5px 0 5px 9px;border-color:transparent transparent transparent #fff;width:0;height:0}"
    + "@media(min-width:700px){.big .t{padding:34px 48px 30px}.big b{font-size:36px}.big p{font-size:21px;margin-top:8px}.big .b{font-size:19px;padding:15px 28px}}"
    + "@media(prefers-reduced-motion:reduce){.s>a{transition:none}}small{position:absolute;top:0;left:0;background:#142030;color:#fff;font-size:12px;line-height:1;padding:5px 9px;border-radius:0 0 8px 0}"
    + "@media(max-width:520px){small{font-size:10px;padding:3px 6px;border-radius:0 0 6px 0}}";

  function slide(ad) {
    var a = el("a");
    a.href = ad.href; a.target = "_blank"; a.rel = "sponsored noopener";
    if (ad.image) {
      var i = el("img"); i.alt = ad.alt || ""; i.src = ad.image; a.className = "pic"; a.appendChild(i);
    } else {
      var t = el("div", "t"), x = el("div");
      var c = (ad.colors || []).filter(function (v) { return /^#[0-9a-f]{6}$/i.test(v); });
      x.appendChild(el("b", "", ad.headline));
      if (ad.body) { var p = el("p", "", ad.body); if (c.length === 5) p.style.color = c[2]; x.appendChild(p); }
      t.appendChild(x);
      if (ad.button) { var bt = el("span", "b", ad.button); if (c.length === 5) { bt.style.background = c[3]; bt.style.color = c[4]; } t.appendChild(bt); }
      if (c.length === 5) { a.style.background = c[0]; a.style.color = c[1]; if (c[0] !== "#ffffff") a.style.borderColor = c[0]; }
      a.appendChild(t);
    }
    a.appendChild(el("small", "", "Ad"));
    return a;
  }

  // Shows one ad, or a slideshow when there are several
  function draw(spot, ads, house) {
    var root = spot.attachShadow ? spot.attachShadow({ mode: "open" }) : spot;
    var st = el("style"); st.textContent = CSS; root.appendChild(st);
    var w = el("div", "w"), box = el("div", "s"), at = 0, seen = {}, onScreen = false, held = false, stopped = false, next, view, dots = [];
    w.setAttribute("role", "complementary"); w.setAttribute("aria-label", "Advertisement");
    var list = ads.map(function (ad) { return { id: ad.id, a: slide(ad) }; });
    list.forEach(function (s) {
      box.appendChild(s.a);
      var img = s.a.querySelector("img");
      if (img) img.onerror = function () { // leave out a picture that won't load
        var n = list.indexOf(s); if (n < 0) return;
        list.splice(n, 1); s.a.remove(); if (dots[n]) { dots[n].remove(); dots.splice(n, 1); }
        if (!list.length) { spot.remove(); return; }
        show(at > n ? at - 1 : at % list.length);
        if (list.length < 2 && bar) bar.remove();
      };
    });
    // Next to picture ads, text ads fill the same space, so their words are larger
    if (ads.length > 1 && ads.some(function (ad) { return ad.image; })) box.className = "s big";
    w.appendChild(box); root.appendChild(w);

    var bar = null, pause = null;
    if (list.length > 1) {
      bar = el("div", "c"); pause = el("button", "p"); pause.type = "button";
      pause.onclick = function () { stopped = !stopped; label(); time(); };
      bar.appendChild(pause);
      list.forEach(function (s) {
        var d = el("button", "d"); d.type = "button"; dots.push(d); bar.appendChild(d);
        d.onclick = function () { show(list.indexOf(s)); };
      });
      w.appendChild(bar);
      // People who ask their device for less motion choose the next ad themselves
      stopped = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
      label();
      w.addEventListener("mouseenter", function () { held = true; time(); });
      w.addEventListener("mouseleave", function () { held = false; time(); });
      w.addEventListener("focusin", function (e) { if (e.target.matches && e.target.matches(":focus-visible")) { held = true; time(); } });
      w.addEventListener("focusout", function () { held = false; time(); });
    }
    function label() { pause.setAttribute("aria-label", stopped ? "Play ads" : "Pause ads"); pause.className = stopped ? "p off" : "p"; }

    function show(n) {
      at = n;
      list.forEach(function (s, i) { s.a.classList.toggle("on", i === at); });
      dots.forEach(function (d, i) { d.setAttribute("aria-label", "Show ad " + (i + 1) + " of " + dots.length); if (i === at) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      time();
    }
    // One timer counts a view after a second on screen, the other moves to the next ad
    function time() {
      clearTimeout(next); clearTimeout(view);
      if (!onScreen || document.hidden || !list.length) return;
      var id = list[at].id;
      if (!house && !seen[id]) view = setTimeout(function () {
        seen[id] = 1;
        try { navigator.sendBeacon(API + "/view", id + "|" + site); } catch (x) {}
      }, 1000);
      if (list.length > 1 && !held && !stopped) next = setTimeout(function () { show((at + 1) % list.length); }, SECONDS * 1000);
    }
    show(0);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) {
      var v = e[e.length - 1].intersectionRatio >= 0.5; if (v !== onScreen) { onScreen = v; time(); }
    }, { threshold: [0, 0.5, 0.75] }).observe(box);
    document.addEventListener("visibilitychange", time);
  }
  function run() {
    fetch(API + "/serve?site=" + encodeURIComponent(site), { credentials: "omit" }).then(function (r) { return r.json(); }).then(function (d) {
      var ads = d.ads || [], house = false;
      if (!ads.length && d.house) {
        house = true;
        ads = [{ headline: "Your business could be here", body: "Advertise on this website and other Pinservs brands.", button: "See how it works", href: "https://pinservs.com/advertise/?site=" + encodeURIComponent(site) }];
      }
      if (!ads.length) return;
      // Mix the order for every page, so each ad comes first equally often
      for (var i = ads.length - 1; i > 0; i--) { var r = Math.floor(Math.random() * (i + 1)), x = ads[i]; ads[i] = ads[r]; ads[r] = x; }
      var places = spots();
      places.forEach(function (s, n) {
        var mine = ads.filter(function (_, i) { return i % places.length === n; }).slice(0, MOST);
        if (mine.length) draw(s, mine, house);
      });
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
