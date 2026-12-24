/* Praxis by Oakridge handles Oakridge's financial education. This file
   shows Praxis's videos, interactive pieces and tools on this site, drawn
   the same way Praxis draws them, and links each one to Praxis.

   Content comes from the live Praxis site, so anything published there
   appears here with no edit to this site. If Praxis can't be reached,
   the copy in data/praxis-snapshot.js is used instead. */

const Praxis = (() => {
  const URL_BASE = "https://praxis.oakridgepartners.ca/";

  /* The Praxis coin. */
  const EMBLEM = '<svg viewBox="-1 -1 2 2" aria-hidden="true"><circle r="1" fill="#D4AF37"/><circle r=".865" fill="none" stroke="#000" stroke-opacity=".38" stroke-width=".035"/><circle r=".785" fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".02"/><path fill="#000" fill-rule="evenodd" d="M-.48 .61H-.245V.165H.095A.375 .38 0 0 0 .095-.595H-.48ZM-.245-.378H.135V-.055H-.245Z"/></svg>';
  const FORMATS = { short: "Short", long: "Long-form" };

  const isLive = (x) => x.status !== "upcoming";
  const newestFirst = (list) => list.filter(isLive).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const notYet = (list) => list.filter((x) => !isLive(x));

  function formatDate(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" });
  }

  function poster(item, wide) {
    const p = item.poster || { fig: "", line: "", cols: 10, groups: [] };
    const cls = ["poster", wide ? "wide" : "", isLive(item) ? "" : "pending"].join(" ").trim();
    const kinds = { g: 1, b: 1, w: 1, o: 1 };
    const row = (spec) => spec.map(([kind, n]) => blocksHTML(kinds[kind] ? kind : "o", Math.min(Number(n) || 0, 400))).join("");
    return `<div class="${cls}" aria-hidden="true"><div class="poster-in">
      <div><div class="fig">${esc(p.fig)}</div><div class="line">${esc(p.line)}</div></div>
      <div class="blockset">${(p.groups || []).map((g) => `<div class="blocks" style="--cols:${Number(p.cols) || 10}">${row(g)}</div>`).join("")}</div>
    </div></div>`;
  }

  /* ---------- Kinds of content (the same rules Praxis uses) ---------- */
  const isFilm = (v) => v.format === "long";
  const seriesOf = (c, v) => c.series.find((s) => s.id === v.series);
  const isLesson = (c, v) => (seriesOf(c, v) || {}).kind === "course";
  const inSeries = (c, s) => c.videos.filter((v) => v.series === s.id && isLive(v)).sort((a, b) => (a.step || 0) - (b.step || 0));
  const kindOf = (v) => v.label || (isFilm(v) ? "Film" : FORMATS[v.format] || "");

  /* The picture on a card: the video's own YouTube still when it has one,
     otherwise its block poster. */
  const ytId = (v) => (/^[\w-]{6,20}$/.test(v.youtube || "") ? v.youtube : "");
  // YouTube keeps WebP stills, about a third of the size of the JPEGs, under vi_webp.
  const ytStill = (id, file) => `https://i.ytimg.com/${file.endsWith(".webp") ? "vi_webp" : "vi"}/${id}/${file}`;
  function stillImg(id, wide) {
    // Tried in order. A Short with no custom thumbnail has no "oardefault"; "oar2" is a
    // clean vertical frame. The JPEGs are for a browser that cannot show WebP.
    const files = wide ? ["hq720.webp", "hq720.jpg", "hqdefault.jpg"] : ["oardefault.webp", "oar2.webp", "oar2.jpg", "hqdefault.jpg"];
    const [first, ...spare] = files.map((f) => ytStill(id, f));
    return `<img src="${first}" data-alt-src="${spare.join("|")}" alt="" loading="lazy" decoding="async">`;
  }
  function still(v, wide) {
    const id = ytId(v);
    if (!id || !isLive(v)) return poster(v, wide);
    return `<div class="poster still${wide ? " wide" : ""}" aria-hidden="true">
      ${stillImg(id, wide)}
      ${v.length ? `<span class="len">${esc(v.length)}</span>` : ""}</div>`;
  }
  // YouTube answers a missing still with a tiny grey placeholder, not an error.
  function swapStill(img) {
    const spare = ((img.dataset && img.dataset.altSrc) || "").split("|").filter(Boolean);
    if (!spare.length) return;
    const next = spare.shift();
    if (spare.length) img.dataset.altSrc = spare.join("|"); else delete img.dataset.altSrc;
    img.src = next;
  }
  document.addEventListener("load", (e) => {
    const img = e.target;
    if (img.tagName === "IMG" && img.dataset.altSrc && img.naturalWidth <= 120) swapStill(img);
  }, true);
  document.addEventListener("error", (e) => { if (e.target.tagName === "IMG") swapStill(e.target); }, true);

  function videoCard(v) {
    const wide = isFilm(v);
    const inner = `${still(v, wide)}
      <div><h3>${esc(v.title)}</h3>
      <div class="meta"><span>${esc(kindOf(v))}${wide && v.length ? ", " + esc(v.length) : ""}</span><span>${esc(isLive(v) ? formatDate(v.date) : v.stage || "Coming up")}</span></div></div>`;
    const cls = wide ? "card film" : "card";
    return isLive(v)
      ? `<a class="${cls}" href="${URL_BASE}#/library/${encodeURIComponent(v.id)}">${inner}</a>`
      : `<div class="${cls}">${inner}</div>`;
  }

  /* A course or series as one band, linking to its page on Praxis. */
  function seriesBand(c, s) {
    const items = inSeries(c, s);
    const course = s.kind === "course";
    const film = c.videos.find((v) => v.id === s.film && isLive(v));
    const count = course
      ? (s.planned && s.planned > items.length ? `${items.length} of ${s.planned} lessons out` : `${items.length} lessons`)
      : `${items.length} parts${film ? " and a film" : ""}`;
    const href = `${URL_BASE}#/series/${encodeURIComponent(s.id)}`;
    return `<div class="split band">
      <div>
        <p class="kicker">${course ? "Course" : "Series"}<span>${esc(count)}</span></p>
        <h3 class="band-title">${esc(s.title)}</h3>
        ${s.blurb ? `<p class="lede">${esc(s.blurb)}</p>` : ""}
        <div class="actions"><a class="btn primary out" href="${href}">${course ? "Open the course" : "See the series"}</a></div>
      </div>
      <a href="${href}" tabindex="-1" aria-hidden="true">${s.poster ? poster(s, true) : film ? still(film, true) : ""}</a>
    </div>`;
  }

  function pieceCard(p) {
    const inner = `${poster(p, true)}
      <div><h3>${esc(p.title)}</h3>
      ${p.blurb ? `<p>${esc(p.blurb)}</p>` : ""}
      ${isLive(p) ? "" : `<div class="meta">${esc(p.stage || "Coming up")}</div>`}</div>`;
    return isLive(p)
      ? `<a class="piece" href="${URL_BASE}#/interactive/${encodeURIComponent(p.id)}">${inner}</a>`
      : `<div class="piece">${inner}</div>`;
  }

  const tidy = (c) => ({
    videos: (c && c.videos) || [],
    series: (c && c.series) || [],
    interactives: (c && c.interactives) || [],
    tools: (c && c.tools) || [],
  });

  /** Calls back straight away with the saved copy, then again if the
      live Praxis content arrives. */
  function onContent(callback) {
    const saved = JSON.stringify(window.PRAXIS_SNAPSHOT);
    callback(tidy(window.PRAXIS_SNAPSHOT));
    if (!/^https?:$/.test(location.protocol)) return;
    const s = document.createElement("script");
    s.src = URL_BASE + "content.js";
    s.async = true;
    // Draw again only if Praxis has changed since the saved copy was taken.
    s.onload = () => { if (window.PRAXIS && JSON.stringify(window.PRAXIS) !== saved) callback(tidy(window.PRAXIS)); };
    document.head.appendChild(s);
  }

  const lockup = `<div class="by-praxis">${EMBLEM}<b>Praxis</b> <span>by Oakridge</span></div>`;

  return { URL: URL_BASE, EMBLEM, lockup, isLive, newestFirst, notYet, poster, videoCard, pieceCard, seriesBand, isFilm, isLesson, inSeries, onContent };
})();
