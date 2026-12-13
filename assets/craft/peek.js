/* Board hover peek: a small liquid-glass note that sits just beside the cursor over any board card
   (and each case-study row): "Open …" plus one short line. Content comes from window.GA_PEEKS (app.js):
     rows: { "<row title>": peek }, and one entry per board slot (cr-slot--<slot>), either a peek
     or a function(cardEl) returning one. A peek is { title: "Open …", note: "one short line" }.
   Mouse and pen only, never touch. Shows after the pointer rests on a card for 1 s, then follows the
   cursor with a soft lag, 16px right and 18px below the tip (flips at the screen edges).
   Moving to another card: the note fades out and the new one comes back after 1 s on that card.
   pointer-events: none, so it never blocks a click. */
(function () {
  "use strict";
  var DELAY = 1000, OX = 16, OY = 18, EDGE = 8;
  var layer, box, cur = null, tIn = 0, tOut = 0, shown = false;
  var mx = 0, my = 0, x = 0, y = 0, raf = 0;

  function make() {
    if (layer) return;
    layer = document.createElement("div");
    layer.className = "cr cr-peek-layer"; layer.setAttribute("aria-hidden", "true");
    box = document.createElement("div"); box.className = "cr-peek";
    layer.appendChild(box); document.body.appendChild(layer);
  }
  function peekFor(el) {
    var P = window.GA_PEEKS || {};
    if (el.classList.contains("cr-row")) {
      var b = el.querySelector(".cr-row-text b"), t = b && b.firstChild ? b.firstChild.textContent : "";
      return P.rows && P.rows[t.trim()];
    }
    var m = /cr-slot--(\w+)/.exec(el.className), v = m && P[m[1]];
    return typeof v === "function" ? v(el) : v;
  }
  function targetOf(n) {
    if (!n || !n.closest || n.closest(".cr-dimmed, .cr-pg-out, .cr-peek-layer")) return null;
    var row = n.closest(".cr-slot--cases .cr-row");
    if (row) return row;
    if (n.closest(".cr-slot--cases")) return null;  /* list header: nothing */
    return n.closest(".cr-board .cr-slot");
  }
  function fill(p) {
    box.textContent = "";
    var t = document.createElement("p"); t.className = "cr-peek-t"; t.textContent = p.title + " →"; box.appendChild(t);
    if (p.note) { var n = document.createElement("p"); n.className = "cr-peek-note"; n.textContent = p.note; box.appendChild(n); }
  }
  /* where the note wants to be for the current cursor: right and below, flipped near the edges */
  function goal() {
    var W = box.offsetWidth, H = box.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var flipX = mx + OX + W > vw - EDGE, flipY = my + OY + H > vh - EDGE;
    box.classList.toggle("flip-x", flipX);
    return {
      x: Math.max(EDGE, flipX ? mx - OX - W : mx + OX),
      y: Math.max(EDGE, flipY ? my - OY - H + 6 : my + OY)
    };
  }
  function tick() {
    raf = 0;
    if (!shown) return;
    var g = goal();
    x += (g.x - x) * 0.28; y += (g.y - y) * 0.28;
    if (Math.abs(g.x - x) < 0.3 && Math.abs(g.y - y) < 0.3) { x = g.x; y = g.y; }
    else raf = requestAnimationFrame(tick);
    box.style.left = x.toFixed(1) + "px"; box.style.top = y.toFixed(1) + "px";
  }
  function show(el) {
    var p = peekFor(el); if (!p) { hide(); return; }
    make(); clearTimeout(tOut);
    fill(p);
    var g = goal(); x = g.x; y = g.y;  /* appear in place, then follow */
    box.style.left = x + "px"; box.style.top = y + "px";
    void box.offsetWidth; shown = true;
    requestAnimationFrame(function () { if (shown) box.classList.add("is-in"); });
  }
  function hide() {
    clearTimeout(tIn); cur = null;
    if (!shown || !box) return;
    shown = false; box.classList.remove("is-in");
  }
  document.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    mx = e.clientX; my = e.clientY;
    if (shown && !raf) raf = requestAnimationFrame(tick);
  }, true);
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType === "touch") return;
    mx = e.clientX; my = e.clientY;
    var t = targetOf(e.target);
    if (t === cur) return;
    cur = t; clearTimeout(tIn); clearTimeout(tOut);
    if (shown) { shown = false; box.classList.remove("is-in"); }
    if (!t) return;
    tIn = setTimeout(function () { if (cur === t) show(t); }, DELAY);
  }, true);
  document.documentElement.addEventListener("pointerleave", hide);
  ["pointerdown", "keydown", "wheel"].forEach(function (k) { document.addEventListener(k, hide, true); });
  window.addEventListener("scroll", hide, true); window.addEventListener("blur", hide);
})();
