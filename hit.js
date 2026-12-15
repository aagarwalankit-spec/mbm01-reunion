/* mbm01.life visit counter: counts page views per day. No cookies, no IPs, nothing personal is sent. */
(function () {
  try {
    if (window.__mbmHit || navigator.webdriver || /(admin|stats)\.html$/.test(location.pathname) || location.hostname.indexOf("mbm01.life") < 0) return;
    window.__mbmHit = 1;
    var API = "https://script.google.com/macros/s/AKfycby7EIHjCJ053khkkMHN4-gx1mttPKGnQrIkiNw7YXcTFotYF1it1OUQYgCQzlJSMfd9Ng/exec";
    var day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }), u = 1, n = 0, s = "";
    try { var L = localStorage; if (!L.getItem("mbm_v")) { n = 1; L.setItem("mbm_v", "1"); } if (L.getItem("mbm_d") === day) u = 0; else L.setItem("mbm_d", day); } catch (e) {}
    try {
      if (!sessionStorage.getItem("mbm_s")) {
        sessionStorage.setItem("mbm_s", "1");
        var q = new URLSearchParams(location.search), h = "";
        try { h = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
        if (h.indexOf("mbm01.life") < 0) s = q.get("utm_source") || q.get("s") || (h ? h.replace(/^(www|l|lm|m|web|api)\./, "") : "direct");
      }
    } catch (e) {}
    var page = location.pathname.split("/").pop() || "index.html";
    var m = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 1 : 0;
    var url = API + "?action=hit&p=" + encodeURIComponent(page) + "&u=" + u + "&n=" + n + "&m=" + m + (s ? "&s=" + encodeURIComponent(s) : "");
    fetch(url, { mode: "no-cors", keepalive: true }).catch(function () {});
  } catch (e) {}
})();
