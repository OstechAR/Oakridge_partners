/* Categories and product cards.

   CATEGORIES is the one place that describes each product category:
   its name, the line shown on the home page, and where to send someone
   who wants to understand it first (a Praxis piece and a written guide).
   The order here is the order categories appear in everywhere. */

const PRAXIS_URL = "https://praxis.oakridgepartners.ca/";

const CATEGORIES = {
  "credit": {
    label: "Credit", one: "credit",
    blurb: "Score tracking, and tools for building or rebuilding credit.",
    praxis: { title: "How long will it take to clear a balance?", note: "Praxis calculator: debt payoff", path: "#/calculator" },
    guide: "how-credit-scores-actually-work",
  },
  "credit-cards": {
    label: "Credit cards", one: "credit card",
    blurb: "Rewards, fees and interest rates, compared.",
    praxis: { title: "What does carrying a balance cost?", note: "Praxis calculator: debt payoff", path: "#/calculator" },
    guide: "rewards-vs-low-interest-pick-one",
  },
  "banking": {
    label: "Banking", one: "banking",
    blurb: "No-fee everyday accounts and better savings rates.",
    praxis: { title: "How do regular deposits grow?", note: "Praxis calculator: savings", path: "#/calculator" },
    guide: "what-no-fee-banking-really-means",
  },
  "loans": {
    label: "Loans", one: "loan",
    blurb: "Personal and auto loans, including for consolidating debt.",
    praxis: { title: "Why is 8% interest high?", note: "Praxis video", path: "#/library/s001" },
    guide: "debt-consolidation-when-it-helps",
  },
  "mortgages": {
    label: "Mortgages", one: "mortgage",
    blurb: "Buying, renewing or refinancing a home.",
    praxis: { title: "What will the payment be, and what will you still owe?", note: "Praxis calculator: mortgage", path: "#/calculator" },
    guide: "fixed-vs-variable-explained-simply",
  },
  "insurance": {
    label: "Insurance", one: "insurance",
    blurb: "Home and auto cover.",
    praxis: { title: "When the paycheque stops, what does insurance actually pay?", note: "Praxis interactive", path: "#/interactive/insurance-types" },
    guide: "what-bundling-insurance-actually-saves",
  },
  "business": {
    label: "Business", one: "business",
    blurb: "Capital and services for a small business.",
    praxis: { title: "Why is 8% interest high?", note: "Praxis video: borrowing $100,000 to open a business", path: "#/library/s001" },
  },
};

/** The category as it reads before a noun: "mortgage partners". */
function singularForCategory(category) {
  return (CATEGORIES[category] && CATEGORIES[category].one) || String(category || "");
}

function labelForCategory(category) {
  return (CATEGORIES[category] && CATEGORIES[category].label) || capitalize(category || "");
}

async function getAllProducts() {
  const products = await loadJSON("data/products.json");
  return products || [];
}

/** Which categories a set of questionnaire answers points to, in CATEGORIES order. */
function categoriesForAnswers(answerStrings, categoryMap) {
  const hit = new Set();
  answerStrings.forEach((a) => (categoryMap[a] || []).forEach((c) => hit.add(c)));
  const known = Object.keys(CATEGORIES).filter((c) => hit.has(c));
  return [...known, ...[...hit].filter((c) => !CATEGORIES[c])];
}

/* A product may have:
     image     a logo in images/products/ (otherwise its first letter is shown)
     features  a list of short strings, shown as bullets                      */
function productCardHTML(product) {
  const url = product.affiliate || "#";
  const external = /^https?:/i.test(url);
  const logo = product.image
    ? `<img class="mono" src="${esc(product.image)}" alt="">`
    : `<span class="mono" aria-hidden="true">${esc((product.name || "?").charAt(0).toUpperCase())}</span>`;
  const features = (product.features || []).length
    ? `<ul>${product.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`
    : "";
  return `
    <article class="product">
      <div class="grow">
        <div class="product-top">${logo}<h3>${esc(product.name)}</h3></div>
        ${product.tagline ? `<p class="tagline">${esc(product.tagline)}</p>` : ""}
        ${product.description ? `<p class="desc">${esc(product.description)}</p>` : ""}
        ${features}
      </div>
      <a class="btn primary${external ? " out" : ""}" href="${esc(url)}"${external ? ' target="_blank" rel="noopener sponsored"' : ""}>${esc(product.cta || "Learn more")}</a>
    </article>`;
}
