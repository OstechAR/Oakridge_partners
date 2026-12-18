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

/** Fetch and parse a JSON file from /data. Returns null on failure. */
async function loadJSON(path) {
  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`${path} responded with ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`Oakridge: could not load ${path}`, err);
    return null;
  }
}
