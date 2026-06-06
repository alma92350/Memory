/* fireworks.js — canvas particle fireworks + confetti.
 * Exposes global `Fireworks` with .burst(), .show() and .finale(). */
(function () {
  "use strict";

  var canvas, gctx, w, h, dpr;
  var particles = [];
  var rockets = [];
  var running = false;
  var rafId = null;
  var finaleUntil = 0;

  function init() {
    canvas = document.getElementById("fx-canvas");
    if (!canvas) return;
    gctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }

  function resize() {
    if (!canvas) return;
    dpr = window.devicePixelRatio || 1;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  var PALETTES = [
    ["#ff5db1", "#ffcf5c", "#6c8cff"],
    ["#46e3a0", "#6c8cff", "#ffffff"],
    ["#ff6b6b", "#ffcf5c", "#ff5db1"],
    ["#8a6bff", "#46e3a0", "#ffcf5c"]
  ];

  function explode(x, y, color, count, power) {
    var palette = color || PALETTES[(Math.random() * PALETTES.length) | 0];
    count = count || 60;
    for (var i = 0; i < count; i++) {
      var ang = rand(0, Math.PI * 2);
      var spd = rand(1, power || 6) * rand(0.4, 1);
      particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        decay: rand(0.008, 0.022),
        color: palette[(Math.random() * palette.length) | 0],
        size: rand(1.5, 3.5)
      });
    }
  }

  /* Launch a rocket from the bottom that explodes near (tx, ty). */
  function launch(tx, ty, color) {
    tx = tx == null ? rand(w * 0.15, w * 0.85) : tx;
    ty = ty == null ? rand(h * 0.18, h * 0.5) : ty;
    rockets.push({
      x: tx + rand(-40, 40),
      y: h + 10,
      tx: tx, ty: ty,
      vy: rand(-13, -9),
      color: color,
      trail: []
    });
  }

  function step() {
    if (!gctx) return;
    // Trailing fade for a glowy look.
    gctx.globalCompositeOperation = "source-over";
    gctx.fillStyle = "rgba(13,16,36,0.18)";
    gctx.fillRect(0, 0, w, h);
    gctx.globalCompositeOperation = "lighter";

    // Rockets
    for (var r = rockets.length - 1; r >= 0; r--) {
      var rk = rockets[r];
      rk.x += (rk.tx - rk.x) * 0.04;
      rk.y += rk.vy;
      rk.vy += 0.18; // gravity slows ascent
      gctx.beginPath();
      gctx.fillStyle = "#fff7d6";
      gctx.arc(rk.x, rk.y, 2.4, 0, Math.PI * 2);
      gctx.fill();
      if (rk.y <= rk.ty || rk.vy >= 0) {
        explode(rk.x, rk.y, rk.color, 70, 7);
        rockets.splice(r, 1);
      }
    }

    // Particles
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.vy += 0.05; // gravity
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      gctx.globalAlpha = Math.max(p.life, 0);
      gctx.beginPath();
      gctx.fillStyle = p.color;
      gctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      gctx.fill();
    }
    gctx.globalAlpha = 1;

    // During finale, keep auto-launching.
    if (Date.now() < finaleUntil && Math.random() < 0.16) {
      launch();
    }

    if (particles.length || rockets.length || Date.now() < finaleUntil) {
      rafId = requestAnimationFrame(step);
    } else {
      stop();
    }
  }

  function start() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(step);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    if (gctx) gctx.clearRect(0, 0, w, h);
  }

  /* ---------- Public API ---------- */

  // A single celebratory burst at the center-top.
  function burst() {
    if (!canvas) init();
    var n = 3;
    for (var i = 0; i < n; i++) {
      (function (d) { setTimeout(launch, d * 220); })(i);
    }
    start();
  }

  // A medium show — used for hitting an objective.
  function show(seconds) {
    if (!canvas) init();
    seconds = seconds || 3;
    finaleUntil = Math.max(finaleUntil, Date.now() + seconds * 1000);
    for (var i = 0; i < 4; i++) {
      (function (d) { setTimeout(launch, d * 250); })(i);
    }
    start();
  }

  // The grand finale — sustained, dense fireworks.
  function finale(seconds) {
    if (!canvas) init();
    seconds = seconds || 8;
    finaleUntil = Date.now() + seconds * 1000;
    for (var i = 0; i < 10; i++) {
      (function (d) { setTimeout(function () { launch(); launch(); }, d * 180); })(i);
    }
    start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.Fireworks = { burst: burst, show: show, finale: finale };
})();
