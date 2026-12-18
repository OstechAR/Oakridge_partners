/* Loaded in the <head> of every page, before anything else.
   Sets Google's consent defaults to "denied", then loads the Google tag.
   Analytics storage only turns on after the visitor accepts the cookie
   banner (see main.js). */
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied" });
try {
  if (localStorage.getItem("oakridge_cookie_consent") === "accepted") {
    gtag("consent", "update", { analytics_storage: "granted" });
  }
} catch (e) {}
(function () {
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=G-HE2NVQL136";
  document.head.appendChild(s);
})();
gtag("js", new Date());
gtag("config", "G-HE2NVQL136");
