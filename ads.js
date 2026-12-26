/* Pinservs ads. One script for every brand website:
     <script async src="https://pinservs.com/ads.js" data-site="baycast"></script>
   It shows ads under the header, inside the page (articles, recipes, products, long pages) and
   above the footer. Several ads take turns as a slideshow. To choose the spots yourself, put
     <div data-pinservs-ad></div>
   anywhere on the page. Ads are managed at https://ads.pinservs.com/admin
   No cookies, no tracking: it only counts that an ad was seen or clicked. */
(function () {
  var me = document.currentScript;
  if (!me || !me.dataset.site || window.__pinservsAds) return;
  window.__pinservsAds = 1;
  var SECONDS = 8, MOST = 8; // time for each ad, and how many different ads one spot can show
  var site = me.dataset.site, API = me.dataset.api || "https://ads.pinservs.com";
  // Never on sign-in, account, checkout or dashboard pages
  if (/^\/(account|admin|members?|checkout|cart|login|success)(\/|\.|$)/i.test(location.pathname)) return;

  // Where ads go on this page: [{ at: element, kind: "top" | "in" | "end" }]
  function spots() {
    var own = document.querySelectorAll("[data-pinservs-ad]"), out = [];
    if (own.length) return [].map.call(own, function (n) { return { at: n, kind: "end" }; });
    function put(next, parent, kind) {
      var d = document.createElement("div");
      parent.insertBefore(d, next); out.push({ at: d, kind: kind });
    }
    var foot = document.querySelectorAll(me.dataset.before || "body > footer, footer"), head = document.querySelector("body > header, header");
    foot = foot[foot.length - 1];
    // Look for the middle first, before the page changes
    var mid = middle();
    if (head) put(head.nextSibling, head.parentNode, "top");
    if (mid) put(mid[0], mid[1], "in");
    if (foot) put(foot, foot.parentNode, "end");
    return out;
  }
  function middle() {
    if (/(privacy|terms|disclaimer|contact|about|shipping|returns|legal|policy)/i.test(location.pathname) || document.querySelector("body > header ~ [role=tablist], header [role=tablist]")) return null;
    // Under a product or a recipe
    var item = document.querySelector(".pdp, .store-product, .rc-body, .rc-read > section");
    if (item) return [item.nextSibling, item.parentNode];
    // Inside an article: find its text, then the heading closest to the middle
    var root = document.querySelector("main") || document.body, best = null, most = 4;
    [].forEach.call(document.querySelectorAll("main, main article, main section, main div, body > article, body > section"), function (n) {
      if (!n.offsetParent && n !== root) return;
      var c = [].filter.call(n.children, function (k) { return k.tagName === "P"; }).length;
      if (c > most) { most = c; best = n; }
    });
    if (best) {
      var kids = [].slice.call(best.children), r = best.getBoundingClientRect(), half = r.top + r.height / 2, pick = null, gap = 1e9;
      ["H2", "P"].forEach(function (tag) {
        if (pick) return;
        kids.forEach(function (k, i) {
          var t = k.getBoundingClientRect(), far = Math.abs(t.top - half);
          if (i < 3 || k.tagName !== tag || far > r.height * (tag === "H2" ? .3 : 1) || far >= gap || /^H\d$/.test(kids[i - 1].tagName)) return;
          gap = far; pick = k;
        });
      });
      if (pick) return [pick, best];
    }
    // Long pages: between two sections
    var home = document.querySelector("main") || document.body;
    var only = home.querySelectorAll(":scope > div");
    if (home.children.length === 1 && only.length === 1) home = only[0];
    var parts = [].filter.call(home.children, function (k) { return k.tagName === "SECTION" && k.offsetHeight > 40; });
    return parts.length > 3 ? [parts[Math.ceil(parts.length / 2)], home] : null;
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  var CSS = ":host{display:block;clear:both;width:100%;grid-column:1/-1;flex:none}*{box-sizing:border-box}"
    + ".w{max-width:970px;margin:28px auto;padding:0 16px;font:16px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#142030;text-align:left}"
    + ".s{display:grid}.s>*{grid-area:1/1;opacity:0;visibility:hidden;transition:opacity .5s,visibility .5s}.s>.on{opacity:1;visibility:visible}.s>a{max-height:300px;align-self:center;height:100%}.s>.pic{height:auto}.code{align-self:center}.code iframe{display:block;width:100%;height:0;border:0}.code.off{height:0;overflow:hidden}"
    + "a{display:block;position:relative;color:inherit;text-decoration:none;background:#fff;border:1px solid #cfd6df;border-radius:12px;overflow:hidden}"
    + "a:focus-visible{outline:3px solid #2743e6;outline-offset:3px}"
    + ".t{height:100%;display:flex;align-items:center;gap:12px 24px;flex-wrap:wrap;padding:30px 22px 20px}.t div{flex:1 1 260px;min-width:0}"
    + "b{display:block;font-size:20px;line-height:1.2;overflow-wrap:anywhere}p{margin:4px 0 0;color:#4d5870}"
    + ".b{background:#142030;color:#fff;font-weight:600;border-radius:99px;padding:11px 20px}a:hover .b{background:#2743e6}"
    + "img{display:block;width:100%;height:auto;max-height:280px;object-fit:contain}"
    + ".c{display:flex;width:max-content;margin:6px auto 0;background:#142030;border-radius:99px;padding:0 6px}button{width:26px;height:26px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center}button:focus-visible{outline:2px solid #fff;outline-offset:-3px;border-radius:99px}"
    + ".d::before{content:'';width:8px;height:8px;border-radius:50%;background:#fff;opacity:.45}.d[aria-current]::before{opacity:1;width:16px;border-radius:9px}.p::before{content:'';width:8px;height:10px;border:solid #fff;border-width:0 3px}.p.off::before{border-width:5px 0 5px 9px;border-color:transparent transparent transparent #fff;width:0;height:0}"
    + "@media(min-width:700px){.big .t{padding:34px 48px 30px}.big b{font-size:36px}.big p{font-size:21px;margin-top:8px}.big .b{font-size:19px;padding:15px 28px}}"
    + ".in{padding:0}.edge{padding:0 16px}.top{margin:12px auto}.top img{max-height:120px}.top .t{padding:22px 18px 14px}.top b{font-size:18px}.top .b{padding:9px 16px;font-size:15px}"
    + "@media(prefers-reduced-motion:reduce){.s>*{transition:none}}small{position:absolute;top:0;left:0;background:#142030;color:#fff;font-size:12px;line-height:1;padding:5px 9px;border-radius:0 0 8px 0}"
    + "@media(max-width:520px){small{font-size:10px;padding:3px 6px;border-radius:0 0 6px 0}}.code small{position:static;display:table;border-radius:6px;margin:0 0 4px}";

  function slide(ad) {
    if (ad.frame) { // script or HTML code runs in a sealed frame, away from this page
      var f = el("div", "code off"), fr = el("iframe");
      fr.title = "Advertisement"; fr.setAttribute("sandbox", "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation");
      f.appendChild(el("small", "", "Ad")); f.appendChild(fr);
      return f;
    }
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

  var seen = {}; // an ad counts once per page, even when it shows in several spots
  // Shows one ad, or a slideshow when there are several
  function draw(spot, ads, house, kind) {
    var root = spot.attachShadow ? spot.attachShadow({ mode: "open" }) : spot;
    var st = el("style"); st.textContent = CSS; root.appendChild(st);
    var w = el("div", "w"), box = el("div", "s"), at = 0, onScreen = false, held = false, stopped = false, next, view, dots = [];
    // In the page an ad lines up with the text, but never touches the edge of the screen
    w.className = "w " + kind + (kind === "in" && spot.getBoundingClientRect().left < 8 ? " edge" : "");
    w.setAttribute("role", "complementary"); w.setAttribute("aria-label", "Advertisement");
    var list = []; // the ads that are ready to show, in order
    var bar = el("div", "c"), pause = el("button", "p"); pause.type = "button"; bar.appendChild(pause);
    // Next to picture ads, text ads fill the same space, so their words are larger
    if (kind !== "top" && ads.length > 1 && ads.some(function (ad) { return ad.image; })) box.className = "s big";
    w.appendChild(box); w.appendChild(bar); root.appendChild(w);
    // People who ask their device for less motion choose the next ad themselves
    stopped = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    label();
    pause.onclick = function () { stopped = !stopped; label(); time(); };
    w.addEventListener("mouseenter", function () { held = true; time(); });
    w.addEventListener("mouseleave", function () { held = false; time(); });
    w.addEventListener("focusin", function (e) { if (e.target.matches && e.target.matches(":focus-visible")) { held = true; time(); } });
    w.addEventListener("focusout", function () { held = false; time(); });

    function add(s) {
      var n = list.filter(function (o) { return o.i < s.i; }).length, d = el("button", "d"); d.type = "button";
      d.onclick = function () { show(list.indexOf(s)); };
      bar.insertBefore(d, dots[n] || null); dots.splice(n, 0, d); list.splice(n, 0, s);
      show(list.length > 1 && n <= at ? at + 1 : at);
    }
    function drop(s) {
      var n = list.indexOf(s); s.a.remove(); s.gone = 1;
      if (n < 0) return;
      list.splice(n, 1); dots[n].remove(); dots.splice(n, 1);
      show(at > n ? at - 1 : at < list.length ? at : 0);
    }
    var frames = [];
    ads.forEach(function (ad, i) {
      var s = { id: ad.id, i: i, a: slide(ad) }, img = s.a.querySelector("img"), fr = s.a.querySelector("iframe");
      box.appendChild(s.a);
      if (img) img.onerror = function () { drop(s); }; // leave out a picture that won't load
      if (!fr) { add(s); return; }
      // A code ad joins once it has something to show. It is left out where it is too tall.
      frames.push([fr, ad.frame]);
      window.addEventListener("message", function (e) {
        var h = e.data && e.data.psad;
        if (s.gone || typeof h !== "number" || e.source !== fr.contentWindow || h < 20) return;
        if (h > (kind === "top" ? 280 : 420)) { drop(s); return; }
        fr.style.height = h + "px";
        if (list.indexOf(s) < 0) { s.a.className = "code"; add(s); }
      });
    });
    show(0);
    function label() { pause.setAttribute("aria-label", stopped ? "Play ads" : "Pause ads"); pause.className = stopped ? "p off" : "p"; }

    function show(n) {
      at = n;
      bar.style.display = list.length > 1 ? "" : "none"; w.style.margin = list.length ? "" : "0 auto";
      list.forEach(function (s, i) { s.a.classList.toggle("on", i === at); });
      dots.forEach(function (d, i) { d.setAttribute("aria-label", "Show ad " + (i + 1) + " of " + dots.length); if (i === at) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      time();
    }
    // True while something else, such as an age question, is on top of the ad
    function covered() {
      var r = box.getBoundingClientRect(), y = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1), n = document.elementFromPoint(r.left + r.width / 2, y);
      return !!n && n !== spot && !spot.contains(n) && !n.contains(spot);
    }
    // One timer counts a view after a second on screen, the other moves to the next ad
    function time() {
      clearTimeout(next); clearTimeout(view);
      if (!onScreen || document.hidden || !list.length) return;
      var id = list[at].id;
      if (!house && !seen[id]) view = setTimeout(function count() {
        if (covered()) { view = setTimeout(count, 1000); return; }
        if (seen[id]) return;
        seen[id] = 1;
        try { navigator.sendBeacon(API + "/view", id + "|" + site); } catch (x) {}
      }, 1000);
      if (list.length > 1 && !held && !stopped) next = setTimeout(function () { show((at + 1) % list.length); }, SECONDS * 1000);
    }
    function load() { frames.forEach(function (f) { f[0].src = f[1]; }); frames = []; }
    if (!("IntersectionObserver" in window)) { load(); return; }
    // Code ads start loading shortly before they come into view
    var near = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { near.disconnect(); load(); } }, { rootMargin: "600px 0px" });
    if (frames.length) near.observe(w);
    new IntersectionObserver(function (e) {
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
      // Every spot shows all the ads, each starting with a different one
      places.forEach(function (s, n) {
        if (house && s.kind !== "end") { s.at.remove(); return; }
        var k = n % ads.length;
        draw(s.at, ads.slice(k).concat(ads.slice(0, k)).slice(0, MOST), house, s.kind);
      });
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
