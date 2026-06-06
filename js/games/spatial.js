/* Spatial Recall — watch tiles light up, then tap them in order. Spatial memory. */
(function () {
  "use strict";

  var SIZE = 4;        // 4x4 grid
  var START = 3;
  var TARGET = 7;      // reproduce a 7-tile path to complete the objective

  function mount(root, api) {
    var len = START, best = api.best();
    var sequence = [], input = [], accepting = false, showing = false;

    root.innerHTML =
      '<div class="stat-row">' +
        '<div class="stat"><div class="label">Path length</div><div class="value" id="sp-len">' + START + '</div></div>' +
        '<div class="stat"><div class="label">Best</div><div class="value" id="sp-best">' + best + '</div></div>' +
      '</div>' +
      '<div class="obj-progress"><div class="bar"><div class="fill" id="sp-fill"></div></div>' +
        '<div class="caption">Reproduce a ' + TARGET + '-tile path to complete the objective</div></div>' +
      '<div class="msg" id="sp-msg">Watch which tiles light up, then tap them in the same order.</div>' +
      '<div class="spatial-grid" id="sp-grid"></div>' +
      '<div class="controls"><button class="btn" id="sp-start">Start</button></div>';

    var msg = root.querySelector("#sp-msg");
    var grid = root.querySelector("#sp-grid");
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
      root.querySelector("#sp-fill").style.width = Math.min(((len - START) / (TARGET - START)) * 100, 100) + "%";
    }

    function clearMarks() {
      tiles.forEach(function (t) { t.classList.remove("lit", "correct", "wrong"); });
    }

    function newSequence() {
      sequence = [];
      for (var i = 0; i < len; i++) sequence.push((Math.random() * tiles.length) | 0);
    }

    function playback() {
      showing = true; accepting = false;
      msg.textContent = "Watch the path...";
      clearMarks();
      var i = 0;
      var per = Math.max(420, 720 - len * 30);
      var t = setInterval(function () {
        if (i > 0) tiles[sequence[i - 1]].classList.remove("lit");
        if (i >= sequence.length) {
          clearInterval(t);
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
          api.setBest(len);
          if (len > best) { best = len; setStat("#sp-best", best); }
          if (len >= TARGET) {
            msg.textContent = "Flawless " + len + "-tile path!";
            api.reachObjective("Spatial Recall mastered — " + TARGET + " tiles! 🧭✨");
            root.querySelector("#sp-start").textContent = "Play again";
            updateFill();
            return;
          }
          api.play("good");
          api.milestone(len + "-tile path — nice!");
          len++;
          setStat("#sp-len", len);
          updateFill();
          msg.textContent = "Correct! Path grows to " + len + ".";
          setTimeout(function () { newSequence(); playback(); }, 900);
        }
      } else {
        api.play("bad");
        el.classList.add("wrong");
        accepting = false;
        msg.textContent = "Wrong tile! Press Start to try " + len + " again.";
        root.querySelector("#sp-start").textContent = "Start";
        setTimeout(clearMarks, 700);
      }
    }

    root.querySelector("#sp-start").addEventListener("click", function () {
      setStat("#sp-len", len);
      newSequence();
      playback();
    });

    updateFill();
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
