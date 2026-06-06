/* Simon Sequence — repeat the growing color/sound pattern. Working memory. */
(function () {
  "use strict";

  var KEYS = ["g", "r", "y", "b"];
  var START = 3;
  var TARGET = 8; // reproduce a sequence of this length to complete the objective

  function mount(root, api) {
    var level = START;           // current sequence length ("level")
    var seq = [], input = [], playing = false, accepting = false, timer = null;
    var best = api.best();

    root.innerHTML =
      '<div class="stat-row">' +
        '<div class="stat"><div class="label">Level</div><div class="value" id="s-level">' + START + '</div></div>' +
        '<div class="stat"><div class="label">Steps so far</div><div class="value" id="s-step">0</div></div>' +
        '<div class="stat"><div class="label">Best</div><div class="value" id="s-best">' + best + '</div></div>' +
      '</div>' +
      '<div class="obj-progress"><div class="bar"><div class="fill" id="s-fill"></div></div>' +
        '<div class="caption">Repeat a sequence of ' + TARGET + ' to complete the objective</div></div>' +
      '<div class="msg" id="s-msg">Watch the pattern, then repeat it.</div>' +
      '<div class="simon" id="s-pads">' +
        '<div class="pad g" data-k="g"></div>' +
        '<div class="pad r" data-k="r"></div>' +
        '<div class="pad y" data-k="y"></div>' +
        '<div class="pad b" data-k="b"></div>' +
      '</div>' +
      '<div class="controls">' +
        '<button class="btn" id="s-start">Start level ' + START + '</button>' +
      '</div>';

    var msg = root.querySelector("#s-msg");
    var startBtn = root.querySelector("#s-start");
    function setStat(id, v) { root.querySelector(id).textContent = v; }
    function updateFill() {
      root.querySelector("#s-fill").style.width = Math.min((level / TARGET) * 100, 100) + "%";
    }

    var pads = {};
    KEYS.forEach(function (k) {
      var p = root.querySelector('.pad[data-k="' + k + '"]');
      pads[k] = p;
      p.addEventListener("click", function () { press(k); });
    });

    function light(k, dur) {
      pads[k].classList.add("lit");
      api.play("pad", k);
      setTimeout(function () { pads[k].classList.remove("lit"); }, dur || 380);
    }

    function startRound(len) {
      level = len;
      seq = []; input = [];
      for (var i = 0; i < len; i++) seq.push(KEYS[(Math.random() * KEYS.length) | 0]);
      setStat("#s-level", level);
      setStat("#s-step", "0/" + level);
      startBtn.textContent = "Restart level " + level;
      updateFill();
      playback();
    }

    function playback() {
      playing = true; accepting = false;
      msg.textContent = "Watch...";
      var i = 0;
      var speed = Math.max(280, 620 - level * 30);
      timer = setInterval(function () {
        if (i >= seq.length) {
          clearInterval(timer); timer = null;
          playing = false; accepting = true;
          msg.textContent = "Your turn!";
          return;
        }
        light(seq[i], speed * 0.6);
        i++;
      }, speed);
    }

    function press(k) {
      if (!accepting || playing) return;
      light(k, 220);
      input.push(k);
      var idx = input.length - 1;
      setStat("#s-step", input.length + "/" + level);
      if (input[idx] !== seq[idx]) { fail(); return; }
      if (input.length === seq.length) {
        accepting = false;
        api.setBest(level);
        if (level > best) { best = level; setStat("#s-best", best); }
        win();
      }
    }

    function win() {
      var captured = level;
      if (captured >= TARGET) {
        msg.textContent = "Perfect recall of " + captured + "!";
        api.reachObjective("Simon conquered — flawless " + TARGET + "-step memory! 🎼");
        api.panel({
          heading: "Objective complete! 🏆",
          message: "You repeated a <b>" + captured + "-step</b> sequence. Replay this level or head back.",
          buttons: [
            { label: "↻ Replay level " + captured, onClick: function () { startRound(captured); } },
            { label: "↩ Back to games", primary: true, onClick: function () { api.exit(); } }
          ]
        });
      } else {
        api.milestone("Level " + captured + " cleared! 🎵");
        api.panel({
          heading: "Level " + captured + " cleared! 🎵",
          message: "Nicely done. Replay to drill this length, or take on one more step.",
          buttons: [
            { label: "↻ Replay level " + captured, onClick: function () { startRound(captured); } },
            { label: "Next level (" + (captured + 1) + ") →", primary: true, onClick: function () { startRound(captured + 1); } },
            { label: "↩ Back to games", onClick: function () { api.exit(); } }
          ]
        });
      }
    }

    function fail() {
      api.play("bad");
      accepting = false; playing = false;
      var captured = level;
      msg.textContent = "Oops! That wasn't the pattern.";
      api.panel({
        heading: "Not quite 😅",
        message: "The level " + captured + " pattern slipped. Want to try this level again?",
        buttons: [
          { label: "↩ Back to games", onClick: function () { api.exit(); } },
          { label: "↻ Try level " + captured + " again", primary: true, onClick: function () { startRound(captured); } }
        ]
      });
    }

    startBtn.addEventListener("click", function () { startRound(level); });
    updateFill();

    return function cleanup() { if (timer) clearInterval(timer); };
  }

  Store.register({
    id: "simon",
    title: "Simon Sequence",
    icon: "🎼",
    type: "Auditory · Working memory",
    blurb: "Watch and listen to a pattern of glowing pads, then repeat it. Each level adds one more step.",
    objectiveText: "Repeat a sequence of " + TARGET,
    mount: mount
  });
})();
