/* Case study summary video: a small player that slides in from the bottom left, like YouTube's mini player.
   Loaded by access.js only on the unlocked pages listed in VIDEOS (never on the lock screen).
   - Appears 4 seconds after the page opens. Muted preview plays on loop (captions are in the video).
   - Click the video: opens the large view in the middle of the screen and plays with sound.
   - No close: minimise tucks it into a liquid-glass tab on the left edge; tap the tab to bring it back.
     Minimised is remembered for the visit (sessionStorage), so it doesn't pop up again on reload.
   - prefers-reduced-motion: no slide and no autoplay, just the poster. */
(function () {
  "use strict";
  var VIDEOS = {
    "craft-contextual-chat-detailed.html": { src: "assets/craft/case/video/cc-summary.mp4", poster: "assets/craft/case/video/cc-summary-poster.jpg", mins: 5, project: "Contextual Chat", preview: 21 },
    "craft-contextual-chat.html": { src: "assets/craft/case/video/cc-summary.mp4", poster: "assets/craft/case/video/cc-summary-poster.jpg", mins: 5, project: "Contextual Chat", preview: 21 }
  };
  var me = document.currentScript && document.currentScript.src;
  var ROOT = me ? me.replace(/assets\/craft\/case-video\.js(\?.*)?$/, "") : new URL("./", location.href).href;
  var page = location.pathname.split("/").pop() || "index.html";
  var V = VIDEOS[page];
  if (!V || document.getElementById("lk-nda")) return; // lk-nda = the lock screen is showing (GA_LOCK_PAGE stays set after unlock, so it can't be used)
  var KEY = "cv-min:" + page, startMin = false;
  try { startMin = !!sessionStorage.getItem(KEY); } catch (e) { /* private mode */ }
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Don't pull the 8 MB file for a muted preview on phones, Save-Data or slow links: poster until tapped */
  var conn = navigator.connection || {};
  var light = (window.matchMedia && window.matchMedia("(max-width: 560px)").matches) || conn.saveData || /(^|-)2g$|3g/.test(conn.effectiveType || "");

  var css = "" +
    ".cv{position:fixed;left:24px;bottom:24px;z-index:950;width:360px;max-width:calc(100vw - 32px);color:#fff;border-radius:18px;overflow:hidden;" +
    /* same glass as the home's Book a call / Say hello cards: sheen over smoky tint, heavy blur */
    "background:linear-gradient(155deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.06) 42%,rgba(255,255,255,.02) 100%),linear-gradient(rgba(64,52,64,.62),rgba(64,52,64,.72));" +
    "-webkit-backdrop-filter:blur(36px) saturate(1.2);backdrop-filter:blur(36px) saturate(1.2);" +
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 24px 60px -18px rgba(20,10,30,.5);font:inherit;transform:translateX(calc(-100% - 40px));opacity:0;" +
    "transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .35s ease}" +
    ".cv.in{transform:none;opacity:1}" +
    ".cv-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 8px 8px 12px}" +
    ".cv-media{position:relative;aspect-ratio:16/9;background:#0b0b0b;cursor:pointer}" +
    ".cv-media video{display:block;width:100%;height:100%;object-fit:cover}" +
    ".cv-tag{font-size:12px;font-weight:600;letter-spacing:.02em;color:rgba(255,255,255,.82)}" +
    ".cv-sound{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:6px;background:#fff;color:#111;font-size:12px;font-weight:600;padding:6px 10px;border-radius:999px;pointer-events:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.25)}" +
    ".cv-btns{display:flex;gap:6px}" +
    ".cv-btn{width:30px;height:30px;border:0;border-radius:50%;background:rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.2);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0;transition:background .2s}" +
    ".cv-btn:hover{background:rgba(255,255,255,.26)}.cv-btn:focus-visible{outline:2px solid #fff;outline-offset:2px}.cv-btn svg{width:15px;height:15px}" +
    ".cv-txt{padding:12px 14px 14px}" +
    ".cv-t{font-size:14px;font-weight:600;line-height:1.35;margin:0;color:#fff}" +
    ".cv.big{left:0;right:0;top:0;bottom:0;margin:auto;height:max-content;width:min(1040px,calc(100vw - 48px));transform:none;border-radius:20px;z-index:1001}" +
    ".cv.big .cv-txt,.cv.big .cv-sound{display:none}" +
    ".cv-scrim{position:fixed;inset:0;z-index:1000;background:rgba(10,10,10,.55);opacity:0;transition:opacity .3s}" +
    ".cv-scrim.in{opacity:1}" +
    "@media (max-width:560px){.cv{left:12px;bottom:12px;width:224px;border-radius:14px}.cv-txt{display:none}.cv-bar{padding:6px 6px 6px 10px}.cv-tag{font-size:11px}.cv-btn{width:26px;height:26px}.cv-sound{font-size:11px;padding:5px 8px}.cv.big{left:0;bottom:0;width:calc(100vw - 24px)}}" +
    ".cv.min{transform:translateX(calc(-100% - 40px)) scale(.6);opacity:0;pointer-events:none}" +
    /* the dock: a glass tab on the left edge (liquid-glass.js adds the rim, glare and lens) */
    ".cv-dock{position:fixed;left:0;top:50%;z-index:950;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 10px 12px 8px;border:0;border-radius:0 22px 22px 0;" +
    "background:linear-gradient(155deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.06) 42%,rgba(255,255,255,.02) 100%),linear-gradient(rgba(60,48,60,.46),rgba(60,48,60,.56));" +
    "-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);color:#fff;font:inherit;cursor:pointer;" +
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 14px 34px -12px rgba(30,20,40,.45);transform:translate(-110%,-50%);transition:transform .5s cubic-bezier(.16,1,.3,1),background .3s ease}" +
    ".cv-dock.in{transform:translate(0,-50%)}" +
    /* same smoky glass as the home's Home/Projects switch and search; darker on hover like them */
    ".cv-dock.lg:hover{background:linear-gradient(155deg,rgba(255,255,255,.24) 0%,rgba(255,255,255,.08) 42%,rgba(255,255,255,.03) 100%),linear-gradient(rgba(44,34,44,.6),rgba(44,34,44,.68))}" +
    ".cv-dock:focus-visible{outline:2px solid #1a73e8;outline-offset:2px}" +
    ".cv-dock-thumb{position:relative;width:44px;height:44px;border-radius:14px;background:#0b0b0b center/cover no-repeat;box-shadow:0 2px 8px rgba(0,0,0,.18)}" +
    ".cv-dock-thumb::before{content:'';position:absolute;inset:0;border-radius:inherit;background:rgba(10,10,14,.38)}" +
    ".cv-dock-thumb::after{content:'';position:absolute;left:50%;top:50%;width:0;height:0;margin:-6px 0 0 -3px;border-left:11px solid #fff;border-top:6.5px solid transparent;border-bottom:6.5px solid transparent;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}" +
    ".cv-dock-t{writing-mode:vertical-rl;transform:rotate(180deg);font-size:12px;font-weight:600;letter-spacing:.02em;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.25)}" +
    "@media (max-width:560px){.cv-dock{padding:8px 8px 10px 6px;border-radius:0 18px 18px 0}.cv-dock-thumb{width:36px;height:36px;border-radius:11px}.cv-dock-t{font-size:11px}}" +
    "@media (prefers-reduced-motion:reduce){.cv,.cv-scrim,.cv-dock{transition:none}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  /* The dock uses the site's liquid glass (rim light, cursor glare, lens, magnetic lean). Pull it in if this page doesn't have it. */
  if (!window.__lg) {
    if (!document.querySelector('link[href*="liquid-glass.css"]')) { var lc = document.createElement("link"); lc.rel = "stylesheet"; lc.href = ROOT + "assets/craft/liquid-glass.css?v=4"; document.head.appendChild(lc); }
    var lj = document.createElement("script"); lj.src = ROOT + "assets/craft/liquid-glass.js?v=7"; lj.defer = true;
    lj.onload = function () { try { if (dock.isConnected) window.LiquidGlass.refresh(); } catch (e) {} };
    document.head.appendChild(lj);
  }

  var ic = {
    min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    big: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
    small: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/></svg>',
    vol: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>'
  };

  var box = document.createElement("aside");
  box.className = "cv"; box.setAttribute("aria-label", V.project + " summary video");
  box.innerHTML =
    '<div class="cv-bar"><span class="cv-tag">Project summary · ' + V.mins + ' min</span>' +
      '<div class="cv-btns"><button type="button" class="cv-btn" data-a="size" aria-label="Expand video">' + ic.big + '</button><button type="button" class="cv-btn" data-a="min" aria-label="Minimise video to the side">' + ic.min + '</button></div></div>' +
    '<div class="cv-media">' +
      '<video playsinline muted loop preload="none" poster="' + ROOT + V.poster + '"><source src="' + ROOT + V.src + '" type="video/mp4"></video>' +
      '<span class="cv-sound">' + ic.vol + 'Play with sound</span>' +
    '</div>' +
    '<div class="cv-txt"><p class="cv-t">A ' + V.mins + ' minute video of me walking you through this project.</p></div>';
  var vid = box.querySelector("video"), sound = box.querySelector(".cv-sound"), sizeBtn = box.querySelector('[data-a="size"]');
  var scrim = null, live = false;

  function track(name) { try { if (window.GAAccess && window.GAAccess.track) window.GAAccess.track(name, { case_study: V.project }); } catch (e) { /* no GA */ } }
  function withSound() {
    if (live) { if (vid.paused) vid.play(); else vid.pause(); return; }
    live = true; vid.muted = false; vid.loop = false; vid.currentTime = 0; vid.controls = box.classList.contains("big");
    sound.style.display = "none"; vid.play().catch(function () {}); track("summary_video_play");
  }
  var before = null;
  /* Grow and shrink from where the card actually is: measure before and after, then animate the difference */
  function flip(change, done) {
    if (still || !box.classList.contains("in")) { change(); if (done) done(); return; }
    var a = box.getBoundingClientRect();
    box.style.transition = "none"; change();
    var b = box.getBoundingClientRect(), k = a.width / b.width;
    box.style.transformOrigin = "0 0";
    box.style.transform = "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px) scale(" + k + ")";
    box.offsetWidth; // commit the start frame
    box.style.transition = "transform .5s cubic-bezier(.2,.8,.2,1)";
    box.style.transform = "";
    setTimeout(function () { box.style.transition = ""; box.style.transformOrigin = ""; if (done) done(); }, 520);
  }
  function setBig(on) { flip(function () { setBigNow(on); }); }
  function setBigNow(on) {
    if (on) before = document.activeElement;
    box.classList.toggle("big", on);
    if (live) vid.controls = on; // small card: no native controls, a tap opens the big view
    if (on) { box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); }
    else { box.removeAttribute("role"); box.removeAttribute("aria-modal"); }
    sizeBtn.innerHTML = on ? ic.small : ic.big; sizeBtn.setAttribute("aria-label", on ? "Shrink video" : "Expand video");
    if (on) {
      scrim = document.createElement("div"); scrim.className = "cv-scrim"; scrim.addEventListener("click", function () { setBig(false); });
      document.body.appendChild(scrim); requestAnimationFrame(function () { scrim && scrim.classList.add("in"); });
      if (!live) withSound(); track("summary_video_expand");
      sizeBtn.focus();
    } else {
      if (scrim) { scrim.remove(); scrim = null; }
      if (before && before.focus && document.contains(before) && !box.contains(before)) { try { before.focus(); } catch (e) {} }
      before = null;
    }
  }
  var dock = document.createElement("button");
  dock.type = "button"; dock.className = "cv-dock";
  dock.setAttribute("aria-label", "Open the " + V.project + " summary video, " + V.mins + " minutes");
  dock.innerHTML = '<span class="cv-dock-thumb" style="background-image:url(\'' + ROOT + V.poster + '\')"></span><span class="cv-dock-t">Summary · ' + V.mins + ' min</span>';
  dock.addEventListener("click", function () { restore(true); });

  function showDock(focus) {
    if (!dock.isConnected) document.body.appendChild(dock);
    try { window.LiquidGlass && window.LiquidGlass.refresh(); } catch (e) { /* glass is optional */ }
    requestAnimationFrame(function () { requestAnimationFrame(function () { dock.classList.add("in"); if (focus) dock.focus(); }); });
  }
  function minimise() {
    var hadFocus = box.contains(document.activeElement);
    vid.pause();
    function tuck() { box.classList.add("min"); box.setAttribute("aria-hidden", "true"); showDock(hadFocus); }
    if (box.classList.contains("big")) flip(function () { setBigNow(false); }, tuck); else tuck();
    try { sessionStorage.setItem(KEY, "1"); } catch (e) { /* private mode */ }
    track("summary_video_minimise");
  }
  function restore(focus) {
    dock.classList.remove("in");
    box.classList.remove("min"); box.removeAttribute("aria-hidden");
    if (!box.isConnected) { document.body.appendChild(box); requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("in"); }); }); }
    if (!live && !still && !light) vid.play().catch(function () {});
    if (focus) setTimeout(function () { sizeBtn.focus(); }, 60);
    try { sessionStorage.removeItem(KEY); } catch (e) { /* private mode */ }
    track("summary_video_restore");
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest(".cv-btn");
    if (b) { e.stopPropagation(); if (b.dataset.a === "min") minimise(); else setBig(!box.classList.contains("big")); return; }
    if (!e.target.closest(".cv-media")) return;
    if (!box.classList.contains("big")) { setBig(true); if (live && vid.paused) vid.play().catch(function () {}); return; }
    if (!(live && e.target === vid)) withSound();
  });
  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("big")) return;
    if (e.key === "Escape") { setBig(false); return; }
    if (e.key !== "Tab") return;
    var f = Array.prototype.filter.call(box.querySelectorAll("button, video[controls]"), function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!box.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  });

  function prime() {
    if (still || light || vid.preload === "auto") return;
    vid.preload = "auto";
    vid.addEventListener("loadedmetadata", function () { if (!live) vid.currentTime = V.preview || 0; }, { once: true });
  }
  setTimeout(function () {
    document.body.appendChild(box);
    if (startMin) {
      /* minimised earlier this visit: come back as the side tab, not the full card */
      box.classList.add("min"); box.setAttribute("aria-hidden", "true"); prime(); showDock(false);
      requestAnimationFrame(function () { box.classList.add("in"); });
      track("summary_video_docked");
      return;
    }
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("in"); }); });
    prime(); if (!still && !light) vid.play().catch(function () {});
    track("summary_video_shown");
  }, 4000);
})();
