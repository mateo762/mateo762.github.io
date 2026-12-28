"use strict";

/* Mateo Echeverry Hoyos: personal site interactions.
   Plain JavaScript, no dependencies. Respects prefers-reduced-motion. */

(function () {
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---------- Hero reveal stagger ---------- */
  var heroReveals = document.querySelectorAll(".hero .reveal");
  heroReveals.forEach(function (el, i) {
    el.style.setProperty("--reveal-order", String(i));
  });

  /* ---------- Scroll reveals + language bars ---------- */
  var revealEls = document.querySelectorAll(".reveal, .languages");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Active nav link ---------- */
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]')) : [];
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "is-current",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  /* ---------- Typed role line ---------- */
  var typedEl = document.getElementById("typed");
  var roles = [
    "Cloud Solution Architect",
    "generative AI builder",
    "secure systems designer",
    "Azure architect for sensitive data"
  ];
  if (typedEl && !reducedMotion) {
    var roleIndex = 0;
    var charIndex = roles[0].length;
    var deleting = false;
    var tick = function () {
      var current = roles[roleIndex];
      if (deleting) {
        charIndex -= 1;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(tick, 350);
          return;
        }
        setTimeout(tick, 34);
      } else {
        charIndex += 1;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, 2400);
          return;
        }
        setTimeout(tick, 62);
      }
    };
    setTimeout(tick, 2600);
  }

  /* ---------- Skill filter ---------- */
  var filterButtons = document.querySelectorAll(".skill-filter");
  var chips = document.querySelectorAll("#skill-chips li");
  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter");
      filterButtons.forEach(function (btn) {
        var active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      chips.forEach(function (chip) {
        var match = filter === "all" || chip.getAttribute("data-cat") === filter;
        chip.classList.toggle("is-dim", filter !== "all" && !match);
        chip.classList.toggle("is-match", filter !== "all" && match);
      });
    });
  });

  /* ---------- Cursor glow (fine pointers only) ---------- */
  var glow = document.querySelector(".cursor-glow");
  if (glow && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.body.classList.add("has-pointer");
    var glowX = -600, glowY = -600, targetX = -600, targetY = -600;
    document.addEventListener("pointermove", function (event) {
      targetX = event.clientX;
      targetY = event.clientY;
    }, { passive: true });
    (function animateGlow() {
      glowX += (targetX - glowX) * 0.08;
      glowY += (targetY - glowY) * 0.08;
      glow.style.left = glowX + "px";
      glow.style.top = glowY + "px";
      requestAnimationFrame(animateGlow);
    })();
  }

  /* ---------- Hero constellation canvas ---------- */
  var canvas = document.getElementById("hero-canvas");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var hero = canvas.parentElement;
  var nodes = [];
  var mouse = { x: -9999, y: -9999 };
  var width = 0, height = 0, dpr = 1;
  var rafId = null;
  var running = true;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = hero.clientWidth;
    height = hero.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function seed() {
    var count = Math.max(28, Math.min(90, Math.round((width * height) / 22000)));
    nodes = [];
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 1.7 + 0.8,
        warm: Math.random() < 0.72
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    var linkDist = 138;
    var mouseDist = 190;

    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var distSq = dx * dx + dy * dy;
        if (distSq < linkDist * linkDist) {
          var alpha = (1 - Math.sqrt(distSq) / linkDist) * 0.34;
          ctx.strokeStyle = "rgba(232, 160, 76, " + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      var mdx = a.x - mouse.x;
      var mdy = a.y - mouse.y;
      var mDist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mDist < mouseDist) {
        var mAlpha = (1 - mDist / mouseDist) * 0.75;
        ctx.strokeStyle = "rgba(242, 192, 120, " + mAlpha.toFixed(3) + ")";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }

    for (var k = 0; k < nodes.length; k++) {
      var n = nodes[k];
      ctx.fillStyle = n.warm ? "rgba(232, 160, 76, 0.9)" : "rgba(245, 239, 230, 0.8)";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function step() {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < -20) n.x = width + 20;
      if (n.x > width + 20) n.x = -20;
      if (n.y < -20) n.y = height + 20;
      if (n.y > height + 20) n.y = -20;
    }
    draw();
    if (running) rafId = requestAnimationFrame(step);
  }

  resize();

  if (reducedMotion) {
    draw(); /* one static frame, no animation */
  } else {
    rafId = requestAnimationFrame(step);

    hero.addEventListener("pointermove", function (event) {
      var rect = hero.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    }, { passive: true });
    hero.addEventListener("pointerleave", function () {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    /* Pause when the hero is off screen or the tab is hidden. */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var visible = entries[0].isIntersecting;
        if (visible && !running) {
          running = true;
          rafId = requestAnimationFrame(step);
        } else if (!visible && running) {
          running = false;
          if (rafId) cancelAnimationFrame(rafId);
        }
      }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && running) {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      } else if (!document.hidden && !running) {
        running = true;
        rafId = requestAnimationFrame(step);
      }
    });
  }

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resize();
      if (reducedMotion) draw();
    }, 180);
  });
})();
