/* "How search worked before": the old Discovery form, filled in live on a loop.
   The screenshot stays exactly as it is; typed values, ticks and a cursor are drawn on top of it,
   then Search is pressed and nothing useful comes back. Starts when on screen; still frame if reduced motion. */
(function () {
  "use strict";
  var W = 1150, H = 786; // screenshot 1150x716 + a 70px strip for the Search button
  // fields: [id, x, y, w, h, align]  (screenshot pixels)
  var F = {
    industry: [20, 128, 544, 38], country: [20, 215, 354, 38], state: [396, 215, 354, 38], city: [772, 215, 354, 38],
    series: [20, 294, 544, 38], rmin: [586, 294, 226, 38, "c"], rmax: [904, 294, 226, 38, "c"],
    investors: [20, 373, 1110, 38], fmin: [20, 472, 226, 30, "c"], fmax: [338, 472, 226, 30, "c"],
    vmin: [586, 472, 226, 30, "c"], vmax: [904, 472, 226, 30, "c"],
    uni: [20, 639, 544, 38], nmin: [586, 639, 226, 38, "c"], nmax: [904, 639, 226, 38, "c"]
  };
  var CHECK = { serial: [19, 571], grad: [463, 571] }, RADIO = [806, 146], SEARCH = [1010, 731, 120, 38];
  var STEPS = [
    ["type", "industry", "Fintech, lending, AI"], ["radio"],
    ["type", "country", "United States"], ["type", "state", "California"], ["type", "city", "San Francisco"],
    ["type", "series", "Series A"], ["type", "rmin", "01/2023"], ["type", "rmax", "12/2024"],
    ["type", "investors", "Sequoia Capital"],
    ["type", "fmin", "5"], ["type", "fmax", "50"], ["type", "vmin", "20"], ["type", "vmax", "200"],
    ["check", "serial"], ["check", "grad"],
    ["type", "uni", "Stanford University"], ["type", "nmin", "2"], ["type", "nmax", "4"],
    ["search"]
  ];
  var pct = function (v, of) { return (v / of * 100) + "%"; };
  function box(x, y, w, h) { return "left:" + pct(x, W) + ";top:" + pct(y, H) + ";width:" + pct(w, W) + ";height:" + pct(h, H); }

  function build(root) {
    var img = root.querySelector("img");
    var layer = document.createElement("div"); layer.className = "ccf-layer"; layer.setAttribute("aria-hidden", "true");
    var html = "";
    Object.keys(F).forEach(function (k) { var f = F[k]; html += '<span class="ccf-in' + (f[4] === "c" ? " is-c" : "") + '" data-f="' + k + '" style="' + box(f[0], f[1], f[2], f[3]) + '"><i></i></span>'; });
    Object.keys(CHECK).forEach(function (k) { var c = CHECK[k]; html += '<span class="ccf-chk" data-c="' + k + '" style="' + box(c[0], c[1], 20, 20) + '"></span>'; });
    html += '<span class="ccf-radio" style="' + box(RADIO[0] - 8, RADIO[1] - 8, 16, 16) + '"></span>';
    html += '<span class="ccf-strip" style="' + box(0, 716, W, 70) + '"></span>';
    html += '<span class="ccf-res" style="' + box(20, 731, 900, 38) + '"></span>';
    html += '<span class="ccf-btn" style="' + box(SEARCH[0], SEARCH[1], SEARCH[2], SEARCH[3]) + '">Search</span>';
    html += '<span class="ccf-cur"><svg viewBox="0 0 16 22"><path d="M1 1v17l4.6-4.3 3 6.8 2.8-1.2-3-6.6H15z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg></span>';
    layer.innerHTML = html;
    root.appendChild(layer);
    return layer;
  }

  function run(root) {
    var L = build(root), cur = L.querySelector(".ccf-cur"), btn = L.querySelector(".ccf-btn"), res = L.querySelector(".ccf-res");
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timers = [], alive = false, at = 0;
    var wait = function (ms) { return new Promise(function (r) { timers.push(setTimeout(r, ms)); }); };
    function moveTo(x, y) { cur.style.left = pct(x, W); cur.style.top = pct(y, H); return wait(430); }
    function click() { cur.classList.remove("is-click"); void cur.offsetWidth; cur.classList.add("is-click"); return wait(160); }
    function setText(k, t) { L.querySelector('[data-f="' + k + '"] i').textContent = t; }
    function fill(final) {
      STEPS.forEach(function (s) {
        if (s[0] === "type") setText(s[1], final ? s[2] : "");
        if (s[0] === "check") L.querySelector('[data-c="' + s[1] + '"]').classList.toggle("is-on", final);
        if (s[0] === "radio") L.querySelector(".ccf-radio").classList.toggle("is-on", final);
      });
      L.querySelectorAll(".ccf-in").forEach(function (n) { n.classList.toggle("is-set", final); n.classList.remove("is-focus"); });
      res.textContent = ""; res.classList.remove("is-on"); btn.classList.remove("is-busy");
    }
    async function loop() {
      while (alive) {
        fill(false); L.classList.remove("is-fade");
        cur.style.transition = "none"; moveTo(560, 760); void cur.offsetWidth; cur.style.transition = "";
        await wait(500);
        for (var i = 0; i < STEPS.length && alive; i++) {
          var s = STEPS[i];
          if (s[0] === "type") {
            var f = F[s[1]], n = L.querySelector('[data-f="' + s[1] + '"]');
            await moveTo(f[0] + (f[4] === "c" ? f[2] / 2 : 40), f[1] + f[3] / 2 + 4); await click();
            n.classList.add("is-focus", "is-set");
            for (var c = 1; c <= s[2].length && alive; c++) { setText(s[1], s[2].slice(0, c)); await wait(s[2].length > 8 ? 42 : 70); }
            await wait(140); n.classList.remove("is-focus");
          } else if (s[0] === "check") {
            var ck = CHECK[s[1]]; await moveTo(ck[0] + 10, ck[1] + 12); await click();
            L.querySelector('[data-c="' + s[1] + '"]').classList.add("is-on"); await wait(160);
          } else if (s[0] === "radio") {
            await moveTo(RADIO[0], RADIO[1] + 2); await click(); L.querySelector(".ccf-radio").classList.add("is-on"); await wait(160);
          } else if (s[0] === "search") {
            await moveTo(SEARCH[0] + 60, SEARCH[1] + 22); await click();
            btn.classList.add("is-busy"); await wait(1300); btn.classList.remove("is-busy");
            res.textContent = "0 companies match these 18 filters. Try removing some."; res.classList.add("is-on");
            await wait(2600);
          }
        }
        if (!alive) break;
        L.classList.add("is-fade"); await wait(500);
      }
    }
    if (still) { fill(true); cur.style.display = "none"; return; }
    var io = new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      if (on && !alive) { alive = true; loop(); }
      if (!on && alive) { alive = false; timers.forEach(clearTimeout); timers = []; }
    }, { threshold: 0.35 });
    io.observe(root);
  }

  function init() { document.querySelectorAll(".ccf").forEach(run); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
