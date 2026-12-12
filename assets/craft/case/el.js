/* Contextual Chat layout behaviour: reveal on scroll, bars and numbers count in, quote carousel.
   Everything is visible without scripting; motion is skipped when reduced motion is on. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = "IntersectionObserver" in window;

  /* Hero: the chat panel image replaces the old title-card motion (the unlocked page's markup is encrypted,
     so the swap happens here). Same picture as the public preview, edge to edge, no player. */
  [].forEach.call(document.querySelectorAll('.el-hero video[poster*="cc-motion-poster"]'), function (v) {
    var box = v.closest(".el-card-m") || v.parentNode;
    var base = (v.getAttribute("poster") || "").replace(/cc-motion-poster\.webp.*$/, "");
    box.classList.remove("cm-media");
    box.style.padding = "0";
    box.innerHTML = '<picture><source srcset="' + base + 'cc-hero-chat.webp" type="image/webp">' +
      '<img src="' + base + 'cc-hero-chat.jpg" alt="Systematic Agent answering &quot;Analyze Adobe\u2019s business, growth, and investment potential&quot; with a short summary and its sources" ' +
      'width="1442" height="696" fetchpriority="high" decoding="async" style="background-color:#fff;border-radius:16px;border:1px solid rgba(0,0,0,.07);box-sizing:border-box;box-shadow:none"></picture>';
  });

  function fmt(el, v) {
    var k = el.getAttribute("data-fmt") || "";
    if (k === "ms") { var m = Math.floor(v / 60), s = Math.round(v % 60); if (s === 60) { m++; s = 0; } return m + "m " + s + "s"; }
    var d = +(el.getAttribute("data-dec") || 0);
    return (el.getAttribute("data-pre") || "") + v.toFixed(d) + (el.getAttribute("data-suf") || "");
  }
  function count(el) {
    var to = parseFloat(el.getAttribute("data-to")), from = parseFloat(el.getAttribute("data-from") || 0);
    var final = el.textContent, t0 = null, dur = 1100;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = p < 1 ? fmt(el, from + (to - from) * e) : final;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (io && !reduce) {
    var rv = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); rv.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    var groups = document.querySelectorAll(".el-grid, .el-feat, .el-outline, .el-steps, .el-stats");
    [].forEach.call(groups, function (g) {
      [].forEach.call(g.children, function (c, i) {
        if (c.classList.contains("el-feat-h")) return;
        if (c.getBoundingClientRect().top < innerHeight * 0.92) return;
        c.style.setProperty("--d", Math.min(i, 5) * 0.06 + "s");
        c.classList.add("el-rv"); rv.observe(c);
      });
    });

    var an = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-on"); an.unobserve(e.target);
        [].forEach.call(e.target.querySelectorAll("[data-to]"), count);
      });
    }, { threshold: 0.3 });
    [].forEach.call(document.querySelectorAll(".el-chart, .el-big"), function (c) { c.classList.add("el-anim"); an.observe(c); });
  }

  /* Quote carousel */
  [].forEach.call(document.querySelectorAll(".el-quote"), function (q) {
    var items = [].slice.call(q.querySelectorAll(".el-quote-list > li"));
    if (items.length < 2) return;
    var pips = q.querySelector(".el-pips"), i = 0, timer = null;
    items.forEach(function (_, n) {
      var b = document.createElement("button");
      b.type = "button"; b.setAttribute("aria-label", "Quote " + (n + 1));
      b.addEventListener("click", function () { go(n); stop(); });
      pips.appendChild(b);
    });
    function go(n) {
      i = (n + items.length) % items.length;
      items.forEach(function (it, k) { it.setAttribute("aria-hidden", k === i ? "false" : "true"); var hl = it.querySelector(".el-q-hl"); if (hl) hl.classList.toggle("is-on", k === i); });
      [].forEach.call(pips.children, function (b, k) { b.setAttribute("aria-current", k === i ? "true" : "false"); });
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    q.querySelector(".el-prev").addEventListener("click", function () { go(i - 1); stop(); });
    q.querySelector(".el-next").addEventListener("click", function () { go(i + 1); stop(); });
    go(0);
    if (!reduce) timer = setInterval(function () { go(i + 1); }, 7000);
    q.addEventListener("pointerenter", stop);

    /* Who said it: a moving orb per person (orb.js), each its own colour. <span class="el-q-orb" data-q-orb="dealDoc"> */
    var O = window.CraftOrb;
    if (O) [].forEach.call(q.querySelectorAll("[data-q-orb]"), function (el) {
      var k = el.getAttribute("data-q-orb"); if (O.has(k)) { el.style.backgroundImage = O.fallback(k); O.mount(el, k); }
    });

    /* "View all": every quote at once in a pop-up, so nobody has to click through them */
    var all = q.querySelector(".el-q-all");
    if (!all) return;
    all.addEventListener("click", function () {
      stop();
      var prev = document.activeElement;
      var wrap = document.createElement("div");
      wrap.className = "el-qm";
      wrap.innerHTML = '<div class="el-qm-scrim"></div><section class="el-qm-panel" role="dialog" aria-modal="true" aria-labelledby="el-qm-t">' +
        '<button class="el-qm-x" type="button" aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<p class="el-eyebrow" id="el-qm-t">What I heard</p><ul class="el-qm-list"></ul></section>';
      var list = wrap.querySelector(".el-qm-list");
      items.forEach(function (it) {
        var li = document.createElement("li");
        var bq = it.querySelector("blockquote"), ct = it.querySelector("cite");
        li.innerHTML = '<div class="el-qm-who"></div><blockquote class="el-q-hl is-on">' + bq.innerHTML + "</blockquote>";
        var who = li.querySelector(".el-qm-who"), orb = ct.querySelector("[data-q-orb]");
        if (orb) { var o2 = document.createElement("span"); o2.className = "el-q-orb"; o2.setAttribute("data-q-orb", orb.getAttribute("data-q-orb")); who.appendChild(o2); }
        var nm = document.createElement("span"); nm.textContent = ct.textContent.trim(); who.appendChild(nm);
        list.appendChild(li);
      });
      document.body.appendChild(wrap);
      document.documentElement.classList.add("el-qm-open");
      if (O) [].forEach.call(wrap.querySelectorAll("[data-q-orb]"), function (el) { var k = el.getAttribute("data-q-orb"); if (O.has(k)) { el.style.backgroundImage = O.fallback(k); O.mount(el, k); } });
      requestAnimationFrame(function () { wrap.classList.add("is-in"); });
      var x = wrap.querySelector(".el-qm-x"); x.focus();
      function close() {
        wrap.classList.remove("is-in"); document.documentElement.classList.remove("el-qm-open");
        document.removeEventListener("keydown", onKey, true);
        setTimeout(function () { wrap.remove(); if (prev && prev.focus) prev.focus(); }, reduce ? 0 : 320);
      }
      function onKey(e) {
        if (e.key === "Escape") { e.preventDefault(); close(); }
        if (e.key === "Tab") { e.preventDefault(); x.focus(); }
      }
      x.addEventListener("click", close);
      wrap.querySelector(".el-qm-scrim").addEventListener("click", close);
      document.addEventListener("keydown", onKey, true);
    });
  });
})();

