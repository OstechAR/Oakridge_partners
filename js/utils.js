/* Shared helpers. No dependencies, loaded on every page. */

/** Escape text before putting it into HTML. */
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getQueryParameter(name) {
  return new URLSearchParams(window.location.search).get(name);
}

/** "a", "a and b", "a, b and c" */
function joinList(items) {
  if (items.length < 3) return items.join(" and ");
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

/** n blocks of one kind: 'g' gold, 'b' blue, 'w' white, 'o' outline. */
function blocksHTML(kind, n) {
  return Array.from({ length: n }, () => `<i class="blk ${kind}"></i>`).join("");
}

/** Fetch and parse a JSON file from /data. Returns null on failure.
    The page stays hidden (see the line in each page's <head>) until every file
    asked for while it loads has arrived and been drawn. */
async function loadJSON(path) {
  window.pageWaits = (window.pageWaits || 0) + 1;
  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`${path} responded with ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`Oakridge: could not load ${path}`, err);
    return null;
  } finally {
    window.pageWaits -= 1;
    // After a pause, so the code that asked for the file has drawn it first.
    if (!window.pageWaits && window.pageBuilt) setTimeout(() => { if (!window.pageWaits) window.pageBuilt(); }, 0);
  }
}
