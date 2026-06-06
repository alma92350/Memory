/* N-Back — the classic working-memory trainer. A square flashes in a 3x3 grid;
 * press MATCH when the current position equals the one N steps back. */
(function () {
  "use strict";

  var N = 2;
  var TRIALS = 20;
  var TARGET_ACC = 80; // percent accuracy needed to complete the objective
  var STIM = 700, GAP = 1500;

  function mount(root, api) {
    var positions = [], idx = -1, responded = false;
    var hits = 0, miss = 0, fa = 0, cr = 0, running = false, timer = null;
    var best = api.best();

    root.innerHTML =
      '<div class="stat-row">' +
        '<div class="stat"><div class="label">Mode</div><div class="value">' + N + '-Back</div></div>' +
        '<div class="stat"><div class="label">Trial</div><div class="value" id="n-trial">0/' + TRIALS + '</div></div>' +
        '<div class="stat"><div class="label">Accuracy</div><div class="value" id="n-acc">–</div></div>' +
        '<div class="stat"><div class="label">Best %</div><div class="value" id="n-best">' + best + '</div></div>' +
      '</div>' +
      '<div class="obj-progress"><div class="bar"><div class="fill" id="n-fill"></div></div>' +
        '<div class="caption">Finish a ' + N + '-back session with ' + TARGET_ACC + '%+ accuracy</div></div>' +
      '<div class="msg" id="n-msg">A square flashes each turn. Hit MATCH when it repeats the position from ' + N + ' turns ago.</div>' +
      '<div class="nback-cell" id="n-cell"></div>' +
      '<div class="controls">' +
        '<button class="btn" id="n-start">Start session</button>' +
        '<button class="btn ghost" id="n-match" disabled>MATCH (space)</button>' +
      '</div>';

    var msg = root.querySelector("#n-msg");
    var cell = root.querySelector("#n-cell");
    var squares = [];
    for (var i = 0; i < 9; i++) {
      var sq = document.createElement("div");
      sq.className = "sq";
      cell.appendChild(sq);
      squares.push(sq);
    }
    var startBtn = root.querySelector("#n-start");
    var matchBtn = root.querySelector("#n-match");

    function setStat(id, v) { root.querySelector(id).textContent = v; }
    function liveAcc() {
      var done = hits + miss + fa + cr;
      return done ? Math.round(((hits + cr) / done) * 100) : 0;
    }
    function updateFill(pct) { root.querySelector("#n-fill").style.width = Math.min(pct, 100) + "%"; }

    function lightOff() { squares.forEach(function (s) { s.classList.remove("on"); }); }

    function begin() {
      positions = []; idx = -1; hits = miss = fa = cr = 0; running = true;
      setStat("#n-trial", "0/" + TRIALS);
      setStat("#n-acc", "–");
      startBtn.disabled = true; matchBtn.disabled = false;
      msg.textContent = "Go! Press MATCH on repeats.";
      nextTrial();
    }

    function nextTrial() {
      // Score the trial that just finished.
      if (idx >= 0) {
        var wasTarget = idx >= N && positions[idx] === positions[idx - N];
        if (wasTarget && responded) hits++;
        else if (wasTarget && !responded) miss++;
        else if (!wasTarget && responded) fa++;
        else cr++;
        setStat("#n-acc", liveAcc() + "%");
      }

      idx++;
      if (idx >= TRIALS) { finish(); return; }

      // Choose a position; bias ~30% to be a true N-back match.
      var pos;
      if (idx >= N && Math.random() < 0.32) {
        pos = positions[idx - N];
      } else {
        do { pos = (Math.random() * 9) | 0; }
        while (idx >= N && pos === positions[idx - N] && Math.random() < 0.7);
      }
      positions.push(pos);
      responded = false;
      setStat("#n-trial", (idx + 1) + "/" + TRIALS);

      lightOff();
      squares[pos].classList.add("on");
      api.play("tick");
      timer = setTimeout(function () {
        lightOff();
        timer = setTimeout(nextTrial, GAP - STIM);
      }, STIM);
    }

    function respond() {
      if (!running || responded || idx < 0) return;
      responded = true;
      var wasTarget = idx >= N && positions[idx] === positions[idx - N];
      api.play(wasTarget ? "good" : "bad");
      matchBtn.classList.add("lit");
      setTimeout(function () { matchBtn.classList.remove("lit"); }, 150);
    }

    function finish() {
      running = false;
      lightOff();
      clearTimeout(timer);
      matchBtn.disabled = true;
      startBtn.disabled = false; startBtn.textContent = "Play again";
      var acc = liveAcc();
      api.setBest(acc);
      if (acc > best) { best = acc; setStat("#n-best", best); }
      updateFill(acc);
      msg.textContent = "Session done — " + acc + "% accuracy (" + hits + " hits, " +
        miss + " misses, " + fa + " false alarms).";
      if (acc >= TARGET_ACC) {
        api.reachObjective("N-Back nailed — " + acc + "% accuracy! 🧠⚡");
      } else {
        api.announce("So close — aim for " + TARGET_ACC + "%! 💪");
      }
    }

    startBtn.addEventListener("click", begin);
    matchBtn.addEventListener("click", respond);
    // Spacebar to respond; store handler so app can detach on unmount.
    function onKey(e) {
      if (e.code === "Space" || e.key === " ") { e.preventDefault(); respond(); }
    }
    document.addEventListener("keydown", onKey);

    updateFill(0);

    // Return a cleanup hook so the app can stop timers / listeners on exit.
    return function cleanup() {
      running = false;
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
    };
  }

  Store.register({
    id: "nback",
    title: "N-Back Challenge",
    icon: "⚡",
    type: "Working memory · Focus",
    blurb: "The toughest trainer: track a flashing square and flag when it matches the position from N turns ago.",
    objectiveText: N + "-back session at " + TARGET_ACC + "%+ accuracy",
    mount: mount
  });
})();
