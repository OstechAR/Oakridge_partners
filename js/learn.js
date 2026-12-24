/* Powers learn.html (Praxis content plus the list of written guides) and
   guide.html (one guide). Which part runs depends on what the page holds. */

(function () {
  /* ---------- Learn: what Praxis has published ---------- */
  const praxisSlot = document.getElementById("praxis-content");
  if (praxisSlot) {
    Praxis.onContent((c) => {
      const pieces = [...Praxis.newestFirst(c.interactives), ...Praxis.notYet(c.interactives)];
      const live = Praxis.newestFirst(c.videos);
      const films = live.filter(Praxis.isFilm);
      const sets = c.series.filter((s) => Praxis.inSeries(c, s).length);
      const allShorts = live.filter((v) => !Praxis.isFilm(v) && !Praxis.isLesson(c, v));
      const shorts = allShorts.slice(0, 5);
      const tool = c.tools.find((t) => t.features);
      praxisSlot.innerHTML = `
        ${films.length ? `<section class="group">
          <div class="section-head"><h2>Films</h2><a class="text-link out" href="${Praxis.URL}#/library">The full library</a></div>
          <div class="films">${films.map(Praxis.videoCard).join("")}</div>
        </section>` : ""}
        ${sets.length ? `<section class="group">
          <div class="section-head"><h2>${sets.some((s) => s.kind === "course") ? "Courses and series" : "Series"}</h2></div>
          <div class="bands">${sets.map((s) => Praxis.seriesBand(c, s)).join("")}</div>
        </section>` : ""}
        ${shorts.length ? `<section class="group">
          <div class="section-head"><h2>${allShorts.length > shorts.length ? "Latest Shorts" : "Shorts"}</h2><a class="text-link out" href="${Praxis.URL}#/library">${allShorts.length > shorts.length ? `All ${allShorts.length} Shorts` : "The full library"}</a></div>
          <div class="shelf">${shorts.map(Praxis.videoCard).join("")}</div>
        </section>` : ""}
        ${pieces.length ? `<section class="group">
          <div class="section-head"><h2>Interactive</h2><a class="text-link out" href="${Praxis.URL}#/interactive">All interactive pieces</a></div>
          <div class="pieces">${pieces.map(Praxis.pieceCard).join("")}</div>
        </section>` : ""}
        ${tool ? `<section class="section">
          <div class="split">
            <div>
              <h2>${esc(tool.heading || tool.label)}</h2>
              ${tool.blurb ? `<p class="lede">${esc(tool.blurb)}</p>` : ""}
              <div class="actions"><a class="btn primary out" href="${Praxis.URL}#/${encodeURIComponent(tool.id)}">Open the ${esc(String(tool.label).toLowerCase())}</a></div>
            </div>
            <ul class="rows">${tool.features.map(([n, d]) => `<li><b>${esc(n)}</b><span class="desc">${esc(d)}</span></li>`).join("")}</ul>
          </div>
        </section>` : ""}`;
      // The first pictures are on screen as the page opens: fetch them straight away, not lazily.
      [...praxisSlot.querySelectorAll('img[loading="lazy"]')].slice(0, 2).forEach((img, n) => { img.loading = "eager"; if (!n) img.fetchPriority = "high"; });
    });
  }

  /* ---------- Written guides ---------- */
  const list = document.getElementById("guide-list");
  const article = document.getElementById("guide");
  if (!list && !article) return;

  loadJSON("data/articles.json").then((articles) => {
    if (!articles) articles = [];
    if (list) renderList(articles);
    if (article) renderGuide(articles);
  });

  function renderList(articles) {
    list.innerHTML = articles.length
      ? articles.map((a) => `<a class="row" href="guide.html?slug=${encodeURIComponent(a.slug)}">
          <b>${esc(a.title)}</b><span class="desc">${esc(a.excerpt || "")}</span>
          <span class="side">${esc(labelForCategory(a.category))}${a.read_time ? " · " + esc(a.read_time) : ""}</span></a>`).join("")
      : `<p class="notice">No guides yet.</p>`;
  }

  function renderGuide(articles) {
    const a = articles.find((x) => x.slug === getQueryParameter("slug"));
    const back = `<a class="back" href="learn.html"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Learn</a>`;
    if (!a) {
      document.title = "Guide not found | Oakridge Partners";
      article.innerHTML = `${back}<div class="notice"><h2>Guide not found</h2><p>It may have been moved or renamed.</p>
        <div class="actions"><a class="btn primary" href="learn.html">See all guides</a></div></div>`;
      return;
    }
    document.title = `${a.title} | Oakridge Partners`;
    // Every guide shares guide.html, so each one's own address and title are set here.
    const here = `https://oakridgepartners.ca/guide.html?slug=${encodeURIComponent(a.slug)}`;
    const canonical = document.createElement("link"); canonical.rel = "canonical"; canonical.href = here; document.head.appendChild(canonical);
    const og = (name, value) => {
      let m = document.querySelector(`meta[property="${name}"]`);
      if (!m) { m = document.createElement("meta"); m.setAttribute("property", name); document.head.appendChild(m); }
      m.content = value;
    };
    og("og:url", here); og("og:title", document.title);
    const info = CATEGORIES[a.category] || {};
    // a.content is HTML written by us in data/articles.json.
    article.innerHTML = `${back}
      <h1>${esc(a.title)}</h1>
      <p class="when">${esc(labelForCategory(a.category))}${a.read_time ? " · " + esc(a.read_time) : ""}</p>
      <div class="body">${a.content || ""}</div>
      <div class="next">
        ${info.praxis ? `<div class="understand"><h2>Keep going on Praxis</h2><div class="rows">
          <a class="row" href="${PRAXIS_URL}${esc(info.praxis.path)}"><span class="tag p">Praxis</span><span><b>${esc(info.praxis.title)}</b><br><span>${esc(info.praxis.note)}</span></span></a>
        </div></div>` : ""}
        <div class="actions"><a class="btn primary" href="questionnaire.html">See what fits you</a><a class="btn" href="learn.html">More to learn</a></div>
      </div>`;
  }
})();
