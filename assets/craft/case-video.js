/* Case study summary video: a small player that slides in from the bottom left, like YouTube's mini player.
   Loaded by access.js only on the unlocked pages listed in VIDEOS (never on the lock screen).
   - Appears 10 seconds after the page opens. Muted preview plays on loop (captions are in the video).
   - Click the video: restarts with sound. Expand: plays large in the middle of the screen.
   - Close: hidden for the rest of the visit (sessionStorage), so it doesn't nag.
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
  var KEY = "cv-closed:" + page;
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) { /* private mode */ }
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = "" +
    ".cv{position:fixed;left:24px;bottom:24px;z-index:950;width:360px;max-width:calc(100vw - 32px);background:#fff;color:#111;border-radius:16px;overflow:hidden;" +
    "box-shadow:0 24px 60px -18px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.06);font:inherit;transform:translateX(calc(-100% - 40px));opacity:0;" +
    "transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .35s ease}" +
    ".cv.in{transform:none;opacity:1}" +
    ".cv-media{position:relative;aspect-ratio:16/9;background:#0b0b0b;cursor:pointer}" +
    ".cv-media video{display:block;width:100%;height:100%;object-fit:cover}" +
    ".cv-tag{position:absolute;left:10px;top:10px;background:rgba(10,10,10,.72);color:#fff;font-size:12px;font-weight:600;letter-spacing:.02em;padding:5px 9px;border-radius:999px;pointer-events:none}" +
    ".cv-sound{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:6px;background:#fff;color:#111;font-size:12px;font-weight:600;padding:6px 10px;border-radius:999px;pointer-events:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.25)}" +
    ".cv-btns{position:absolute;right:8px;top:8px;display:flex;gap:6px}" +
    ".cv-btn{width:30px;height:30px;border:0;border-radius:50%;background:rgba(10,10,10,.72);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}" +
    ".cv-btn:hover{background:#000}.cv-btn svg{width:15px;height:15px}" +
    ".cv-txt{padding:12px 14px 14px}" +
    ".cv-t{font-size:15px;font-weight:650;line-height:1.3;margin:0}" +
    ".cv-s{font-size:13px;line-height:1.4;color:#5f6368;margin:4px 0 0}" +
    ".cv.big{left:50%;bottom:50%;width:min(1040px,calc(100vw - 48px));transform:translate(-50%,50%);border-radius:18px;z-index:1001}" +
    ".cv.big .cv-txt,.cv.big .cv-sound,.cv.big .cv-tag{display:none}" +
    ".cv-scrim{position:fixed;inset:0;z-index:1000;background:rgba(10,10,10,.55);opacity:0;transition:opacity .3s}" +
    ".cv-scrim.in{opacity:1}" +
    "@media (max-width:560px){.cv{left:12px;bottom:12px;width:calc(100vw - 24px)}}" +
    "@media (prefers-reduced-motion:reduce){.cv,.cv-scrim{transition:none}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var ic = {
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    big: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
    small: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/></svg>',
    vol: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>'
  };

  var box = document.createElement("aside");
  box.className = "cv"; box.setAttribute("aria-label", V.project + " summary video");
  box.innerHTML =
    '<div class="cv-media">' +
      '<video playsinline muted loop preload="none" poster="' + ROOT + V.poster + '"><source src="' + ROOT + V.src + '" type="video/mp4"></video>' +
      '<span class="cv-tag">Project summary · ' + V.mins + ' min</span>' +
      '<span class="cv-sound">' + ic.vol + 'Tap to watch with sound</span>' +
      '<div class="cv-btns"><button class="cv-btn" data-a="size" aria-label="Expand video">' + ic.big + '</button><button class="cv-btn" data-a="close" aria-label="Close video">' + ic.x + '</button></div>' +
    '</div>' +
    '<div class="cv-txt"><p class="cv-t">Short on time? Watch the whole project in ' + V.mins + ' minutes.</p>' +
    '<p class="cv-s">The problem, the research, the six key decisions and what changed, narrated by me.</p></div>';
  var vid = box.querySelector("video"), sound = box.querySelector(".cv-sound"), sizeBtn = box.querySelector('[data-a="size"]');
  var scrim = null, live = false;

  function track(name) { try { if (window.GAAccess && window.GAAccess.track) window.GAAccess.track(name, { case_study: V.project }); } catch (e) { /* no GA */ } }
  function withSound() {
    if (live) { if (vid.paused) vid.play(); else vid.pause(); return; }
    live = true; vid.muted = false; vid.loop = false; vid.currentTime = 0; vid.controls = true;
    sound.style.display = "none"; vid.play().catch(function () {}); track("summary_video_play");
  }
  function setBig(on) {
    box.classList.toggle("big", on);
    sizeBtn.innerHTML = on ? ic.small : ic.big; sizeBtn.setAttribute("aria-label", on ? "Shrink video" : "Expand video");
    if (on) {
      scrim = document.createElement("div"); scrim.className = "cv-scrim"; scrim.addEventListener("click", function () { setBig(false); });
      document.body.appendChild(scrim); requestAnimationFrame(function () { scrim && scrim.classList.add("in"); });
      if (!live) withSound(); track("summary_video_expand");
    } else if (scrim) { scrim.remove(); scrim = null; }
  }
  function close() {
    setBig(false); vid.pause(); box.classList.remove("in");
    setTimeout(function () { box.remove(); }, 600);
    try { sessionStorage.setItem(KEY, "1"); } catch (e) { /* private mode */ }
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest(".cv-btn");
    if (b) { e.stopPropagation(); if (b.dataset.a === "close") close(); else setBig(!box.classList.contains("big")); return; }
    if (e.target.closest(".cv-media") && !(live && e.target === vid)) withSound();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.classList.contains("big")) setBig(false); });

  setTimeout(function () {
    document.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("in"); }); });
    if (!still) { vid.preload = "auto"; vid.addEventListener("loadedmetadata", function () { if (!live) vid.currentTime = V.preview || 0; }, { once: true }); vid.play().catch(function () {}); }
    track("summary_video_shown");
  }, 10000);
})();