/* Version viewer: auto-cycles every N ms, hover or focus a row to show it and pause, leave to resume from there */
(function () {
  [].forEach.call(document.querySelectorAll(".el-ver"), function (box) {
    var imgs = [].slice.call(box.querySelectorAll(".el-ver-img"));
    var rows = [].slice.call(box.querySelectorAll(".el-ver-list > li"));
    var cap = box.querySelector(".el-ver-cap span");
    var ms = +box.getAttribute("data-interval") || 5000;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var i = 0, timer = null, held = false, visible = true;
    box.classList.add("is-js");
    box.style.setProperty("--t", ms + "ms");
    // load all four up front so swaps never wait on the network
    imgs.forEach(function (p) { [].forEach.call(p.querySelectorAll("img"), function (im) { im.loading = "eager"; }); });

    function show(n) {
      i = (n + rows.length) % rows.length;
      imgs.forEach(function (p, k) { p.setAttribute("aria-hidden", k === i ? "false" : "true"); });
      rows.forEach(function (r, k) {
        r.classList.toggle("is-on", k === i);
        var bar = r.querySelector(".el-ver-bar");
        if (bar && k === i) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
      });
      if (cap) cap.textContent = rows[i].querySelector(".el-k").firstChild.textContent.trim();
    }
    function stop() { if (timer) clearInterval(timer); timer = null; box.classList.remove("is-run"); }
    function start() {
      stop();
      if (reduce || held || !visible) return;
      box.classList.add("is-run");
      show(i); // restart the progress line on the current row
      timer = setInterval(function () { show(i + 1); }, ms);
    }
    rows.forEach(function (r, k) {
      r.addEventListener("mouseenter", function () { held = true; stop(); show(k); });
      r.addEventListener("focus", function () { held = true; stop(); show(k); });
      r.addEventListener("click", function () { held = false; show(k); start(); });
      r.addEventListener("blur", function () { held = false; start(); });
    });
    box.querySelector(".el-ver-list").addEventListener("mouseleave", function () { held = false; start(); });
    show(0);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0 }).observe(box);
    } else start();
  });
})();

