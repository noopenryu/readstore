(function () {
  "use strict";
  var KEY = "pg-backend-progress-v1";

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); }
    catch (e) { return []; }
  }
  function saveProgress(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  function isDone(slug) { return loadProgress().indexOf(slug) !== -1; }
  function toggleDone(slug, btn) {
    var list = loadProgress(), i = list.indexOf(slug);
    if (i >= 0) list.splice(i, 1); else list.push(slug);
    saveProgress(list);
    syncProgressUI();
  }

  function syncProgressUI() {
    var done = loadProgress();
    document.querySelectorAll("[data-lesson-card]").forEach(function (card) {
      card.classList.toggle("is-done", done.indexOf(card.getAttribute("data-lesson-card")) !== -1);
    });
    document.querySelectorAll("[data-complete-btn]").forEach(function (btn) {
      var slug = btn.getAttribute("data-complete-btn"), d = done.indexOf(slug) !== -1;
      btn.classList.toggle("is-done", d);
      btn.textContent = d ? "✓ Completed — tap to undo" : "Mark lesson as complete";
      btn.setAttribute("aria-pressed", d ? "true" : "false");
    });
    var totalEl = document.querySelector("[data-progress-total]");
    var total = totalEl ? parseInt(totalEl.getAttribute("data-progress-total"), 10) : 0;
    if (total > 0) {
      var pct = Math.round((done.length / total) * 100);
      document.querySelectorAll("[data-progress-fill]").forEach(function (el) { el.style.width = pct + "%"; });
      document.querySelectorAll("[data-progress-text]").forEach(function (el) {
        el.textContent = done.length + " of " + total + " lessons complete (" + pct + "%)" +
          (pct === 100 ? " — Nice work. Now do the backend playbook drills again from memory." : "");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    syncProgressUI();

    /* Complete buttons */
    document.querySelectorAll("[data-complete-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () { toggleDone(btn.getAttribute("data-complete-btn"), btn); });
    });

    /* Copy buttons on code blocks */
    document.querySelectorAll("pre").forEach(function (pre) {
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "copy-btn"; btn.textContent = "Copy";
      btn.setAttribute("aria-label", "Copy code");
      btn.addEventListener("click", function () {
        var text = pre.querySelector("code").innerText;
        function done() { btn.textContent = "Copied ✓"; setTimeout(function () { btn.textContent = "Copy"; }, 1600); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallback(); });
        } else { fallback(); }
        function fallback() {
          var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta);
          ta.select(); try { document.execCommand("copy"); } catch (e) {}
          document.body.removeChild(ta); done();
        }
      });
      pre.appendChild(btn);
    });

    /* Quizzes: buttons with data-correct="true|false" */
    document.querySelectorAll(".quiz").forEach(function (quiz) {
      var feedback = quiz.querySelector(".quiz-feedback");
      quiz.querySelectorAll(".quiz-opt").forEach(function (opt) {
        opt.addEventListener("click", function () {
          var correct = opt.getAttribute("data-correct") === "true";
          quiz.querySelectorAll(".quiz-opt").forEach(function (o) {
            o.disabled = true;
            if (o.getAttribute("data-correct") === "true") o.classList.add("correct");
          });
          if (!correct) opt.classList.add("wrong");
          if (feedback) {
            feedback.textContent = (correct ? "Correct. " : "Not quite. ") + (feedback.getAttribute("data-explain") || "");
            feedback.classList.add("show");
          }
        });
      });
    });

    /* Home search filter */
    var search = document.getElementById("lesson-search");
    if (search) {
      var grid = document.getElementById("lesson-grid");
      var empty = document.getElementById("no-results");
      search.addEventListener("input", function () {
        var q = search.value.trim().toLowerCase(), visible = 0;
        document.querySelectorAll("[data-lesson-card]").forEach(function (card) {
          var hay = card.getAttribute("data-search") || "";
          var show = !q || hay.indexOf(q) !== -1;
          card.style.display = show ? "" : "none";
          if (show) visible++;
        });
        if (empty) empty.style.display = visible ? "none" : "block";
        if (grid) grid.style.display = "";
      });
    }

    /* Footer year */
    var yr = document.getElementById("year");
    if (yr) yr.textContent = new Date().getFullYear();
  });
})();
