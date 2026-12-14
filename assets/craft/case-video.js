/* Case study summary video: a small player that slides in from the bottom left, like YouTube's mini player.
   - Two videos: a 1 minute quick look plays by default (card and pop-up). The pop-up has a switch at the top for the full 5 minute video.
     When the quick look ends, the pop-up offers "Watch the 5 minute video" and "Read the full case study".
   Loaded by access.js only on the unlocked pages listed in VIDEOS (never on the lock screen).
   - The pill shows as soon as the page opens; after 4 seconds it grows into the card. Muted preview loops (captions are in the video).
   - Click the video: opens the large view in the middle of the screen and plays with sound.
   - No close: minimise shrinks it into a glass pill in the same corner; tap the pill to bring it back.
   - Drag the card or the pill to any of the four corners; it snaps there and remembers it.
   - Hover the video: a play / pause button shows in the middle (always shown on touch screens).
   - prefers-reduced-motion: no slide and no autoplay, just the poster. */
(function () {
  "use strict";
  var D = "assets/craft/case/video/";
  var CC = { project: "Contextual Chat", detail: "craft-contextual-chat-detailed.html", clips: {
    short: { src: D + "cc-teaser.mp4", poster: D + "cc-teaser-poster.jpg", mins: 1 },
    full: { src: D + "cc-summary.mp4", poster: D + "cc-summary-poster.jpg", mins: 5 }
  } };
  var VIDEOS = {
    "craft-contextual-chat-detailed.html": CC,
    "craft-contextual-chat.html": CC,
    /* Deal Room has only the quick look: no video switch, and the end offers just the case study */
    "craft-deal-room.html": { project: "Deal Room", detail: "craft-deal-room.html", clips: {
      short: { src: D + "dr-teaser.mp4", poster: D + "dr-teaser-poster.jpg", mins: 1 }
    } },
    /* Linkse: one 2 minute overview, same as Deal Room (no switch) */
    "craft-linkse.html": { project: "Linkse", detail: "craft-linkse.html", clips: {
      short: { src: D + "lk-overview.mp4", poster: D + "lk-overview-poster.jpg", mins: 2 }
    } },
    /* Linkse share page: same video, and it never leaves the page */
    "linkse.html": { project: "Linkse", detail: "linkse.html", clips: {
      short: { src: D + "lk-overview.mp4", poster: D + "lk-overview-poster.jpg", mins: 2 }
    } }
  };
  var me = document.currentScript && document.currentScript.src;
  var ROOT = me ? me.replace(/assets\/craft\/case-video\.js(\?.*)?$/, "") : new URL("./", location.href).href;
  var page = location.pathname.split("/").pop() || "index.html";
  var V = VIDEOS[page];
  if (!V || document.getElementById("lk-nda")) return; // lk-nda = the lock screen is showing (GA_LOCK_PAGE stays set after unlock, so it can't be used)
  /* every visit to the page starts as the pill and grows into the card; clear the old "stay minimised" flag */
  try { sessionStorage.removeItem("cv-min:" + page); } catch (e) { /* private mode */ }
  var cur = "short", C = V.clips.short;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Don't pull the 8 MB file for a muted preview on phones, Save-Data or slow links: poster until tapped */
  var conn = navigator.connection || {};
  var light = (window.matchMedia && window.matchMedia("(max-width: 560px)").matches) || conn.saveData || /(^|-)2g$|3g/.test(conn.effectiveType || "");

  var css = "" +
    ".cv{position:fixed;z-index:950;width:360px;max-width:calc(100vw - 32px);color:#1f1f23;border-radius:18px;overflow:hidden;" +
    /* the same white glass as the case page's Home pill (liquid-glass.js adds the rim, glare and lens) */
    "background:rgba(255,255,255,.66);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);" +
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 0 0 .5px rgba(10,10,20,.07),0 24px 60px -18px rgba(30,20,60,.3);font:inherit;transform:translateX(var(--off));opacity:0;" +
    "transform-origin:var(--org);transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .35s ease}" +
    ".cv.in{transform:none;opacity:1}" +
    /* four corners, like YouTube's mini player: drag the card or the pill and it snaps to the nearest one */
    ".cv,.cv-dock{--g:24px;--gt:84px;--off:calc(-100% - 40px);--org:0 100%}" +
    ".cv[data-c=bl],.cv-dock[data-c=bl]{left:var(--g);bottom:var(--g);right:auto;top:auto}" +
    ".cv[data-c=br],.cv-dock[data-c=br]{right:var(--g);bottom:var(--g);left:auto;top:auto;--off:calc(100% + 40px);--org:100% 100%}" +
    ".cv[data-c=tl],.cv-dock[data-c=tl]{left:var(--g);top:var(--gt);right:auto;bottom:auto;--org:0 0}" +
    ".cv[data-c=tr],.cv-dock[data-c=tr]{right:var(--g);top:var(--gt);left:auto;bottom:auto;--off:calc(100% + 40px);--org:100% 0}" +
    "@media (max-width:560px){.cv,.cv-dock{--g:12px;--gt:72px}}" +
    ".cv:not(.big){touch-action:none;-webkit-user-select:none;user-select:none}.cv.drag,.cv-dock.drag{transition:none!important;cursor:grabbing;z-index:960}.cv.drag *{cursor:grabbing}" +
    ".cv-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 8px 8px 12px}" +
    ".cv-media{position:relative;aspect-ratio:16/9;background:#0b0b0b;cursor:pointer}" +
    ".cv-media video{display:block;width:100%;height:100%;object-fit:cover}" +
    ".cv-tag{font-size:12px;font-weight:600;letter-spacing:.02em;color:#3c4043}" +
    /* play / pause: a glass button in the middle that shows on hover (always on touch screens) */
    ".cv-pp{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border:0;border-radius:50%;padding:0;display:grid;place-items:center;cursor:pointer;color:#1f1f23;" +
    "background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);box-shadow:inset 0 1px 0 #fff,0 8px 24px -6px rgba(0,0,0,.35);" +
    "opacity:0;transform:scale(.9);transition:opacity .2s ease,transform .25s cubic-bezier(.2,.8,.2,1),background .2s}" +
    ".cv-pp svg{width:22px;height:22px}.cv-pp:hover{background:rgba(255,255,255,.92)}" +
    ".cv-media:hover .cv-pp,.cv-pp.kb:focus-visible{opacity:1;transform:none}" +
    "@media (hover:none){.cv-pp{opacity:1;transform:none}.cv-pp.is-playing{opacity:0}}" +
    ".cv.big .cv-pp{width:72px;height:72px;margin:-44px 0 0 -36px}.cv.big .cv-pp svg{width:28px;height:28px}" +
    ".cv-btns{display:flex;gap:6px}" +
    ".cv-btn{width:30px;height:30px;border:0;border-radius:50%;background:rgba(255,255,255,.7);box-shadow:inset 0 1px 0 #fff,0 1px 3px rgba(20,15,40,.12);color:#202124;display:grid;place-items:center;cursor:pointer;padding:0;transition:background .2s}" +
    ".cv-btn:hover{background:#fff}.cv button:focus{outline:none}.cv-btn:focus-visible{box-shadow:0 0 0 2px rgba(31,31,35,.35)}.cv-btn svg{width:15px;height:15px}" +
    /* the switch at the top of the pop-up: quick look / full video */
    ".cv-tabs{display:none;gap:4px;padding:3px;border-radius:999px;background:rgba(20,20,40,.07)}" +
    ".cv.big .cv-tabs{display:flex}.cv.big .cv-bar:has(.cv-tabs) .cv-tag{display:none}" +
    ".cv-tab{border:0;border-radius:999px;padding:6px 14px;font:inherit;font-size:13px;font-weight:600;color:#5a5d62;background:transparent;cursor:pointer;white-space:nowrap;transition:background .2s,color .2s,box-shadow .2s}" +
    ".cv-tab:hover{color:#1f1f23}.cv-tab[aria-selected=true]{background:#fff;color:#1f1f23;box-shadow:0 1px 3px rgba(20,15,40,.16)}" +
    ".cv-tab:focus{outline:none}.cv-tab:focus-visible{box-shadow:0 0 0 2px rgba(31,31,35,.35)}" +
    /* when the quick look ends: two ways to go deeper */
    ".cv-end{position:absolute;left:0;right:0;bottom:68px;display:none;justify-content:center;gap:10px;flex-wrap:wrap;padding:0 16px;pointer-events:none}" +
    ".cv.big .cv-end.on{display:flex}" +
    ".cv-end button{pointer-events:auto;border:0;border-radius:999px;padding:10px 18px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;color:#1f1f23;background:rgba(255,255,255,.86);" +
    "-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);box-shadow:inset 0 1px 0 #fff,0 0 0 .5px rgba(10,10,20,.12),0 8px 22px -8px rgba(30,20,60,.35);transition:background .2s}" +
    ".cv-end button:hover{background:#fff}.cv-end button:first-child{background:#1f1f23;color:#fff}.cv-end button:first-child:hover{background:#34343a}.cv-end button:focus{outline:none}.cv-end button:focus-visible{box-shadow:0 0 0 2px #fff,0 0 0 4px rgba(31,31,35,.6)}" +
    ".cv-txt{padding:12px 14px 14px}" +
    ".cv-t{font-size:14px;font-weight:600;line-height:1.35;margin:0;color:#1f1f23}" +
    ".cv.big{left:0;right:0;top:0;bottom:0;margin:auto;height:max-content;width:min(1040px,calc(100vw - 48px));transform:none;border-radius:20px;z-index:1001}" +
    ".cv.big .cv-txt{display:none}" +
    ".cv-scrim{position:fixed;inset:0;z-index:1000;background:rgba(10,10,10,.55);opacity:0;transition:opacity .3s}" +
    ".cv-scrim.in{opacity:1}" +
    "@media (max-width:560px){.cv{width:224px;border-radius:14px}.cv-txt{display:none}.cv-bar{padding:6px 6px 6px 10px}.cv-tag{font-size:11px}.cv-tab{padding:5px 10px;font-size:12px}.cv-end{position:static;padding:10px 12px 12px;gap:8px}.cv-end button{padding:8px 14px;font-size:13px}.cv-btn{width:26px;height:26px}.cv-pp{width:44px;height:44px;margin:-22px 0 0 -22px}.cv-pp svg{width:18px;height:18px}.cv.big{left:0;bottom:0;width:calc(100vw - 24px)}}" +
    ".cv.min{transform:scale(var(--k,.4));opacity:0;pointer-events:none;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .3s ease .1s}" +
    /* the dock: a small glass pill in the same bottom-left spot as the card (liquid-glass.js adds the rim, glare and lens) */
    ".cv-dock{position:fixed;z-index:950;display:flex;align-items:center;gap:10px;padding:6px 16px 6px 6px;border:0;border-radius:999px;" +
    "background:rgba(255,255,255,.66);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);color:#1f1f23;font:inherit;cursor:pointer;" +
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 10px 28px -8px rgba(30,20,60,.22);transform-origin:var(--org);transform:scale(.7);opacity:0;pointer-events:none;touch-action:none;" +
    "transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .25s ease,background .3s ease}" +
    ".cv-dock.in{transform:none;opacity:1;pointer-events:auto;transition-delay:.15s,.15s,0s}" +
    ".cv-dock.lg:hover{background:rgba(255,255,255,.82)}" +
    ".cv-dock:focus{outline:none}.cv-dock:focus-visible{box-shadow:0 0 0 2px rgba(31,31,35,.35)}" +
    ".cv-dock-thumb{position:relative;flex:none;width:40px;height:40px;border-radius:50%;background:#0b0b0b center/cover no-repeat}" +
    ".cv-dock-thumb::before{content:'';position:absolute;inset:0;border-radius:inherit;background:rgba(10,10,14,.35)}" +
    ".cv-dock-thumb::after{content:'';position:absolute;left:50%;top:50%;width:0;height:0;margin:-6px 0 0 -3px;border-left:10px solid #fff;border-top:6px solid transparent;border-bottom:6px solid transparent}" +
    ".cv-dock-t{font-size:13px;font-weight:600;white-space:nowrap}" +
    "@media (max-width:560px){.cv-dock{padding:5px 14px 5px 5px}.cv-dock-thumb{width:34px;height:34px}.cv-dock-t{font-size:12px}}" +
    "@media (prefers-reduced-motion:reduce){.cv,.cv-scrim,.cv-dock{transition:none}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  /* The dock uses the site's liquid glass (rim light, cursor glare, lens, magnetic lean). Pull it in if this page doesn't have it. */
  if (!window.__lg) {
    if (!document.querySelector('link[href*="liquid-glass.css"]')) { var lc = document.createElement("link"); lc.rel = "stylesheet"; lc.href = ROOT + "assets/craft/liquid-glass.css?v=4"; document.head.appendChild(lc); }
    var lj = document.createElement("script"); lj.src = ROOT + "assets/craft/liquid-glass.js?v=8"; lj.defer = true;
    lj.onload = function () { try { if (dock.isConnected) window.LiquidGlass.refresh(); } catch (e) {} };
    document.head.appendChild(lj);
  }

  var ic = {
    min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    big: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
    small: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
    vol: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>'
  };

  var box = document.createElement("aside");
  var CK = "cv-corner", corner = "bl";
  try { corner = localStorage.getItem(CK) || "bl"; } catch (e) { /* storage blocked */ }
  if (!/^(tl|tr|bl|br)$/.test(corner)) corner = "bl";
  box.className = "cv"; box.dataset.c = corner; box.setAttribute("aria-label", V.project + " summary video");
  box.innerHTML =
    '<div class="cv-bar"><span class="cv-tag">Project summary · ' + C.mins + ' min</span>' +
      (V.clips.full ? '<div class="cv-tabs" role="tablist" aria-label="Choose a video"><button type="button" role="tab" class="cv-tab" data-v="short" aria-selected="true">Quick look · ' + V.clips.short.mins + ' min</button><button type="button" role="tab" class="cv-tab" data-v="full" aria-selected="false">Full video · ' + V.clips.full.mins + ' min</button></div>' : '') +
      '<div class="cv-btns"><button type="button" class="cv-btn" data-a="size" aria-label="Expand video">' + ic.big + '</button><button type="button" class="cv-btn" data-a="min" aria-label="Minimise video to the side">' + ic.min + '</button></div></div>' +
    '<div class="cv-media">' +
      '<video playsinline muted loop preload="none" poster="' + ROOT + C.poster + '" src="' + ROOT + C.src + '"></video>' +
      '<button type="button" class="cv-pp" aria-label="Play with sound">' + ic.play + '</button>' +
    '</div>' +
    '<div class="cv-end">' + (V.clips.full ? '<button type="button" data-e="full">Watch the ' + V.clips.full.mins + ' minute video</button>' : '') + '<button type="button" data-e="case">Read the full case study</button></div>' +
    '<div class="cv-txt"><p class="cv-t">A ' + C.mins + ' minute video of me walking you through this project.</p></div>';
  var vid = box.querySelector("video"), pp = box.querySelector(".cv-pp"), sizeBtn = box.querySelector('[data-a="size"]');
  var endEl = box.querySelector(".cv-end"), tabs = box.querySelectorAll(".cv-tab"), tagEl = box.querySelector(".cv-tag"), txtEl = box.querySelector(".cv-t");
  var scrim = null, live = false;
  /* Move focus only for keyboard users, so a mouse click never leaves a ring behind */
  var kb = false;
  document.addEventListener("keydown", function (e) { if (e.key === "Tab" || e.key === "Enter" || e.key === " ") kb = true; }, true);
  document.addEventListener("pointerdown", function () { kb = false; }, true);
  function focusKb(el) { if (kb && el && el.focus) el.focus(); }
  function syncPP() {
    var playing = live && !vid.paused;
    pp.innerHTML = playing ? ic.pause : ic.play; pp.classList.toggle("is-playing", playing);
    pp.setAttribute("aria-label", playing ? "Pause" : (live ? "Play" : "Play with sound"));
  }
  /* the end-of-quick-look buttons show only in the pop-up, only for the short video, only once it has played to the end */
  function syncEnd() { endEl.classList.toggle("on", cur === "short" && live && vid.ended); }
  vid.addEventListener("play", function () { syncPP(); syncEnd(); }); vid.addEventListener("pause", syncPP);
  vid.addEventListener("ended", function () { syncPP(); syncEnd(); track("summary_video_ended_" + cur); });

  function track(name) { try { if (window.GAAccess && window.GAAccess.track) window.GAAccess.track(name, { case_study: V.project }); } catch (e) { /* no GA */ } }
  function withSound() {
    if (live) { if (vid.paused) vid.play().catch(function () {}); else vid.pause(); return; }
    live = true; vid.muted = false; vid.loop = false; vid.currentTime = 0; vid.controls = box.classList.contains("big");
    vid.play().catch(function () {}); syncPP(); track("summary_video_play");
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
    syncEnd();
    if (on) {
      scrim = document.createElement("div"); scrim.className = "cv-scrim"; scrim.addEventListener("click", function () { setBig(false); });
      document.body.appendChild(scrim); requestAnimationFrame(function () { scrim && scrim.classList.add("in"); });
      if (!live) withSound(); track("summary_video_expand");
      focusKb(sizeBtn);
    } else {
      if (scrim) { scrim.remove(); scrim = null; }
      if (before && before.focus && document.contains(before) && !box.contains(before)) { try { focusKb(before); } catch (e) {} }
      before = null;
    }
  }
  var dock = document.createElement("button");
  dock.type = "button"; dock.className = "cv-dock"; dock.dataset.c = corner;
  dock.innerHTML = '<span class="cv-dock-thumb"></span><span class="cv-dock-t"></span>';
  var dockThumb = dock.querySelector(".cv-dock-thumb"), dockT = dock.querySelector(".cv-dock-t");
  /* names, minutes and thumbnail follow whichever video is loaded */
  function labels() {
    tagEl.textContent = "Project summary · " + C.mins + " min";
    txtEl.textContent = "A " + C.mins + " minute video of me walking you through this project.";
    dockT.textContent = "Summary · " + C.mins + " min";
    dock.setAttribute("aria-label", "Open the " + V.project + " summary video, " + C.mins + (C.mins === 1 ? " minute" : " minutes"));
    dockThumb.style.backgroundImage = "url('" + ROOT + C.poster + "')";
  }
  labels();
  /* switch between the quick look and the full video: loads it and plays it with sound */
  function showClip(k) {
    if (k === cur || !V.clips[k]) return;
    cur = k; C = V.clips[k];
    vid.pause(); vid.poster = ROOT + C.poster; vid.src = ROOT + C.src; vid.preload = "auto"; vid.load();
    live = true; vid.muted = false; vid.loop = false; vid.controls = box.classList.contains("big");
    Array.prototype.forEach.call(tabs, function (t) { t.setAttribute("aria-selected", t.dataset.v === k ? "true" : "false"); });
    labels(); syncEnd(); syncPP();
    vid.play().catch(function () {});
    track("summary_video_show_" + k);
  }
  function readCase() {
    track("summary_video_read_case");
    if (page === V.detail) { setBig(false); return; }
    var a = document.querySelector('a[href$="' + V.detail + '"]');
    if (a) a.click(); else location.href = ROOT + V.detail;
  }
  dock.addEventListener("click", function (e) { if (dragged) { e.preventDefault(); return; } restore(true); });

  function showDock(focus) {
    if (!dock.isConnected) document.body.appendChild(dock);
    try { window.LiquidGlass && window.LiquidGlass.refresh(); } catch (e) { /* glass is optional */ }
    requestAnimationFrame(function () { requestAnimationFrame(function () { dock.classList.add("in"); if (focus) focusKb(dock); }); });
  }
  function minimise() {
    var hadFocus = box.contains(document.activeElement);
    vid.pause();
    function tuck() {
      /* shrink the card into the pill: both sit bottom-left, so scale toward that corner */
      if (!dock.isConnected) document.body.appendChild(dock);
      var k = dock.offsetWidth && box.offsetWidth ? Math.max(.2, dock.offsetWidth / box.offsetWidth) : .4;
      box.style.setProperty("--k", k.toFixed(3));
      if (!kb && box.contains(document.activeElement)) document.activeElement.blur();
      box.classList.add("min"); box.setAttribute("aria-hidden", "true"); showDock(hadFocus);
    }
    if (box.classList.contains("big") && !still) {
      /* from the pop-up straight into the pill: one move, no stop at the small card */
      if (!dock.isConnected) document.body.appendChild(dock);
      var a = box.getBoundingClientRect();
      var tx = dock.offsetLeft, ty = dock.offsetTop, tw = dock.offsetWidth || 160;
      if (scrim) scrim.classList.remove("in");
      box.style.transformOrigin = "0 0";
      box.style.transition = "transform .45s cubic-bezier(.2,.8,.2,1),opacity .3s ease .12s";
      box.style.transform = "translate(" + (tx - a.left) + "px," + (ty - a.top) + "px) scale(" + (tw / a.width) + ")";
      box.style.opacity = "0";
      showDock(hadFocus);
      setTimeout(function () {
        box.style.transition = "none"; setBigNow(false);
        if (!kb && box.contains(document.activeElement)) document.activeElement.blur();
        box.style.setProperty("--k", Math.max(.2, tw / box.offsetWidth).toFixed(3));
        box.classList.add("min"); box.setAttribute("aria-hidden", "true");
        box.style.transform = ""; box.style.opacity = ""; box.style.transformOrigin = "";
        box.offsetWidth; box.style.transition = "";
      }, 470);
    } else if (box.classList.contains("big")) { setBigNow(false); tuck(); } else tuck();
    track("summary_video_minimise");
  }
  function restore(focus) {
    dock.classList.remove("in");
    box.classList.remove("min"); box.removeAttribute("aria-hidden");
    if (!box.isConnected) { document.body.appendChild(box); requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("in"); }); }); }
    if (!live && !still && !light) vid.play().catch(function () {});
    if (focus) setTimeout(function () { focusKb(sizeBtn); }, 60);
    track("summary_video_restore");
  }
  box.addEventListener("click", function (e) {
    var tb = e.target.closest(".cv-tab");
    if (tb) { e.stopPropagation(); showClip(tb.dataset.v); return; }
    var eb = e.target.closest(".cv-end button");
    if (eb) { e.stopPropagation(); if (eb.dataset.e === "full") showClip("full"); else readCase(); return; }
    var b = e.target.closest(".cv-btn");
    if (b) { e.stopPropagation(); if (b.dataset.a === "min") minimise(); else setBig(!box.classList.contains("big")); return; }
    if (e.target.closest(".cv-pp")) {
      e.stopPropagation();
      if (!live) { setBig(true); return; } // first play: open the big view with sound
      if (vid.paused) vid.play().catch(function () {}); else vid.pause();
      return;
    }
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

  /* ───── Drag to a corner (card and pill). A short press is still a click. ───── */
  var dragged = false;
  function setCorner(c) {
    corner = c; box.dataset.c = c; dock.dataset.c = c;
    try { localStorage.setItem(CK, c); } catch (e) { /* storage blocked */ }
  }
  function draggable(el, canStart) {
    var sx, sy, on = false, id = null;
    el.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || !canStart(e)) return;
      sx = e.clientX; sy = e.clientY; on = false; dragged = false; id = e.pointerId;
    });
    document.addEventListener("pointermove", function (e) {
      if (id !== e.pointerId) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!on) { if (Math.abs(dx) + Math.abs(dy) < 8) return; on = true; dragged = true; el.classList.add("drag"); }
      el.style.transform = "translate(" + dx + "px," + dy + "px)";
    });
    function end(e) {
      if (id !== e.pointerId) return; id = null;
      if (!on) return; on = false;
      var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var c = (cy < innerHeight / 2 ? "t" : "b") + (cx < innerWidth / 2 ? "l" : "r");
      setCorner(c);
      el.style.transform = "";
      var n = el.getBoundingClientRect();
      el.style.transform = "translate(" + (r.left - n.left) + "px," + (r.top - n.top) + "px)";
      el.offsetWidth; el.classList.remove("drag");
      el.style.transition = "transform .4s cubic-bezier(.2,.8,.2,1)";
      el.style.transform = "";
      setTimeout(function () { el.style.transition = ""; }, 420);
      setTimeout(function () { dragged = false; }, 0);
      track("summary_video_move_" + c);
    }
    document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
  }
  draggable(box, function (e) { return !box.classList.contains("big") && !box.classList.contains("min") && !e.target.closest(".cv-btn,.cv-pp,.cv-tab,.cv-end"); });
  draggable(dock, function () { return dock.classList.contains("in"); });
  box.addEventListener("click", function (e) { if (dragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  function prime() {
    if (still || light || vid.preload === "auto") return;
    vid.preload = "auto";
    vid.addEventListener("loadedmetadata", function () { if (!live && C.preview) vid.currentTime = C.preview; }, { once: true });
  }
  /* The pill is there from the moment the page opens. After 4 seconds it grows into the card,
     unless the visitor has already opened it or is dragging it. */
  document.body.appendChild(box);
  if (!dock.isConnected) document.body.appendChild(dock);
  box.style.setProperty("--k", Math.max(.2, dock.offsetWidth / (box.offsetWidth || 360)).toFixed(3));
  box.classList.add("min", "in"); box.setAttribute("aria-hidden", "true");
  prime(); showDock(false);
  track("summary_video_shown");
  setTimeout(function () {
    if (!box.classList.contains("min") || dock.matches(":hover") || dock.classList.contains("drag")) return;
    dock.classList.remove("in");
    box.classList.remove("min"); box.removeAttribute("aria-hidden");
    if (!still && !light) vid.play().catch(function () {});
  }, 4000);
})();