/* Click any design image to see it at full size (Esc, click or the close button to leave) */
(function () {
  var sel = ".el-card-m img, .el-ver-stage img, .el-hero-cover img";
  var box = null, prev = null;
  function close() {
    if (!box) return;
    box.classList.remove("is-open");
    var b = box; box = null;
    setTimeout(function () { b.remove(); }, 250);
    document.documentElement.style.overflow = "";
    if (prev) prev.focus();
  }
  document.addEventListener("click", function (e) {
    var img = e.target.closest && e.target.closest(sel);
    if (!img || img.closest(".cm-media")) return;
    prev = img.closest("[tabindex]") || null;
    box = document.createElement("div");
    box.className = "el-zoom"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", img.alt || "Image");
    var big = document.createElement("img");
    big.src = img.currentSrc || img.src; big.alt = img.alt || "";
    var x = document.createElement("button");
    x.type = "button"; x.className = "el-zoom-x"; x.setAttribute("aria-label", "Close");
    x.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    box.appendChild(big); box.appendChild(x);
    box.addEventListener("click", close);
    document.body.appendChild(box);
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(function () { box.classList.add("is-open"); x.focus(); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
})();

/* "What I heard" cards: grainy multi-colour orbs (orb.js) and the key line inks in when the cards come into view */
(function () {
  var cards = document.querySelectorAll(".el-heard");
  if (!cards.length) return;
  var O = window.CraftOrb;
  var PAL = [
    ["#3f52b8", "#c8492e", "#f2c25a", "#93a3ea"],   /* blue, brick, warm yellow */
    ["#b8412a", "#6a9be6", "#f1b39a", "#8db3f0"],   /* brick, cornflower */
    ["#14151d", "#2b86b4", "#e6a28c", "#82c2de"],   /* ink, teal, peach */
    ["#2f7d5b", "#e2b04a", "#9fd3b4", "#3f52b8"],   /* green, gold */
    ["#6b3fb8", "#e07a5f", "#c9b6f2", "#f2c25a"]    /* violet, coral */
  ];
  [].forEach.call(cards, function (sec) {
    if (O) [].forEach.call(sec.querySelectorAll("[data-h-orb]"), function (el) {
      var n = +el.getAttribute("data-h-orb") || 0, keys = ["dealDoc", "swatch", "bowl", "wave", "chatSpark"];
      el.style.background = "radial-gradient(circle at 35% 30%," + PAL[n][2] + "," + PAL[n][1] + " 45%," + PAL[n][0] + ")";
      O.mount(el, keys[n], { colors: PAL[n] });
      el.style.background = "";
    });
    var hl = sec.querySelectorAll(".el-q-hl");
    if (!("IntersectionObserver" in window)) { [].forEach.call(hl, function (h) { h.classList.add("is-on"); }); return; }
    new IntersectionObserver(function (es, io) {
      if (es[0].isIntersecting) { [].forEach.call(hl, function (h) { h.classList.add("is-on"); }); io.disconnect(); }
    }, { threshold: 0.4 }).observe(sec);
  });
})();
