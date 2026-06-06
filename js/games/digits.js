/* Digit Span — memorize a flashed number, then type it back. Short-term memory. */
(function () {
  "use strict";

  var START = 3;
  var TARGET = 9; // recall a 9-digit number to complete the objective

  function mount(root, api) {
    var len = START, best = api.best(), phase = "idle";

    root.innerHTML =
      '<div class="stat-row">' +
        '<div class="stat"><div class="label">Digits</div><div class="value" id="d-len">' + START + '</div></div>' +
        '<div class="stat"><div class="label">Best</div><div class="value" id="d-best">' + best + '</div></div>' +
      '</div>' +
      '<div class="obj-progress"><div class="bar"><div class="fill" id="d-fill"></div></div>' +
        '<div class="caption">Recall a ' + TARGET + '-digit number to complete the objective</div></div>' +
      '<div class="digit-display center" id="d-display">– – –</div>' +
      '<div class="msg" id="d-msg">Memorize the number, then type it back.</div>' +
      '<div class="center"><input class="digit-input" id="d-input" inputmode="numeric" autocomplete="off" placeholder="type here" disabled /></div>' +
      '<div class="controls">' +
        '<button class="btn" id="d-start">Show number</button>' +
        '<button class="btn ghost" id="d-submit" disabled>Submit</button>' +
      '</div>';

    var display = root.querySelector("#d-display");
    var msg = root.querySelector("#d-msg");
    var inputEl = root.querySelector("#d-input");
    var startBtn = root.querySelector("#d-start");
    var submitBtn = root.querySelector("#d-submit");
    var current = "";

    function setStat(id, v) { root.querySelector(id).textContent = v; }
    function updateFill() {
      root.querySelector("#d-fill").style.width = Math.min(((len - START) / (TARGET - START)) * 100, 100) + "%";
    }

    function genNumber(n) {
      var s = "";
      for (var i = 0; i < n; i++) s += (Math.random() * 10) | 0;
      return s;
    }

    function show() {
      phase = "showing";
      current = genNumber(len);
      setStat("#d-len", len);
      updateFill();
      startBtn.disabled = true;
      inputEl.disabled = true; inputEl.value = "";
      submitBtn.disabled = true;
      msg.textContent = "Memorize...";
      // Flash digits one at a time for a richer recall challenge.
      var i = 0;
      display.textContent = "";
      var per = Math.max(550, 900 - len * 30);
      api.play("tick");
      var t = setInterval(function () {
        if (i >= current.length) {
          clearInterval(t);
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
      msg.textContent = "Now type the " + len + " digits.";
      inputEl.disabled = false;
      inputEl.value = "";
      inputEl.focus();
      submitBtn.disabled = false;
    }

    function check() {
      if (phase !== "recall") return;
      var guess = inputEl.value.replace(/\D/g, "");
      if (guess === current) {
        api.play("good");
        api.setBest(len);
        if (len > best) { best = len; setStat("#d-best", best); }
        display.textContent = current;
        if (len >= TARGET) {
          msg.textContent = "Incredible — " + len + " digits recalled!";
          api.reachObjective("Digit Span maxed — " + TARGET + " digits! 🔢✨");
          phase = "done";
          startBtn.disabled = false; startBtn.textContent = "Play again";
          submitBtn.disabled = true; inputEl.disabled = true;
          updateFill();
          return;
        }
        api.milestone(len + " digits — nice!");
        len++;
        msg.textContent = "Correct! Moving up to " + len + " digits.";
        startBtn.disabled = false; startBtn.textContent = "Show number";
        submitBtn.disabled = true; inputEl.disabled = true;
        updateFill();
      } else {
        api.play("bad");
        display.textContent = current;
        msg.textContent = "It was " + current + ". Try " + len + " digits again.";
        startBtn.disabled = false; startBtn.textContent = "Show number";
        submitBtn.disabled = true; inputEl.disabled = true;
        phase = "idle";
      }
    }

    startBtn.addEventListener("click", show);
    submitBtn.addEventListener("click", check);
    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter") check();
    });

    updateFill();
  }

  Store.register({
    id: "digits",
    title: "Digit Span",
    icon: "🔢",
    type: "Numeric · Short-term",
    blurb: "A number flashes digit by digit — then type it back from memory. The span grows each round.",
    objectiveText: "Recall a " + TARGET + "-digit number",
    mount: mount
  });
})();
