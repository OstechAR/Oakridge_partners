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

  function videoCard(v) {
    const inner = `${poster(v, false)}
      <div><h3>${esc(v.title)}</h3>
      <div class="meta"><span>${esc(FORMATS[v.format] || "")}</span><span>${esc(isLive(v) ? formatDate(v.date) : v.stage || "Coming up")}</span></div></div>`;
    return isLive(v)
      ? `<a class="card" href="${URL_BASE}#/library/${encodeURIComponent(v.id)}">${inner}</a>`
      : `<div class="card">${inner}</div>`;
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
    interactives: (c && c.interactives) || [],
    tools: (c && c.tools) || [],
  });

  /** Calls back straight away with the saved copy, then again if the
      live Praxis content arrives. */
  function onContent(callback) {
    callback(tidy(window.PRAXIS_SNAPSHOT));
    if (!/^https?:$/.test(location.protocol)) return;
    const s = document.createElement("script");
    s.src = URL_BASE + "content.js";
    s.async = true;
    s.onload = () => { if (window.PRAXIS) callback(tidy(window.PRAXIS)); };
    document.head.appendChild(s);
  }

  const lockup = `<div class="by-praxis">${EMBLEM}<b>Praxis</b><span>by Oakridge</span></div>`;

  return { URL: URL_BASE, EMBLEM, lockup, isLive, newestFirst, notYet, poster, videoCard, pieceCard, onContent };
})();
