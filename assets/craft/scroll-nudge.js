/* Dashboard scroll hint. The board doesn't scroll on desktop, and on phones it ends at the last card.
   When someone keeps scrolling down with nowhere to go (wheel, swipe, Space, Page Down, arrow down),
   a small glass pill rises at the bottom centre: "Everything's on this screen. Tap a card to open it."
   It stays 2.8 s after the last push, then fades. Every new push shows it again; pushing while it is up keeps it up.
   Never while a sheet or popup is open. pointer-events: none, so it never blocks a tap. */
(function () {
  "use strict";
  var TEXT = "Everything's on this screen. Tap a card to open it.";
  var SHOW_MS = 2800;
  var pill, tHide = 0, up = false, push = 0, touchY = null;

  function onBoard(target) {
    if (!document.querySelector(".cr-hero .cr-board")) return false;
    if (document.querySelector('[role="dialog"], [aria-modal="true"]')) return false;
    return !target || !target.closest || !!target.closest(".cr-hero");
  }
  function atEnd() {
    var el = document.scrollingElement || document.documentElement;
    return el.scrollTop + window.innerHeight >= el.scrollHeight - 2;
  }
  function make() {
    if (pill) return;
    pill = document.createElement("div");
    pill.className = "cr cr-nudge";
    pill.setAttribute("role", "status");
    pill.textContent = TEXT;
    document.body.appendChild(pill);
  }
  function show() {
    make();
    if (!up) { up = true; void pill.offsetWidth; pill.classList.add("is-in"); }
    clearTimeout(tHide);
    tHide = setTimeout(function () { up = false; pill.classList.remove("is-in"); }, SHOW_MS);
  }
  /* a deliberate push, not one stray tick: about one wheel notch past the end */
  function nudge(amount, target) {
    if (amount <= 0 || !onBoard(target) || !atEnd()) { push = 0; return; }
    push += amount;
    if (push >= 60) { push = 0; show(); }
  }
  window.addEventListener("wheel", function (e) { nudge(e.deltaY, e.target); }, { passive: true });
  window.addEventListener("touchstart", function (e) { touchY = e.touches[0].clientY; push = 0; }, { passive: true });
  window.addEventListener("touchmove", function (e) {
    if (touchY == null) return;
    var y = e.touches[0].clientY; nudge(touchY - y, e.target); touchY = y;
  }, { passive: true });
  window.addEventListener("touchend", function () { touchY = null; }, { passive: true });
  window.addEventListener("keydown", function (e) {
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === " " || e.key === "PageDown" || e.key === "ArrowDown" || e.key === "End") nudge(60, null);
  });
})();
