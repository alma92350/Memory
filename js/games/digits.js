/* Digit Span — memorize a flashed number, then type it back. Short-term memory. */
(function () {
  "use strict";

  var START = 3;
  var TARGET = 9; // recall a 9-digit number to complete the objective

  function mount(root, api) {
    var level = START, best = api.best(), phase = "idle", current = "", timer = null;

    root.innerHTML =
      '<div class="stat-row">' +
        '<div class="stat"><div class="label">Level (digits)</div><div class="value" id="d-len">' + START + '</div></div>' +
        '<div class="stat"><div class="label">Best</div><div class="value" id="d-best">' + best + '</div></div>' +
      '</div>' +
      '<div class="obj-progress"><div class="bar"><div class="fill" id="d-fill"></div></div>' +
        '<div class="caption">Recall a ' + TARGET + '-digit number to complete the objective</div></div>' +
      '<div class="digit-display center" id="d-display">– – –</div>' +
      '<div class="msg" id="d-msg">Memorize the number, then type it back.</div>' +
      '<div class="center"><input class="digit-input" id="d-input" inputmode="numeric" autocomplete="off" placeholder="type here" disabled /></div>' +
      '<div class="controls">' +
        '<button class="btn" id="d-start">Show ' + START + '-digit number</button>' +
        '<button class="btn ghost" id="d-submit" disabled>Submit</button>' +
      '</div>';

    var display = root.querySelector("#d-display");
    var msg = root.querySelector("#d-msg");
    var inputEl = root.querySelector("#d-input");
    var startBtn = root.querySelector("#d-start");
    var submitBtn = root.querySelector("#d-submit");

    function setStat(id, v) { root.querySelector(id).textContent = v; }
    function updateFill() {
      root.querySelector("#d-fill").style.width =
        Math.min(((level - START) / (TARGET - START)) * 100, 100) + "%";
    }
    function genNumber(n) {
      var s = "";
      for (var i = 0; i < n; i++) s += (Math.random() * 10) | 0;
      return s;
    }

    function show(len) {
      level = len;
      phase = "showing";
      current = genNumber(level);
      setStat("#d-len", level);
      startBtn.textContent = "Show " + level + "-digit number";
      updateFill();
      startBtn.disabled = true;
      inputEl.disabled = true; inputEl.value = "";
      submitBtn.disabled = true;
      msg.textContent = "Memorize...";
      var i = 0;
      display.textContent = "";
      var per = Math.max(550, 900 - level * 30);
      api.play("tick");
      timer = setInterval(function () {
        if (i >= current.length) {
          clearInterval(timer); timer = null;
          display.textContent = "?";
          beginRecall();
          return;
        }
        display.textContent = current[i];
        api.play("tick");
        i++;
      }, per);
    }

    function beginRecall() {
      phase = "recall";
      msg.textContent = "Now type the " + level + " digits.";
      inputEl.disabled = false; inputEl.value = "";
      inputEl.focus();
      submitBtn.disabled = false;
    }

    function check() {
      if (phase !== "recall") return;
      var guess = inputEl.value.replace(/\D/g, "");
      var captured = level;
      submitBtn.disabled = true; inputEl.disabled = true;
      if (guess === current) {
        api.play("good");
        api.setBest(level);
        if (level > best) { best = level; setStat("#d-best", best); }
        display.textContent = current;
        phase = "idle";
        if (captured >= TARGET) {
          msg.textContent = "Incredible — " + captured + " digits recalled!";
          api.reachObjective("Digit Span maxed — " + TARGET + " digits! 🔢✨");
          api.panel({
            heading: "Objective complete! 🏆",
            message: "You recalled a <b>" + captured + "-digit</b> number. Replay this level or head back.",
            buttons: [
              { label: "↻ Replay " + captured + " digits", onClick: function () { startBtn.disabled = false; show(captured); } },
              { label: "↩ Back to games", primary: true, onClick: function () { api.exit(); } }
            ]
          });
        } else {
          api.milestone(captured + " digits — nice!");
          api.panel({
            heading: captured + " digits recalled! 🎉",
            message: "Replay to drill this length, or step up to " + (captured + 1) + " digits.",
            buttons: [
              { label: "↻ Replay " + captured + " digits", onClick: function () { startBtn.disabled = false; show(captured); } },
              { label: "Next level (" + (captured + 1) + ") →", primary: true, onClick: function () { startBtn.disabled = false; show(captured + 1); } },
              { label: "↩ Back to games", onClick: function () { api.exit(); } }
            ]
          });
        }
      } else {
        api.play("bad");
        display.textContent = current;
        phase = "idle";
        msg.textContent = "It was " + current + ".";
        api.panel({
          heading: "Not quite 😅",
          message: "The number was <b>" + current + "</b>. Try this level again?",
          buttons: [
            { label: "↩ Back to games", onClick: function () { api.exit(); } },
            { label: "↻ Try " + captured + " digits again", primary: true, onClick: function () { startBtn.disabled = false; show(captured); } }
          ]
        });
      }
    }

    startBtn.addEventListener("click", function () { show(level); });
    submitBtn.addEventListener("click", check);
    inputEl.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });

    updateFill();

    return function cleanup() { if (timer) clearInterval(timer); };
  }

  Store.register({
    id: "digits",
    title: "Digit Span",
    icon: "🔢",
    type: "Numeric · Short-term",
    blurb: "A number flashes digit by digit — then type it back from memory. The span grows each level.",
    objectiveText: "Recall a " + TARGET + "-digit number",
    mount: mount
  });
})();
