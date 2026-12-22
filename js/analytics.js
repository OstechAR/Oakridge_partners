/* Loaded in the <head> of every page, before anything else.
   Google Analytics, and anything registered with onConsent (the Impact
   affiliate tag on the home and About pages), is only fetched once the
   visitor has accepted the cookie banner (see main.js). Until then nothing
   is requested from either and no tracking cookies are set, as the privacy
   policy says. */
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied" });

window.OakridgeAnalytics = {
  loaded: false,
  /** Fetches the Google tag. Safe to call more than once. */
  waiting: [],
  /** Runs a function once the visitor has accepted cookies (straight away
      if they already have). Used for anything else that tracks. */
  onConsent: function (fn) {
    if (this.loaded) fn(); else this.waiting.push(fn);
  },
  load: function () {
    if (this.loaded) return;
    this.loaded = true;
    this.waiting.splice(0).forEach(function (fn) { try { fn(); } catch (e) {} });
    gtag("consent", "update", { analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", "G-HE2NVQL136");
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=G-HE2NVQL136";
    document.head.appendChild(s);
  },
};

try {
  if (localStorage.getItem("oakridge_cookie_consent") === "accepted") window.OakridgeAnalytics.load();
} catch (e) {}
