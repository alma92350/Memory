/* Simon Sequence — repeat the growing color/sound pattern. Working memory. */
(function () {
  "use strict";

  var KEYS = ["g", "r", "y", "b"];
  var TARGET = 8; // reach a sequence of this length to complete the objective

  function mount(root, api) {
    var seq = [], input = [], playing = false, accepting = false, best = api.best();

    root.innerHTML =
      '<div class="stat-row">' +
        '<div class="stat"><div class="label">Round</div><div class="value" id="s-round">0</div></div>' +
        '<div class="stat"><div class="label">Length</div><div class="value" id="s-len">0</div></div>' +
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
      '<div class="controls"><button class="btn" id="s-start">Start</button></div>';

    var msg = root.querySelector("#s-msg");
    function setStat(id, v) { root.querySelector(id).textContent = v; }
    function updateFill() {
      root.querySelector("#s-fill").style.width = Math.min((seq.length / TARGET) * 100, 100) + "%";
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

    function nextRound() {
      input = [];
      seq.push(KEYS[(Math.random() * KEYS.length) | 0]);
      setStat("#s-round", seq.length);
      setStat("#s-len", seq.length);
      updateFill();
      playback();
    }

    function playback() {
      playing = true; accepting = false;
      msg.textContent = "Watch...";
      var i = 0;
      var speed = Math.max(280, 620 - seq.length * 30);
      var t = setInterval(function () {
        if (i >= seq.length) {
          clearInterval(t);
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
      if (input[idx] !== seq[idx]) {
        fail();
        return;
      }
      if (input.length === seq.length) {
        accepting = false;
        api.setBest(seq.length);
        if (seq.length > best) { best = seq.length; setStat("#s-best", best); }
        if (seq.length >= TARGET) {
          msg.textContent = "Perfect recall of " + seq.length + "!";
          api.reachObjective("Simon conquered — flawless " + TARGET + "-step memory! 🎼");
          updateFill();
          accepting = false; playing = false;
          root.querySelector("#s-start").textContent = "Play again";
          return;
        }
        api.play("good");
        msg.textContent = "Correct! Get ready...";
        setTimeout(nextRound, 900);
      }
    }

    function fail() {
      api.play("bad");
      accepting = false; playing = false;
      msg.textContent = "Oops! The pattern was " + seq.length + " long. Press Start to retry.";
      root.querySelector("#s-start").textContent = "Start";
    }

    root.querySelector("#s-start").addEventListener("click", function () {
      seq = []; input = [];
      setStat("#s-round", 0); setStat("#s-len", 0);
      updateFill();
      nextRound();
    });

    updateFill();
  }

  Store.register({
    id: "simon",
    title: "Simon Sequence",
    icon: "🎼",
    type: "Auditory · Working memory",
    blurb: "Watch and listen to a pattern of glowing pads, then repeat it. Each round adds one more step.",
    objectiveText: "Repeat a sequence of " + TARGET,
    mount: mount
  });
})();
