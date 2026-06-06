/* Memory Match — flip cards & find pairs. Targets visual short-term memory. */
(function () {
  "use strict";

  var EMOJIS = ["🍎","🚀","🌟","🐱","🎵","🌈","⚡","🍩","🎲","🦋","🔥","🎈","🍀","🐢","💎","🌙"];
  // Level grid sizes (cols x rows). Clearing the final level => objective.
  var LEVELS = [
    { cols: 4, rows: 2, label: "Level 1 · 4 pairs" },
    { cols: 4, rows: 3, label: "Level 2 · 6 pairs" },
    { cols: 4, rows: 4, label: "Level 3 · 8 pairs" }
  ];

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = (Math.random() * (i + 1)) | 0;
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function mount(root, api) {
    var level = 0;
    var moves = 0, matched = 0, lock = false, first = null, finished = false;

    root.innerHTML =
      '<div class="stat-row">' +
        '<div class="stat"><div class="label">Level</div><div class="value" id="m-level">1</div></div>' +
        '<div class="stat"><div class="label">Moves</div><div class="value" id="m-moves">0</div></div>' +
        '<div class="stat"><div class="label">Pairs</div><div class="value" id="m-pairs">0</div></div>' +
      '</div>' +
      '<div class="obj-progress"><div class="bar"><div class="fill" id="m-fill"></div></div>' +
        '<div class="caption">Clear Level 3 (8 pairs) to complete the objective</div></div>' +
      '<div class="msg" id="m-msg">Find all the matching pairs!</div>' +
      '<div class="match-grid" id="m-grid"></div>' +
      '<div class="controls">' +
        '<div class="level-picker" id="m-picker"></div>' +
        '<button class="btn ghost small" id="m-restart">↻ Restart level</button>' +
      '</div>';

    var grid = root.querySelector("#m-grid");
    var msg = root.querySelector("#m-msg");

    function setStat(id, v) { var e = root.querySelector(id); if (e) e.textContent = v; }
    function total() { return (LEVELS[level].cols * LEVELS[level].rows) / 2; }
    function updateFill() {
      var pct = (level / LEVELS.length) * 100 + (matched / total()) * (100 / LEVELS.length);
      root.querySelector("#m-fill").style.width = Math.min(pct, 100) + "%";
    }

    // Quick-jump level buttons (unlocked levels are clickable).
    function renderPicker() {
      var picker = root.querySelector("#m-picker");
      picker.innerHTML = "";
      LEVELS.forEach(function (lv, i) {
        var b = document.createElement("button");
        b.className = "btn ghost small" + (i === level ? " active" : "");
        b.textContent = "Lvl " + (i + 1);
        b.addEventListener("click", function () { startLevel(i); });
        picker.appendChild(b);
      });
    }

    function startLevel(idx) {
      level = idx;
      finished = false;
      var cfg = LEVELS[level];
      moves = 0; matched = 0; first = null; lock = false;
      setStat("#m-level", level + 1);
      setStat("#m-moves", 0);
      setStat("#m-pairs", "0/" + total());
      msg.textContent = cfg.label + " — find all pairs!";
      var picks = shuffle(EMOJIS.slice()).slice(0, total());
      var deck = shuffle(picks.concat(picks));
      grid.style.gridTemplateColumns = "repeat(" + cfg.cols + ", auto)";
      grid.innerHTML = "";
      deck.forEach(function (sym) {
        var card = document.createElement("div");
        card.className = "card";
        card.innerHTML = '<div class="face front"></div><div class="face back">' + sym + "</div>";
        card.dataset.sym = sym;
        card.addEventListener("click", function () { flip(card); });
        grid.appendChild(card);
      });
      renderPicker();
      updateFill();
    }

    function flip(card) {
      if (lock || finished) return;
      if (card.classList.contains("flipped") || card.classList.contains("matched")) return;
      api.play("click");
      card.classList.add("flipped");
      if (!first) { first = card; return; }
      moves++;
      setStat("#m-moves", moves);
      if (first.dataset.sym === card.dataset.sym) {
        first.classList.add("matched");
        card.classList.add("matched");
        matched++;
        setStat("#m-pairs", matched + "/" + total());
        api.play("good");
        first = null;
        updateFill();
        if (matched === total()) { lock = true; setTimeout(levelClear, 450); }
      } else {
        lock = true;
        var a = first, b = card;
        setTimeout(function () {
          a.classList.remove("flipped");
          b.classList.remove("flipped");
          lock = false; first = null;
        }, 750);
      }
    }

    // Pause the game and offer replay-for-training or advance.
    function levelClear() {
      finished = true;
      var isLast = level >= LEVELS.length - 1;
      var captured = level, capturedMoves = moves;
      if (isLast) {
        api.setBest(moves);
        msg.textContent = "Board cleared in " + moves + " moves!";
        api.reachObjective("Memory Match mastered! 🃏✨");
        api.panel({
          heading: "Objective complete! 🏆",
          message: "You cleared the hardest board in <b>" + capturedMoves + " moves</b>. Train it again, or head back.",
          buttons: [
            { label: "↻ Replay this level", onClick: function () { startLevel(captured); } },
            { label: "↩ Back to games", primary: true, onClick: function () { api.exit(); } }
          ]
        });
      } else {
        api.milestone("Level " + (level + 1) + " cleared! 🎉");
        api.panel({
          heading: "Level " + (captured + 1) + " cleared! 🎉",
          message: "Cleared in <b>" + capturedMoves + " moves</b>. Replay this level to train, or move on.",
          buttons: [
            { label: "↻ Replay level", onClick: function () { startLevel(captured); } },
            { label: "Next level →", primary: true, onClick: function () { startLevel(captured + 1); } },
            { label: "↩ Back to games", onClick: function () { api.exit(); } }
          ]
        });
      }
    }

    root.querySelector("#m-restart").addEventListener("click", function () { startLevel(level); });
    startLevel(0);
  }

  Store.register({
    id: "match",
    title: "Memory Match",
    icon: "🃏",
    type: "Visual · Short-term",
    blurb: "Flip cards two at a time and remember where each symbol hides. Clear three escalating boards.",
    objectiveText: "Clear the Level 3 board (8 pairs)",
    mount: mount
  });
})();
