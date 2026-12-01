/* White Label, "The old page, first visit": the v1 page rebuilt in code and played on a loop,
   following the v1 Figma prototype. Pick hve, Custom Branding opens, upload a logo, Replace and Delete
   appear, hover them, press Update, then reset. Runs only while on screen; reduced motion shows the end state. */
(function () {
  function setup(root) {
    var page = root.querySelector(".wlp-page"), cur = root.querySelector(".wlp-cur");
    var go = root.querySelector(".wlp-go"), hve = root.querySelector(".wlp-hve"), slot = root.querySelector(".wlp-slot");
    var rep = root.querySelector(".wlp-rep"), del = root.querySelector(".wlp-del"), upd = root.querySelector(".wlp-update");
    function reset() {
      go.classList.add("is-sel"); hve.classList.remove("is-sel", "is-open");
      slot.classList.remove("is-loading", "has-logo"); hve.classList.remove("has-logo");
      [rep, del, upd].forEach(function (b) { b.classList.remove("is-hover", "is-press"); });
      page.classList.remove("is-saved");
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      go.classList.remove("is-sel"); hve.classList.add("is-sel", "is-open", "has-logo"); slot.classList.add("has-logo");
      cur.style.display = "none"; return;
    }
    /* move the cursor to the centre of an element (positions are in % of the prototype) */
    function at(el, dx, dy) {
      var r = root.getBoundingClientRect(), b = el.getBoundingClientRect();
      var x = (b.left - r.left + b.width * (dx == null ? 0.5 : dx)) / r.width * 100;
      var y = (b.top - r.top + b.height * (dy == null ? 0.5 : dy)) / r.height * 100;
      cur.style.left = x + "%"; cur.style.top = y + "%";
    }
    function click() { cur.classList.remove("is-click"); void cur.offsetWidth; cur.classList.add("is-click"); }
    var timers = [], running = false, visible = false;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function stop() { timers.forEach(clearTimeout); timers = []; running = false; }
    function run() {
      if (running) return; running = true; reset();
      cur.style.left = "62%"; cur.style.top = "12%";
      var hveRadio = hve.querySelector(".wlp-radio");
      later(function () { at(hveRadio); }, 600);
      later(function () { click(); go.classList.remove("is-sel"); hve.classList.add("is-sel"); }, 1400);
      later(function () { hve.classList.add("is-open"); }, 1650);
      later(function () { at(slot); }, 2700);
      later(function () { click(); slot.classList.add("is-loading"); }, 3500);
      later(function () { slot.classList.remove("is-loading"); slot.classList.add("has-logo"); }, 4300);
      later(function () { hve.classList.add("has-logo"); }, 4600);
      later(function () { at(rep); rep.classList.add("is-hover"); }, 5600);
      later(function () { rep.classList.remove("is-hover"); at(del); del.classList.add("is-hover"); }, 6700);
      later(function () { del.classList.remove("is-hover"); at(upd); }, 7800);
      later(function () { upd.classList.add("is-hover"); }, 8400);
      later(function () { click(); upd.classList.add("is-press"); }, 8700);
      later(function () { upd.classList.remove("is-press"); page.classList.add("is-saved"); }, 8900);
      later(function () { page.classList.remove("is-saved"); upd.classList.remove("is-hover"); root.classList.add("is-out"); }, 10600);
      later(function () { reset(); root.classList.remove("is-out"); }, 11200);
      later(function () { running = false; if (visible) run(); }, 11900);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) run(); else { stop(); reset(); } }, { threshold: 0.3 }).observe(root);
    } else { visible = true; run(); }
  }
  function boot() { document.querySelectorAll(".wlp").forEach(setup); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
