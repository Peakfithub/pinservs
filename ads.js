/* Pinservs ads. One script for every brand website:
     <script async src="https://pinservs.com/ads.js" data-site="baycast"></script>
   It shows one ad just above the page's footer. To choose the spot yourself, put
     <div data-pinservs-ad></div>
   anywhere on the page. Ads are managed at https://ads.pinservs.com/admin
   No cookies, no tracking: it only counts that an ad was seen or clicked. */
(function () {
  var me = document.currentScript;
  if (!me || !me.dataset.site || window.__pinservsAds) return;
  window.__pinservsAds = 1;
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
    + "a{display:block;position:relative;color:inherit;text-decoration:none;background:#fff;border:1px solid #cfd6df;border-radius:12px;overflow:hidden}"
    + "a:focus-visible{outline:3px solid #2743e6;outline-offset:3px}"
    + ".t{display:flex;align-items:center;gap:12px 24px;flex-wrap:wrap;padding:30px 22px 20px}.t div{flex:1 1 260px;min-width:0}"
    + "b{display:block;font-size:20px;line-height:1.2;overflow-wrap:anywhere}p{margin:4px 0 0;color:#4d5870}"
    + ".b{background:#142030;color:#fff;font-weight:600;border-radius:99px;padding:11px 20px}a:hover .b{background:#2743e6}"
    + "img{display:block;width:100%;height:auto;max-height:280px;object-fit:contain}"
    + "small{position:absolute;top:0;left:0;background:#142030;color:#fff;font-size:12px;line-height:1;padding:5px 9px;border-radius:0 0 8px 0}"
    + "@media(max-width:520px){small{font-size:10px;padding:3px 6px;border-radius:0 0 6px 0}}";

  function draw(spot, ad, house) {
    var root = spot.attachShadow ? spot.attachShadow({ mode: "open" }) : spot;
    var st = el("style"); st.textContent = CSS; root.appendChild(st);
    var w = el("div", "w"), a = el("a");
    w.setAttribute("role", "complementary"); w.setAttribute("aria-label", "Advertisement");
    a.href = ad.href; a.target = "_blank"; a.rel = "sponsored noopener";
    if (ad.image) {
      var i = el("img"); i.alt = ad.alt || ""; i.src = ad.image; i.onerror = function () { spot.remove(); };
      a.appendChild(i);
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
    a.appendChild(el("small", "", "Ad")); w.appendChild(a); root.appendChild(w);
    if (!house) seen(spot, ad.id);
  }
  // Counts once, when at least half of the ad has been on screen for one second
  function seen(spot, id) {
    if (!("IntersectionObserver" in window)) return;
    var timer, io = new IntersectionObserver(function (e) {
      clearTimeout(timer);
      if (e[e.length - 1].intersectionRatio >= 0.5) timer = setTimeout(function () {
        if (document.hidden) return;
        io.disconnect();
        try { navigator.sendBeacon(API + "/view", id + "|" + site); } catch (x) {}
      }, 1000);
    }, { threshold: [0, 0.5] });
    io.observe(spot);
  }
  function run() {
    fetch(API + "/serve?site=" + encodeURIComponent(site), { credentials: "omit" }).then(function (r) { return r.json(); }).then(function (d) {
      var ads = d.ads || [], house = false;
      if (!ads.length && d.house) {
        house = true;
        ads = [{ headline: "Your business could be here", body: "Advertise on this website and other Pinservs brands.", button: "See how it works", href: "https://pinservs.com/advertise/?site=" + encodeURIComponent(site) }];
      }
      if (!ads.length) return;
      var k = Math.floor(Math.random() * ads.length); // ads share the space evenly
      spots().slice(0, ads.length).forEach(function (s, i) { draw(s, ads[(k + i) % ads.length], house); });
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
