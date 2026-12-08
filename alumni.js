// MBM '01 · shared batchmate data for the Yearbook, Campus Map and Yaarkut pages.
// Loads the roster, Then & Now cards, slam book, notes and Photo Wall tags once and joins them per person.
window.MBMData = (function () {
  var API = "https://script.google.com/macros/s/AKfycby7EIHjCJ053khkkMHN4-gx1mttPKGnQrIkiNw7YXcTFotYF1it1OUQYgCQzlJSMfd9Ng/exec";
  var BR = { CSE: "Computer Science", ECE: "Electronics & Comm.", EE: "Electrical", Mech: "Mechanical", Civil: "Civil", "P&I": "Production & Industrial", Mining: "Mining" };
  var SHORT = {}; Object.keys(BR).forEach(function (k) { SHORT[BR[k]] = k; });
  var COLORS = { CSE: "#2f6fd6", ECE: "#8a3fd1", EE: "#d98a1a", Mech: "#c2491d", Civil: "#2e8b57", "P&I": "#0f8f8f", Mining: "#6b5b4b" };
  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z]/g, ""); }
  function loose(s) { return String(s || "").toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter(function (w) { return w.length > 1; }).join(""); }
  function lev(a, b) {            // small edit distance for spelling variants ("Lakshaman" / "Lakshman")
    if (Math.abs(a.length - b.length) > 2) return 9; var prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) { var cur = [i]; for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
    return prev[b.length];
  }
  function get(q) { return fetch(API + (q ? "?action=" + q : ""), { cache: "no-store" }).then(function (r) { return r.json(); }).catch(function () { return {}; }); }
  function thumb(id, w) { return "https://drive.google.com/thumbnail?id=" + encodeURIComponent(id) + "&sz=w" + (w || 600); }
  var cache = null;

  function load() {
    if (cache) return cache;
    cache = Promise.all([get("roster"), get(""), get("slam"), get("wall")]).then(function (r) {
      var roster = (r[0] && r[0].roster) || [], entries = (r[1] && r[1].entries) || [], slam = r[2] || {}, wall = r[3] || {};
      var people = [], byKey = {}, byLoose = {};
      roster.forEach(function (x) {
        var p = { n: x.n, b: x.b, branch: BR[x.b] || x.b, color: COLORS[x.b] || "#555", paid: !!x.p, memory: !!x.m, entry: null, slam: null, notes: [], tags: [], friends: {} };
        people.push(p); byKey[norm(x.n)] = p; byLoose[loose(x.n)] = p;
      });
      function find(name) {
        var k = norm(name); if (!k) return null;
        if (byKey[k]) return byKey[k];
        var l = loose(name); if (l.length >= 6 && byLoose[l]) return byLoose[l];
        if (k.length >= 6) for (var i = 0; i < people.length; i++) { var pk = norm(people[i].n); if (pk.indexOf(k) === 0 || k.indexOf(pk) === 0) return people[i]; }
        if (k.length >= 9) { var best = null, bd = 3; people.forEach(function (q) { var d = lev(k, norm(q.n)); if (d < bd) { bd = d; best = q; } }); if (best) return best; }
        return null;
      }
      entries.forEach(function (e) { var p = find(e.name); if (p) p.entry = e; });
      (slam.profiles || []).forEach(function (s) { var p = find(s.n); if (p) p.slam = s.a || {}; });
      var notes = slam.notes || [];
      notes.forEach(function (n) { var p = find(n.to); if (p) p.notes.push(n); });
      var photos = (wall.photos || []).filter(function (x) { return !x.video; }), byId = {};
      photos.forEach(function (x) { byId[x.id] = x; x.people = []; });
      (wall.tags || []).forEach(function (t) {
        var ph = byId[t.photo], p = find(t.name); if (!ph || !p) return;
        if (ph.people.indexOf(p) < 0) ph.people.push(p);
        p.tags.push({ photo: ph.photo, id: ph.id, x: t.x, y: t.y, rot: ph.rot });
      });
      photos.forEach(function (ph) {
        ph.people.forEach(function (a) { ph.people.forEach(function (b) { if (a !== b) a.friends[b.n] = (a.friends[b.n] || 0) + 1; }); });
      });
      return { people: people, find: find, photos: photos, notes: notes, stats: (r[0] && r[0].stats) || {} };
    });
    return cache;
  }

  // a round face for a person: Then&Now "now" photo, else a crop around their Photo Wall tag, else initials
  function face(p, size, prefer) {
    var d = document.createElement("div"); d.className = "mbm-face";
    d.style.cssText = "width:" + size + "px;height:" + size + "px;border-radius:50%;overflow:hidden;flex:none;background:" + p.color + ";display:flex;align-items:center;justify-content:center;color:#fff;font:800 " + Math.round(size * .36) + "px/1 Figtree,system-ui,sans-serif;background-repeat:no-repeat";
    var id = p.entry && (prefer === "then" ? (p.entry.then || p.entry.now) : (p.entry.now || p.entry.then));
    if (id) { d.style.backgroundImage = "url(" + thumb(id, 300) + ")"; d.style.backgroundSize = "cover"; d.style.backgroundPosition = "center 25%"; return d; }
    var t = p.tags.filter(function (x) { return !x.rot; })[0];
    if (t) {
      var im = new Image(); im.referrerPolicy = "no-referrer";
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(5, Math.max(2, w / 150));              // zoom: face ~1/3 of the photo width
        var bw = size * k, bh = bw * h / w, cx = t.x * bw, cy = t.y * bh;
        var x = Math.max(0, Math.min(bw - size, cx - size / 2)), y = Math.max(0, Math.min(bh - size, cy - size * .45));
        d.style.backgroundImage = "url(" + im.src + ")"; d.style.backgroundSize = bw + "px " + bh + "px"; d.style.backgroundPosition = (-x) + "px " + (-y) + "px"; d.textContent = "";
      };
      im.src = thumb(t.photo, 900);
    }
    d.textContent = p.n.split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).slice(0, 2).join("").toUpperCase();
    return d;
  }

  function post(body) {
    return MBMAuth.ensure().then(function (a) {
      body.code = "MBM2001"; body.me = a.me; body.pin = a.pin;
      return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }).then(function (r) { return r.json(); })
        .then(function (d) { if (!d.ok && (d.error === "auth" || d.error === "locked")) MBMAuth.clear(); return d; });
    });
  }
  function err(d) {
    return { auth: "Please confirm it's you again.", locked: "Too many tries. Wait 30 minutes.", limit: "You've hit the limit for this one. Leave some room for others!", self: "That's you! Pick someone else.", text: "Write something first.", name: "Pick a name from the list." }[d && d.error] || "Something went wrong. Please try again.";
  }
  return { load: load, face: face, thumb: thumb, post: post, err: err, get: get, norm: norm, BR: BR, SHORT: SHORT, COLORS: COLORS, API: API };
})();
