/* store.js — game registry, objective tracking & progress persistence.
 * Exposes global `Store`. */
(function () {
  "use strict";

  var KEY = "mindspark.progress.v1";
  var games = [];          // registered game definitions
  var state = load();      // { completed: { gameId: true }, best: { gameId: number } }
  var listeners = [];

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { completed: {}, best: {} };
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* Games register themselves on load. A definition:
   * { id, title, icon, type, blurb, objectiveText, mount(el, api) } */
  function register(def) {
    games.push(def);
  }

  function all() { return games.slice(); }
  function get(id) {
    for (var i = 0; i < games.length; i++) if (games[i].id === id) return games[i];
    return null;
  }

  function isComplete(id) { return !!state.completed[id]; }
  function best(id) { return state.best[id] || 0; }

  function setBest(id, value) {
    if (value > (state.best[id] || 0)) { state.best[id] = value; save(); }
  }

  function completedCount() {
    var c = 0;
    games.forEach(function (g) { if (state.completed[g.id]) c++; });
    return c;
  }
  function total() { return games.length; }
  function allComplete() { return total() > 0 && completedCount() === total(); }

  /* Called by a game when its objective is reached. Returns true the FIRST
   * time (so the caller can decide whether to show a fresh celebration). */
  function completeObjective(id) {
    var firstTime = !state.completed[id];
    state.completed[id] = true;
    save();
    emit();
    return firstTime;
  }

  function reset() {
    state = { completed: {}, best: {} };
    save();
    emit();
  }

  function onChange(fn) { listeners.push(fn); }
  function emit() { listeners.forEach(function (fn) { try { fn(); } catch (e) {} }); }

  window.Store = {
    register: register,
    all: all,
    get: get,
    isComplete: isComplete,
    best: best,
    setBest: setBest,
    completedCount: completedCount,
    total: total,
    allComplete: allComplete,
    completeObjective: completeObjective,
    reset: reset,
    onChange: onChange
  };
})();
