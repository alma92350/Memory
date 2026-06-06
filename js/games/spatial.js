/* Spatial Recall — watch tiles light up, then tap them in order. Spatial memory. */
(function () {
  "use strict";

  var SIZE = 4;        // 4x4 grid
  var START = 3;
  var TARGET = 7;      // reproduce a 7-tile path to complete the objective

  function mount(root, api) {
    var level = START, best = api.best();
    var sequence = [], input = [], accepting = false, showing = false, timer = null;

    root.innerHTML =
      '<div class="stat-row">' +
        '<div class="stat"><div class="label">Level (path)</div><div class="value" id="sp-len">' + START + '</div></div>' +
        '<div class="stat"><div class="label">Best</div><div class="value" id="sp-best">' + best + '</div></div>' +
      '</div>' +
      '<div class="obj-progress"><div class="bar"><div class="fill" id="sp-fill"></div></div>' +
        '<div class="caption">Reproduce a ' + TARGET + '-tile path to complete the objective</div></div>' +
      '<div class="msg" id="sp-msg">Watch which tiles light up, then tap them in the same order.</div>' +
      '<div class="spatial-grid" id="sp-grid"></div>' +
      '<div class="controls"><button class="btn" id="sp-start">Start level ' + START + '</button></div>';

    var msg = root.querySelector("#sp-msg");
    var grid = root.querySelector("#sp-grid");
    var startBtn = root.querySelector("#sp-start");
    grid.style.gridTemplateColumns = "repeat(" + SIZE + ", auto)";
    var tiles = [];
    for (var i = 0; i < SIZE * SIZE; i++) {
      var t = document.createElement("div");
      t.className = "tile";
      t.dataset.idx = i;
      (function (idx, el) { el.addEventListener("click", function () { tap(idx, el); }); })(i, t);
      grid.appendChild(t);
      tiles.push(t);
    }

    function setStat(id, v) { root.querySelector(id).textContent = v; }
    function updateFill() {
      root.querySelector("#sp-fill").style.width =
        Math.min(((level - START) / (TARGET - START)) * 100, 100) + "%";
    }
    function clearMarks() { tiles.forEach(function (t) { t.classList.remove("lit", "correct", "wrong"); }); }

    function startRound(len) {
      level = len;
      setStat("#sp-len", level);
      startBtn.textContent = "Restart level " + level;
      updateFill();
      sequence = [];
      for (var i = 0; i < level; i++) sequence.push((Math.random() * tiles.length) | 0);
      playback();
    }

    function playback() {
      showing = true; accepting = false;
      msg.textContent = "Watch the path...";
      clearMarks();
      var i = 0;
      var per = Math.max(420, 720 - level * 30);
      timer = setInterval(function () {
        if (i > 0) tiles[sequence[i - 1]].classList.remove("lit");
        if (i >= sequence.length) {
          clearInterval(timer); timer = null;
          showing = false; accepting = true; input = [];
          msg.textContent = "Now tap the tiles in order!";
          return;
        }
        tiles[sequence[i]].classList.add("lit");
        api.play("tick");
        i++;
      }, per);
    }

    function tap(idx, el) {
      if (!accepting || showing) return;
      var pos = input.length;
      if (sequence[pos] === idx) {
        input.push(idx);
        el.classList.add("correct");
        api.play("click");
        setTimeout(function () { el.classList.remove("correct"); }, 250);
        if (input.length === sequence.length) {
          accepting = false;
          api.setBest(level);
          if (level > best) { best = level; setStat("#sp-best", best); }
          win();
        }
      } else {
        api.play("bad");
        el.classList.add("wrong");
        accepting = false;
        var captured = level;
        msg.textContent = "Wrong tile!";
        setTimeout(clearMarks, 700);
        api.panel({
          heading: "Not quite 😅",
          message: "That tile broke the path. Try the " + captured + "-tile level again?",
          buttons: [
            { label: "↩ Back to games", onClick: function () { api.exit(); } },
            { label: "↻ Try level " + captured + " again", primary: true, onClick: function () { startRound(captured); } }
          ]
        });
      }
    }

    function win() {
      var captured = level;
      if (captured >= TARGET) {
        msg.textContent = "Flawless " + captured + "-tile path!";
        api.reachObjective("Spatial Recall mastered — " + TARGET + " tiles! 🧭✨");
        api.panel({
          heading: "Objective complete! 🏆",
          message: "You retraced a <b>" + captured + "-tile</b> path. Replay this level or head back.",
          buttons: [
            { label: "↻ Replay level " + captured, onClick: function () { startRound(captured); } },
            { label: "↩ Back to games", primary: true, onClick: function () { api.exit(); } }
          ]
        });
      } else {
        api.play("good");
        api.milestone(captured + "-tile path cleared! 🎉");
        api.panel({
          heading: "Level " + captured + " cleared! 🎉",
          message: "Replay to drill this length, or extend the path to " + (captured + 1) + " tiles.",
          buttons: [
            { label: "↻ Replay level " + captured, onClick: function () { startRound(captured); } },
            { label: "Next level (" + (captured + 1) + ") →", primary: true, onClick: function () { startRound(captured + 1); } },
            { label: "↩ Back to games", onClick: function () { api.exit(); } }
          ]
        });
      }
    }

    startBtn.addEventListener("click", function () { startRound(level); });
    updateFill();

    return function cleanup() { if (timer) clearInterval(timer); };
  }

  Store.register({
    id: "spatial",
    title: "Spatial Recall",
    icon: "🧭",
    type: "Spatial · Working memory",
    blurb: "Tiles flash in a path across a grid. Tap them back in the exact same order. The path keeps growing.",
    objectiveText: "Reproduce a " + TARGET + "-tile path",
    mount: mount
  });
})();
