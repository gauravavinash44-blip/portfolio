/* Linkse case study: the live setup demo in the hero, and progress bars on the scrolling wireframes.
   The demo plays a creator going from a name to a live page, on a loop, once it's on screen.
   Steps on the side jump to any point. Reduced motion: no autoplay, steps show end states. */
(function () {
  "use strict";

  /* ---------- Wireframe frames: a thin progress bar per scroller ---------- */
  document.querySelectorAll(".lk-wf2-scroll").forEach(function (sc) {
    var bar = document.createElement("i");
    bar.className = "lk-wf2-bar"; bar.setAttribute("aria-hidden", "true");
    sc.parentNode.appendChild(bar);
    function upd() {
      var max = sc.scrollHeight - sc.clientHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? sc.scrollTop / max : 0) + ")";
    }
    sc.addEventListener("scroll", upd, { passive: true });
    upd();
  });

  /* ---------- The demo ---------- */
  var root = document.querySelector("[data-lk-demo]");
  if (!root) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var screen = root.querySelector(".lkd-screen");
  var cursor = root.querySelector(".lkd-cursor");
  var stepsEl = root.querySelectorAll(".lkd-steps button");
  var playBtn = root.querySelector(".lkd-play");

  var PLAT = [
    ["ig", "Instagram"], ["yt", "YouTube"], ["wa", "WhatsApp"],
    ["x", "X"], ["tg", "Telegram"], ["web", "Website"],
    ["fb", "Facebook"], ["in", "LinkedIn"], ["em", "Email"]
  ];
  var GLYPH = {
    ig: '<rect x="5" y="5" width="14" height="14" rx="4"/><circle cx="12" cy="12" r="3.3"/><circle cx="16.3" cy="7.7" r=".6" fill="currentColor"/>',
    yt: '<path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none"/>',
    wa: '<path d="M6 18l1-3.2A6.5 6.5 0 1 1 9.4 17z"/>',
    x: '<path d="M7 7l10 10M17 7L7 17"/>',
    tg: '<path d="M5 12l13-6-3 13-4-4-3 2z"/>',
    web: '<circle cx="12" cy="12" r="6.5"/><path d="M5.5 12h13M12 5.5c2 2 2 11 0 13M12 5.5c-2 2-2 11 0 13"/>',
    fb: '<path d="M13 19v-6h2l.4-2.5H13V9c0-.7.3-1.2 1.3-1.2H15.5V5.6c-.4 0-1.2-.1-2-.1-2 0-3.2 1.2-3.2 3.3v1.7H8.5V13h1.8v6"/>',
    in: '<path d="M8 10v6M8 7.5v.1M11.5 16v-3.4c0-1.4.8-2.2 2-2.2s1.8.8 1.8 2.2V16M11.5 10v6"/>',
    em: '<rect x="5" y="7" width="14" height="10" rx="2"/><path d="M5.5 8l6.5 5 6.5-5"/>'
  };
  function ico(k) { return '<span class="lkd-ico is-' + k + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + GLYPH[k] + "</svg></span>"; }
  var LOCK = '<p class="lkd-foot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/></svg>Saved on this device until you publish.</p>';
  function head(n) { return '<div class="lkd-head"><span class="lkd-logo"><i></i>Linkse.</span><span>Step ' + n + ' of 6</span></div><div class="lkd-prog"><i style="width:' + (n / 6 * 100) + '%"></i></div>'; }

  var NAME = "priya-cooks";
  var BIO = "घर का खाना, आसान रेसिपी।";
  var LOOKS = [["paper", "Paper"], ["night", "Night"], ["editorial", "Editorial"], ["saffron", "Saffron"]];

  function pageMini(look) {
    return '<div class="lkd-page t-' + look + '"><span class="lkd-av">PS</span><b>Priya Sharma</b><small>@' + NAME + '</small><p>' + BIO + '</p>' +
      '<span class="lkd-btn" data-k="yt">' + ico("yt") + 'मेरा यूट्यूब चैनल</span><span class="lkd-btn" data-k="ig">' + ico("ig") + 'Instagram</span><span class="lkd-btn" data-k="wa">' + ico("wa") + 'ऑर्डर के लिए WhatsApp</span>' +
      '<em>Made with Linkse</em></div>';
  }

  var SCREENS = {
    claim: function () {
      return head(1) + '<h4>Claim your link</h4><p class="lkd-sub">This is the address you\'ll share. You can change it later.</p>' +
        '<div class="lkd-field" data-f="name"><span class="lkd-pre">linkse.in/</span><span class="lkd-val"></span><i class="lkd-caret"></i></div>' +
        '<p class="lkd-ok">✓ Available now. Publish to make it yours.</p>' +
        '<span class="lkd-cta" data-t="go">Continue</span>' + LOCK;
    },
    plat: function () {
      return head(3) + '<h4>Which platforms are you on?</h4><p class="lkd-sub">Pick a few to get started.</p><div class="lkd-grid">' +
        PLAT.map(function (p) { return '<span class="lkd-tile" data-t="' + p[0] + '">' + ico(p[0]) + "<small>" + p[1] + "</small></span>"; }).join("") +
        '</div><span class="lkd-cta" data-t="go">Continue</span>' + LOCK;
    },
    links: function () {
      return head(4) + '<h4>Add your links</h4><p class="lkd-sub">Handles are fine. We\'ll work out the rest.</p>' +
        [["ig", "Instagram", "priya.cooks"], ["yt", "YouTube", "@priyacooks"], ["wa", "WhatsApp", "98765 43210"]].map(function (r) {
          return '<div class="lkd-row">' + ico(r[0]) + '<div><small>' + r[1] + '</small><div class="lkd-field sm" data-f="' + r[0] + '"><span class="lkd-val"></span><i class="lkd-caret"></i></div></div></div>';
        }).join("") + '<span class="lkd-cta" data-t="go">Continue</span>' + LOCK;
    },
    bio: function () {
      return head(5) + '<h4>Add your details</h4><div class="lkd-avbig">PS</div>' +
        '<small class="lkd-lab">Name</small><div class="lkd-field sm" data-f="nm"><span class="lkd-val"></span><i class="lkd-caret"></i></div>' +
        '<small class="lkd-lab">Bio</small><div class="lkd-field sm tall" data-f="bio"><span class="lkd-val"></span><i class="lkd-caret"></i></div>' +
        '<p class="lkd-count"><span>0</span> of 160</p><span class="lkd-cta" data-t="go">Continue</span>' + LOCK;
    },
    look: function () {
      return head(6) + '<h4>Pick a look</h4><div class="lkd-prev">' + pageMini("paper") + '</div><div class="lkd-sw">' +
        LOOKS.map(function (l, i) { return '<span class="lkd-swb t-' + l[0] + (i ? "" : " is-on") + '" data-t="' + l[0] + '"><i></i><small>' + l[1] + "</small></span>"; }).join("") +
        '</div><span class="lkd-cta" data-t="go">Publish my page</span>' + LOCK +
        '<div class="lkd-sheet"><b>Create a free account to put your page live</b><div class="lkd-field sm" data-f="em"><span class="lkd-val"></span><i class="lkd-caret"></i></div><span class="lkd-cta" data-t="acct">Create account</span></div>';
    },
    live: function () {
      return '<div class="lkd-livebar"><span>linkse.in/<b>' + NAME + '</b></span><span class="lkd-chip">Published</span></div>' + pageMini("saffron") + '<div class="lkd-toast">Opening YouTube…</div>';
    }
  };

  var STEPS = ["claim", "plat", "links", "bio", "look", "publish", "live"];
  var run = 0, playing = false, cur = -1, visible = false;

  function wait(ms, id) { return new Promise(function (res, rej) { setTimeout(function () { id === run ? res() : rej("x"); }, ms); }); }
  function q(s) { return screen.querySelector(s); }
  function show(key) { screen.className = "lkd-screen s-" + key; screen.innerHTML = SCREENS[key](); cursor.classList.remove("is-on"); }
  function mark(i) { cur = i; stepsEl.forEach(function (b, j) { b.classList.toggle("is-on", j === i); b.classList.toggle("is-done", j < i); }); }

  function moveTo(el, id) {
    var p = root.querySelector(".lkd-phone").getBoundingClientRect(), r = el.getBoundingClientRect();
    var sc = p.width / root.querySelector(".lkd-phone").offsetWidth || 1;
    cursor.style.transform = "translate(" + ((r.left - p.left + r.width / 2) / sc) + "px," + ((r.top - p.top + r.height / 2) / sc) + "px)";
    cursor.classList.add("is-on");
    return wait(560, id);
  }
  function tap(el, id) {
    return moveTo(el, id).then(function () {
      cursor.classList.add("is-press"); el.classList.add("is-press");
      return wait(170, id);
    }).then(function () { cursor.classList.remove("is-press"); el.classList.remove("is-press"); return wait(140, id); });
  }
  function count(s) {
    try { return Array.from(new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(s)).length; } catch (e) { return Array.from(s).length; }
  }
  function type(f, text, id, speed) {
    var box = q('[data-f="' + f + '"]'), val = box.querySelector(".lkd-val"), chars = Array.from(text), i = 0;
    box.classList.add("is-focus");
    var cnt = f === "bio" ? q(".lkd-count span") : null;
    function next() {
      if (i >= chars.length) { box.classList.remove("is-focus"); return wait(220, id); }
      val.textContent += chars[i++];
      if (cnt) cnt.textContent = count(val.textContent);
      return wait(speed || 70, id).then(next);
    }
    return moveTo(box, id).then(next);
  }
  function setLook(k) {
    var pg = q(".lkd-prev .lkd-page"); pg.className = "lkd-page t-" + k;
    screen.querySelectorAll(".lkd-swb").forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-t") === k); });
  }

  /* End states, for jumping and reduced motion */
  var END = {
    claim: function () { show("claim"); q('[data-f="name"] .lkd-val').textContent = NAME; screen.classList.add("is-ok"); },
    plat: function () { show("plat"); ["ig", "yt", "wa"].forEach(function (k) { q('[data-t="' + k + '"]').classList.add("is-sel"); }); },
    links: function () { show("links"); [["ig", "priya.cooks"], ["yt", "@priyacooks"], ["wa", "98765 43210"]].forEach(function (r) { q('[data-f="' + r[0] + '"] .lkd-val').textContent = r[1]; }); },
    bio: function () { show("bio"); q('[data-f="nm"] .lkd-val').textContent = "Priya Sharma"; q('[data-f="bio"] .lkd-val').textContent = BIO; q(".lkd-count span").textContent = count(BIO); },
    look: function () { show("look"); setLook("saffron"); },
    publish: function () { END.look(); screen.classList.add("is-sheet"); q('[data-f="em"] .lkd-val').textContent = "priya@example.com"; },
    live: function () { show("live"); }
  };

  var PLAY = {
    claim: function (id) {
      show("claim");
      return wait(500, id).then(function () { return type("name", NAME, id, 85); })
        .then(function () { screen.classList.add("is-ok"); return wait(700, id); })
        .then(function () { return tap(q('[data-t="go"]'), id); });
    },
    plat: function (id) {
      show("plat");
      var p = wait(450, id);
      ["ig", "yt", "wa"].forEach(function (k) { p = p.then(function () { return tap(q('[data-t="' + k + '"]'), id); }).then(function () { q('[data-t="' + k + '"]').classList.add("is-sel"); return wait(160, id); }); });
      return p.then(function () { return tap(q('[data-t="go"]'), id); });
    },
    links: function (id) {
      show("links");
      return wait(400, id).then(function () { return type("ig", "priya.cooks", id); })
        .then(function () { return type("yt", "@priyacooks", id); })
        .then(function () { return type("wa", "98765 43210", id, 60); })
        .then(function () { return tap(q('[data-t="go"]'), id); });
    },
    bio: function (id) {
      show("bio");
      return wait(400, id).then(function () { return type("nm", "Priya Sharma", id); })
        .then(function () { return type("bio", BIO, id, 95); })
        .then(function () { return wait(500, id); })
        .then(function () { return tap(q('[data-t="go"]'), id); });
    },
    look: function (id) {
      show("look");
      var p = wait(500, id);
      ["night", "editorial", "saffron"].forEach(function (k) { p = p.then(function () { return tap(q('[data-t="' + k + '"]'), id); }).then(function () { setLook(k); return wait(650, id); }); });
      return p;
    },
    publish: function (id) {
      if (!screen.classList.contains("s-look")) END.look();
      return tap(q('[data-t="go"]'), id).then(function () { screen.classList.add("is-sheet"); return wait(500, id); })
        .then(function () { return type("em", "priya@example.com", id, 55); })
        .then(function () { return tap(q('[data-t="acct"]'), id); });
    },
    live: function (id) {
      show("live");
      return wait(1400, id).then(function () { return tap(q('.lkd-page [data-k="yt"]'), id); })
        .then(function () { screen.classList.add("is-toast"); return wait(1800, id); })
        .then(function () { screen.classList.remove("is-toast"); return wait(1200, id); });
    }
  };

  function loop(from) {
    var id = ++run; playing = true; root.classList.add("is-playing"); playBtn.setAttribute("aria-label", "Pause");
    var i = from;
    function step() {
      if (id !== run) return;
      mark(i);
      PLAY[STEPS[i]](id).then(function () { i = (i + 1) % STEPS.length; step(); }, function () {});
    }
    step();
  }
  function stop() { run++; playing = false; root.classList.remove("is-playing"); playBtn.setAttribute("aria-label", "Play"); cursor.classList.remove("is-on"); }

  stepsEl.forEach(function (b, i) {
    b.addEventListener("click", function () {
      if (reduce) { stop(); mark(i); END[STEPS[i]](); return; }
      stop(); if (i) END[STEPS[i - 1]](); loop(i);
    });
  });
  playBtn.addEventListener("click", function () { if (playing) { stop(); } else { loop(cur < 0 ? 0 : cur); } });

  if (reduce) { mark(6); END.live(); return; }
  END.claim(); mark(0);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        visible = e.isIntersecting;
        if (visible && !playing && !root.dataset.user) loop(cur < 0 ? 0 : cur);
        if (!visible && playing) stop();
      });
    }, { threshold: 0.35 }).observe(root);
  } else loop(0);
  root.addEventListener("click", function () { root.dataset.user = "1"; }, true);
})();
