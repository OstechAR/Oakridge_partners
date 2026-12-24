/* Runs on every page: builds the site bar and footer (so they can't drift
   apart between pages), and shows the cookie banner. To change the menu,
   edit NAV below — nowhere else. */

(function () {
  // 404.html can be served from any address, so it sets data-root="/".
  const ROOT = document.documentElement.dataset.root || "";
  const PRAXIS_HOME = "https://praxis.oakridgepartners.ca/";

  const NAV = [
    { href: "learn.html", label: "Learn", also: ["guide.html"] },
    { href: "about.html", label: "About", minor: true },
  ];
  const CTA = { href: "questionnaire.html", label: "Get matched", also: ["results.html"] };
  const LEGAL = [
    { href: "disclosure.html", label: "Disclosure" },
    { href: "privacy.html", label: "Privacy policy" },
  ];

  const MARK = '<span class="mark" aria-hidden="true"><i class="g"></i><i class="b"></i><i class="w"></i></span>';
  const brand = `<a class="brand" href="${ROOT}index.html" aria-label="Oakridge Partners, home">${MARK}<b>Oakridge</b> <span class="sub">Partners</span></a>`;

  const here = window.location.pathname.split("/").pop() || "index.html";
  const isHere = (item) => item.href === here || (item.also || []).includes(here);
  const current = (item) => (isHere(item) ? ' aria-current="page"' : "");

  const header = document.querySelector("[data-site-header]");
  if (header) {
    header.innerHTML = `
      <a class="skip" href="#main">Skip to content</a>
      <div class="wrap bar-inner">
        ${brand}
        <nav class="site-nav" aria-label="Site">
          ${NAV.map((n) => `<a href="${ROOT}${n.href}"${n.minor ? ' class="minor"' : ""}${current(n)}>${n.label}</a>`).join("")}
          <a class="cta" href="${ROOT}${CTA.href}">${here === "results.html" ? "Retake" : CTA.label}</a>
        </nav>
      </div>`;
  }

  const footer = document.querySelector("[data-site-footer]");
  if (footer) {
    footer.innerHTML = `
      <div class="wrap foot-inner">
        ${brand}
        <nav aria-label="Footer">
          <a href="${ROOT}${CTA.href}">${CTA.label}</a>
          ${[...NAV, ...LEGAL].map((n) => `<a href="${ROOT}${n.href}">${n.label}</a>`).join("")}
          <a class="out" href="${PRAXIS_HOME}">Praxis</a>
        </nav>
        <p>Oakridge Partners helps you compare financial products, and may earn a commission from some links. We are not a bank, lender, insurer or licensed financial advisor, and nothing on this site is personalized financial advice. Always read a product’s full terms before applying.</p>
        <p>© ${new Date().getFullYear()} Oakridge Partners</p>
      </div>`;
  }

  /* ---------- Cookie consent ----------
     Shows once, remembers the choice in localStorage, and updates Google's
     Consent Mode so analytics only turns on after an explicit accept. */
  const KEY = "oakridge_cookie_consent";
  const saved = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };

  const banner = document.createElement("div");
  banner.className = "cookie-banner";
  banner.setAttribute("role", "region");
  banner.setAttribute("aria-label", "Cookie preferences");
  banner.innerHTML = `
    <div class="cookie-banner-inner">
      <p>We use analytics and affiliate-tracking cookies to understand how visitors use this site and to credit referrals. Nothing is used to sell your data. See the <a href="${ROOT}privacy.html">privacy policy</a>.</p>
      <div class="actions">
        <button type="button" class="btn" data-consent="declined">Decline</button>
        <button type="button" class="btn primary" data-consent="accepted">Accept</button>
      </div>
    </div>`;
  document.body.appendChild(banner);
  banner.addEventListener("click", (e) => {
    const choice = e.target.closest("[data-consent]");
    if (!choice) return;
    const value = choice.dataset.consent;
    save(value);
    // Accepting fetches Google Analytics; declining (or changing your mind)
    // turns its storage off for anything already loaded.
    if (value === "accepted" && window.OakridgeAnalytics) window.OakridgeAnalytics.load();
    else if (typeof gtag === "function") gtag("consent", "update", { analytics_storage: "denied" });
    banner.classList.remove("visible");
  });
  if (!saved()) banner.classList.add("visible");

  // Lets a "Manage cookie preferences" button reopen the banner.
  window.OakridgeConsent = { open: () => banner.classList.add("visible"), current: saved };
})();
