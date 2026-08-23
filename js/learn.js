/* Powers both learn.html (listing) and guide.html (single article).
   Which one runs is decided by which container is present on the page. */

(function () {
  document.addEventListener("DOMContentLoaded", async () => {
    const listContainer = document.getElementById("learn-grid");
    const articleContainer = document.getElementById("guide-shell");

    const articles = await loadJSON("data/articles.json");
    if (!articles) return;

    if (listContainer) renderList(listContainer, articles);
    if (articleContainer) renderGuide(articleContainer, articles);
  });

  function renderList(container, articles) {
    if (!articles.length) {
      container.innerHTML = `<div class="empty-state"><h3>No guides yet</h3><p>Check back soon.</p></div>`;
      return;
    }
    container.innerHTML = articles.map(guideCardHTML).join("");
  }

  function guideCardHTML(article) {
    return `
      <a class="chip-card" href="guide.html?slug=${encodeURIComponent(article.slug)}" style="text-decoration:none; color: inherit; display:block;">
        <p class="eyebrow" style="margin-bottom: 10px;">${labelForCategory(article.category)}</p>
        <h3>${article.title}</h3>
        <p>${article.excerpt || ""}</p>
        ${article.read_time ? `<p style="margin-top:10px; font-family: var(--font-mono); font-size:0.72rem; color: var(--oak-sage);">${article.read_time}</p>` : ""}
      </a>
    `;
  }

  function renderGuide(container, articles) {
    const slug = getQueryParameter("slug");
    const article = articles.find((a) => a.slug === slug);

    if (!article) {
      container.innerHTML = `
        <a class="article-back" href="learn.html">&larr; Back to Learn</a>
        <div class="empty-state">
          <h3>Guide not found</h3>
          <p>It may have been moved or renamed.</p>
        </div>`;
      return;
    }

    document.title = `${article.title} — Oakridge Partners`;

    container.innerHTML = `
      <a class="article-back" href="learn.html">&larr; Back to Learn</a>
      <p class="article-meta">${labelForCategory(article.category)}${article.read_time ? " &middot; " + article.read_time : ""}</p>
      <h1>${article.title}</h1>
      <div class="article-body">${article.content || ""}</div>
    `;
  }
})();
