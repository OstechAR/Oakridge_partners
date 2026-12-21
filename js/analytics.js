/* Loaded in the <head> of every page, before anything else.
   Google Analytics is only fetched once the visitor has accepted the
   cookie banner (see main.js). Until then nothing is requested from
   Google and no analytics cookies are set, as the privacy policy says. */
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied" });

window.OakridgeAnalytics = {
  loaded: false,
  /** Fetches the Google tag. Safe to call more than once. */
  load: function () {
    if (this.loaded) return;
    this.loaded = true;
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
