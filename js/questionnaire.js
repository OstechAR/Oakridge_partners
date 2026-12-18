/* The questionnaire. Questions come from data/questionnaire.json; answers
   are saved to this browser's localStorage and read back by results.js.
   Nothing is sent anywhere. Progress is one block per question. */

(function () {
  let questions = [];
  let current = 0;
  const answers = {}; // { questionId: [selected option strings] }

  const shell = document.getElementById("quiz");
  init();

  async function init() {
    questions = await loadJSON("data/questionnaire.json");
    if (!questions || !questions.length) {
      shell.innerHTML = `<div class="notice"><h2>The questionnaire didn’t load</h2><p>Please refresh the page.</p></div>`;
      return;
    }

    // Arriving from the home page with goals already picked: ?goals=0,4
    const picked = (getQueryParameter("goals") || "").split(",").filter((s) => /^\d+$/.test(s))
      .map((i) => questions[0].options[Number(i)]).filter(Boolean);
    if (picked.length) {
      answers[questions[0].id] = picked;
      if (questions.length > 1) current = 1;
    }
    renderStep(false);
  }

  function renderStep(moveFocus) {
    const q = questions[current];
    const saved = answers[q.id] || [];
    const last = current === questions.length - 1;
    const type = q.type === "checkbox" ? "checkbox" : "radio";
    const pips = questions.map((_, i) => `<i class="blk ${i < current ? "g" : i === current ? "w" : "o"}"></i>`).join("");

    shell.innerHTML = `
      <div class="progress"><span class="pips" aria-hidden="true">${pips}</span>Question ${current + 1} of ${questions.length}</div>
      <fieldset>
        <legend><h1 tabindex="-1">${esc(q.question)}</h1></legend>
        ${q.helper ? `<p class="helper">${esc(q.helper)}</p>` : ""}
        <div class="opts">
          ${q.options.map((opt) => `
            <label class="opt">
              <input type="${type}" name="q-${esc(q.id)}" value="${esc(opt)}"${saved.includes(opt) ? " checked" : ""}>
              <span>${esc(opt)}</span>
            </label>`).join("")}
        </div>
      </fieldset>
      <p class="error" role="alert"></p>
      <div class="nav">
        <button type="button" class="btn" id="quiz-back"${current === 0 ? " disabled" : ""}>Back</button>
        <button type="button" class="btn primary" id="quiz-next">${last ? "See what fits" : "Next"}</button>
      </div>
      <p class="fine">Your answers stay in this browser. This narrows down product categories from what you tell us. It is not personalized financial advice. See the <a href="disclosure.html">disclosure</a>.</p>`;

    shell.querySelector(".opts").addEventListener("change", () => {
      answers[q.id] = [...shell.querySelectorAll("input:checked")].map((i) => i.value);
      shell.querySelector(".error").textContent = "";
    });
    document.getElementById("quiz-back").addEventListener("click", () => { current -= 1; renderStep(true); });
    document.getElementById("quiz-next").addEventListener("click", () => {
      if (!(answers[q.id] || []).length) {
        shell.querySelector(".error").textContent = "Choose at least one option to continue.";
        return;
      }
      if (!last) { current += 1; renderStep(true); return; }
      try { localStorage.setItem("oakridge_answers", JSON.stringify(answers)); } catch (err) {
        console.error("Oakridge: could not save answers", err);
      }
      window.location.href = "results.html";
    });

    if (moveFocus) {
      window.scrollTo(0, 0);
      shell.querySelector("h1").focus({ preventScroll: true });
    }
  }
})();
