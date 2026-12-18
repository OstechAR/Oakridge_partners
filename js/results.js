/* Reads the saved questionnaire answers, maps them to product categories
   with data/categories.json, and shows the matching products one category
   at a time. Each category also links to the Praxis piece and written
   guide that explain it. This is matching on stated interests, not
   personalized financial advice — see disclosure.html. */

(function () {
  const out = document.getElementById("results");
  const summary = document.getElementById("results-summary");
  init();

  async function init() {
    let answers = null;
    try { answers = JSON.parse(localStorage.getItem("oakridge_answers")); } catch (e) {}
    if (!answers || typeof answers !== "object") return showNoAnswers();

    const [categoryMap, products, articles] = await Promise.all([
      loadJSON("data/categories.json"),
      getAllProducts(),
      loadJSON("data/articles.json"),
    ]);
    if (!categoryMap) {
      out.innerHTML = `<div class="notice"><h2>The results didn’t load</h2><p>Please refresh the page.</p></div>`;
      return;
    }

    const given = Object.values(answers).flat().filter((a) => typeof a === "string");
    const cats = categoriesForAnswers(given, categoryMap);
    if (!cats.length) return showNoAnswers();

    // Someone who is only exploring gets the explanation before the products.
    const exploring = (answers.timeline || []).includes("Just exploring options");
    const total = products.filter((p) => cats.includes(p.category)).length;

    const shown = [...(answers.goals || []), ...(answers.situation || [])];
    summary.innerHTML = `
      <p class="lede">${total
        ? `${total} ${total === 1 ? "product" : "products"} across ${cats.length} ${cats.length === 1 ? "category" : "categories"}, from what you told us.`
        : "We don’t list a partner for this yet. Here is how to think it through instead."}</p>
      <div class="answers">${shown.map((a) => `<span class="tag">${esc(a)}</span>`).join("")}<a class="text-link" href="questionnaire.html">Change answers</a></div>
      ${total ? `<p class="disclose">Some of these links pay Oakridge Partners a commission if you sign up. It doesn’t change your price, and it doesn’t decide what appears here. <a href="disclosure.html">Read the disclosure</a>.</p>` : ""}
      ${exploring && total ? `<p class="fine" style="margin-top:16px">You said you’re just exploring, so each section starts with the explanation.</p>` : ""}`;

    out.innerHTML = cats.map((cat) => {
      const list = products.filter((p) => p.category === cat);
      const label = labelForCategory(cat);
      const offers = list.length
        ? `<div class="products">${list.map(productCardHTML).join("")}</div>`
        : `<p class="none">We don’t list any ${esc(singularForCategory(cat))} partners yet, and we’d rather show nothing than something we haven’t looked at properly.</p>`;
      const learn = understandHTML(cat, articles || []);
      return `<section class="cat" aria-labelledby="cat-${esc(cat)}">
        <div class="cat-head"><h2 id="cat-${esc(cat)}">${esc(label)}</h2>${list.length ? `<span>${list.length} listed</span>` : ""}</div>
        ${exploring || !list.length ? learn + offers : offers + learn}
      </section>`;
    }).join("");
  }

  function understandHTML(cat, articles) {
    const info = CATEGORIES[cat] || {};
    const guide = articles.find((a) => a.slug === info.guide);
    const rows = [];
    if (info.praxis) {
      rows.push(`<a class="row" href="${PRAXIS_URL}${esc(info.praxis.path)}"><span class="tag p">Praxis</span><span><b>${esc(info.praxis.title)}</b><br><span>${esc(info.praxis.note)}</span></span></a>`);
    }
    if (guide) {
      rows.push(`<a class="row" href="guide.html?slug=${encodeURIComponent(guide.slug)}"><span class="tag">Guide</span><span><b>${esc(guide.title)}</b><br><span>${esc(guide.read_time || "")}</span></span></a>`);
    }
    return rows.length ? `<div class="understand"><h3>Understand it first</h3><div class="rows">${rows.join("")}</div></div>` : "";
  }

  function showNoAnswers() {
    summary.innerHTML = "";
    out.innerHTML = `<div class="notice">
      <h2>No answers found</h2>
      <p>You haven’t finished the questionnaire in this browser yet, or its saved answers were cleared.</p>
      <div class="actions"><a class="btn primary" href="questionnaire.html">Start the questionnaire</a></div>
    </div>`;
  }
})();
