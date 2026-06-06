/* effects.js — announcements + simple WebAudio sound effects.
 * Exposes the global `FX` namespace used across the app. */
(function () {
  "use strict";

  var announceEl = null;
  function el() {
    if (!announceEl) announceEl = document.getElementById("announce");
    return announceEl;
  }

  /* Floating banner announcement. */
  function announce(text, opts) {
    opts = opts || {};
    var container = el();
    if (!container) return;
    var toast = document.createElement("div");
    toast.className = "toast" + (opts.big ? " big" : "");
    toast.textContent = text;
    container.appendChild(toast);
    // Auto-remove after the CSS animation completes.
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, opts.big ? 3200 : 2700);
  }

  /* ---------- Audio ---------- */
  var actx = null;
  function ctx() {
    if (actx) return actx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    } catch (e) { actx = null; }
    return actx;
  }

  function tone(freq, dur, type, vol) {
    var c = ctx();
    if (!c) return;
    if (c.state === "suspended") { try { c.resume(); } catch (e) {} }
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    var now = c.currentTime;
    var v = vol == null ? 0.18 : vol;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(v, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (dur || 0.2));
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + (dur || 0.2) + 0.02);
  }

  var sounds = {
    good: function () { tone(660, 0.12, "triangle"); setTimeout(function () { tone(880, 0.16, "triangle"); }, 90); },
    bad: function () { tone(160, 0.28, "sawtooth", 0.14); },
    click: function () { tone(420, 0.06, "square", 0.1); },
    tick: function () { tone(520, 0.05, "sine", 0.08); },
    levelup: function () {
      [523, 659, 784, 1047].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.18, "triangle"); }, i * 110);
      });
    },
    fanfare: function () {
      var seq = [523, 659, 784, 1047, 784, 1047, 1319];
      seq.forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.22, "triangle", 0.2); }, i * 130);
      });
    },
    // Simon pad pitches by color key.
    pad: function (key) {
      var map = { g: 392, r: 261, y: 329, b: 523 };
      tone(map[key] || 440, 0.32, "sine", 0.22);
    }
  };

  function play(name, arg) {
    if (sounds[name]) try { sounds[name](arg); } catch (e) {}
  }

  // Resume audio on first user gesture (browser autoplay policy).
  function unlock() {
    var c = ctx();
    if (c && c.state === "suspended") { try { c.resume(); } catch (e) {} }
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  }
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);

  window.FX = { announce: announce, play: play, tone: tone };
})();
