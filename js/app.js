/* app.js — hub, routing, objective tracking & celebration wiring. */
(function () {
  "use strict";

  var hub, gameView, mountEl, titleEl, objPill, gridEl, countEl, finaleBanner;
  var activeCleanup = null;

  function $(sel) { return document.querySelector(sel); }

  function init() {
    hub = $("#hub");
    gameView = $("#game-view");
    mountEl = $("#game-mount");
    titleEl = $("#game-title");
    objPill = $("#game-objective");
    gridEl = $("#game-grid");
    countEl = $("#objectives-count");
    finaleBanner = $("#finale-banner");

    $("#back-btn").addEventListener("click", showHub);
    $("#reset-btn").addEventListener("click", function () {
      if (confirm("Reset all progress and objectives?")) {
        Store.reset();
        renderHub();
        FX.announce("Progress reset — fresh start! 🌱");
      }
    });

    Store.onChange(renderHub);
    renderHub();
    showHub();
  }

  /* Build the api object handed to each game's mount(). */
  function makeApi(def) {
    return {
      def: def,
      announce: function (t, o) { FX.announce(t, o); },
      play: function (n, a) { FX.play(n, a); },
      best: function () { return Store.best(def.id); },
      setBest: function (v) { Store.setBest(def.id, v); },
      isComplete: function () { return Store.isComplete(def.id); },

      // Pause the game and present "what next?" choices (over the fireworks).
      panel: function (cfg) { showPanel(cfg); },
      closePanel: function () { closePanel(); },
      exit: function () { showHub(); },

      // Intermediate achievement: light celebration.
      milestone: function (text) {
        FX.play("levelup");
        if (text) FX.announce(text);
        Fireworks.burst();
      },

      // Objective reached: full celebration; grand finale if all are done.
      reachObjective: function (text) {
        var first = Store.completeObjective(def.id);
        FX.play("fanfare");
        FX.announce(text || "Objective complete! 🎉", { big: true });
        if (objPill) { objPill.classList.add("met"); objPill.textContent = "✓ Objective met!"; }
        if (Store.allComplete()) {
          // The final fireworks for the final objective.
          setTimeout(function () {
            Fireworks.finale(9);
            FX.announce("🏆 MEMORY MASTER — every objective complete! 🏆", { big: true });
          }, first ? 900 : 0);
        } else {
          Fireworks.show(4);
        }
        renderHub();
        return first;
      }
    };
  }

  function renderHub() {
    var games = Store.all();
    countEl.textContent = Store.completedCount() + " / " + Store.total();
    gridEl.innerHTML = "";
    games.forEach(function (g) {
      var done = Store.isComplete(g.id);
      var card = document.createElement("div");
      card.className = "game-card" + (done ? " done" : "");
      card.innerHTML =
        '<div class="icon">' + g.icon + "</div>" +
        '<div class="type">' + g.type + "</div>" +
        "<h3>" + g.title + "</h3>" +
        "<p>" + g.blurb + "</p>" +
        '<div class="obj">' + (done ? '<span class="check">✓</span>' : "🎯") +
          " <span>" + g.objectiveText + "</span></div>";
      card.addEventListener("click", function () { openGame(g.id); });
      gridEl.appendChild(card);
    });

    if (Store.allComplete()) finaleBanner.classList.remove("hidden");
    else finaleBanner.classList.add("hidden");
  }

  function openGame(id) {
    var def = Store.get(id);
    if (!def) return;
    runCleanup();
    titleEl.textContent = def.icon + "  " + def.title;
    var met = Store.isComplete(id);
    objPill.className = "objective-pill" + (met ? " met" : "");
    objPill.textContent = (met ? "✓ " : "🎯 ") + def.objectiveText;
    mountEl.innerHTML = "";
    var cleanup = def.mount(mountEl, makeApi(def));
    activeCleanup = typeof cleanup === "function" ? cleanup : null;
    hub.classList.remove("active");
    gameView.classList.add("active");
    window.scrollTo(0, 0);
  }

  function runCleanup() {
    closePanel();
    if (activeCleanup) { try { activeCleanup(); } catch (e) {} activeCleanup = null; }
  }

  /* ---------- Pause / choice panel ---------- *
   * A modal shown when a level is cleared. The game stops scheduling work
   * while it's open, so play is paused while the fireworks celebrate. */
  var panelEl = null;

  function showPanel(cfg) {
    closePanel();
    cfg = cfg || {};
    panelEl = document.createElement("div");
    panelEl.className = "modal-overlay";

    var card = document.createElement("div");
    card.className = "modal-card";

    if (cfg.heading) {
      var h = document.createElement("h3");
      h.textContent = cfg.heading;
      card.appendChild(h);
    }
    if (cfg.message) {
      var p = document.createElement("p");
      p.innerHTML = cfg.message;
      card.appendChild(p);
    }

    var row = document.createElement("div");
    row.className = "modal-actions";
    var primaryBtn = null;
    (cfg.buttons || []).forEach(function (b) {
      var btn = document.createElement("button");
      btn.className = "btn" + (b.primary ? "" : " ghost");
      btn.textContent = b.label;
      btn.addEventListener("click", function () {
        // Default behaviour: close the panel, then run the handler.
        closePanel();
        if (b.onClick) b.onClick();
      });
      row.appendChild(btn);
      if (b.primary && !primaryBtn) primaryBtn = btn;
    });
    card.appendChild(row);
    panelEl.appendChild(card);
    document.body.appendChild(panelEl);
    // Focus the primary button so Enter advances quickly.
    if (primaryBtn) primaryBtn.focus();
  }

  function closePanel() {
    if (panelEl && panelEl.parentNode) panelEl.parentNode.removeChild(panelEl);
    panelEl = null;
  }

  function showHub() {
    runCleanup();
    mountEl.innerHTML = "";
    gameView.classList.remove("active");
    hub.classList.add("active");
    renderHub();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
