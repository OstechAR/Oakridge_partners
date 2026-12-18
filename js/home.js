/* Home page: the live matcher in the hero, the category list with real
   counts, and the newest Praxis piece. All of it is drawn from data/. */

(async function () {
  const [questions, categoryMap, products] = await Promise.all([
    loadJSON("data/questionnaire.json"),
    loadJSON("data/categories.json"),
    getAllProducts(),
  ]);

  /* ---------- What we cover ---------- */
  const cover = document.getElementById("cover");
  const countIn = (cat) => products.filter((p) => p.category === cat).length;
  if (cover && products.length) {
    cover.innerHTML = Object.entries(CATEGORIES).map(([id, c]) => {
      const n = countIn(id);
      return `<li><b>${esc(c.label)}</b><span class="desc">${esc(c.blurb)}</span>
        <span class="side${n ? " has" : ""}">${n ? `${n} listed` : "None listed yet"}</span></li>`;
    }).join("");
  }

  /* ---------- The matcher: question one, answered right here ---------- */
  const stage = document.getElementById("matcher");
  const first = questions && questions[0];
  if (!stage || !first || !categoryMap || !products.length) return;

  const picked = new Set();
  stage.innerHTML = `
    <p class="q" id="matcher-q">${esc(first.question)}</p>
    <p class="hint">${esc(first.helper || "")}</p>
    <div class="chips" role="group" aria-labelledby="matcher-q">
      ${first.options.map((o, i) => `<button type="button" aria-pressed="false" data-i="${i}">${esc(o)}</button>`).join("")}
    </div>
    <div class="tally" aria-hidden="true">${blocksHTML("o", products.length)}</div>
    <div class="legend">
      <div><i class="dot g"></i>Match what you picked<b id="matcher-n">0</b></div>
      <div><i class="dot o"></i>Products we list<b>${products.length}</b></div>
    </div>
    <p class="cap" id="matcher-cap" aria-live="polite"></p>
    <a class="btn primary" id="matcher-go" href="questionnaire.html">Start the questionnaire</a>`;

  const tally = [...stage.querySelectorAll(".tally .blk")];

  function update() {
    const goals = [...picked].sort((a, b) => a - b).map((i) => first.options[i]);
    const cats = categoriesForAnswers(goals, categoryMap);
    const n = products.filter((p) => cats.includes(p.category)).length;
    // Matching blocks fill from the left, so the count reads at a glance.
    tally.forEach((el, i) => { el.className = "blk " + (i < n ? "g" : "o"); });
    stage.querySelector("#matcher-n").textContent = n;

    const empty = cats.filter((c) => !countIn(c)).map(singularForCategory);
    let cap = "Each block is one product we list. Pick a goal and the ones that match turn gold.";
    if (goals.length) {
      cap = n ? `${n} of ${products.length} match so far. Two more questions to go.` : "";
      if (empty.length) cap += ` We don’t list ${joinList(empty)} partners yet, so you’ll get an explanation instead.`;
    }
    stage.querySelector("#matcher-cap").textContent = cap.trim();

    const go = stage.querySelector("#matcher-go");
    go.textContent = goals.length ? "Continue" : "Start the questionnaire";
    go.href = goals.length ? `questionnaire.html?goals=${[...picked].sort((a, b) => a - b).join(",")}` : "questionnaire.html";
  }

  stage.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-i]");
    if (!chip) return;
    const i = Number(chip.dataset.i);
    if (picked.has(i)) picked.delete(i); else picked.add(i);
    chip.setAttribute("aria-pressed", String(picked.has(i)));
    update();
  });
  update();
})();

/* ---------- Newest Praxis piece ---------- */
Praxis.onContent((content) => {
  const slot = document.getElementById("praxis-latest");
  const piece = Praxis.newestFirst(content.interactives)[0];
  if (!slot || !piece) return;
  slot.innerHTML = Praxis.pieceCard(piece);
});
