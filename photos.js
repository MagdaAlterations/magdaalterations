// Shared photo loader. The home page carousel and the Gallery page both read the "photos" folder
// of the GitHub repo through this file, so the settings below are the only ones to fill in.
//
// SETTINGS: fill these in once.
var GITHUB_USER = "MagdaAlterations";
var GITHUB_REPO = "magdaalterations";
var GITHUB_BRANCH = "main";
var PHOTO_FOLDER = "photos";

(function () {
  // Folder this script lives in, so paths work from any page (including the /es/ pages).
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, "");
  var IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;
  var CACHE_KEY = "magda-photos-v2";

  function fallbackCaption(fileName) {
    var text = fileName
      .replace(/\.[^.]+$/, "")             // remove extension
      .replace(/^featured[-_\s]*/i, "")    // remove the "featured" tag
      .replace(/^\d+[\s._-]*/, "")         // remove a leading order number like "01-"
      .replace(/[-_]+/g, " ")              // dashes and underscores become spaces
      .replace(/\s+/g, " ")
      .trim();
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : T("photo");
  }

  // Optional captions.json: { "file-name.jpg": { "en": "...", "es": "..." } }
  var captionList = {};
  function caption(fileName) {
    var entry = captionList[fileName];
    return (entry && (entry[MagdaLang] || entry.en)) || fallbackCaption(fileName);
  }

  function toPhotos(files) {
    return files
      .filter(function (f) { return f.type === "file" && IMAGE_EXT.test(f.name); })
      .sort(function (a, b) {
        // The "featured" tag doesn't affect gallery order.
        var an = a.name.replace(/^featured[-_\s]*/i, ""), bn = b.name.replace(/^featured[-_\s]*/i, "");
        return an.localeCompare(bn, undefined, { numeric: true });
      })
      .map(function (f) {
        return {
          src: BASE + PHOTO_FOLDER + "/" + encodeURIComponent(f.name),
          caption: caption(f.name),
          featured: /^featured/i.test(f.name)
        };
      });
  }

  function readCache() {
    try {
      var saved = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (saved && Date.now() - saved.time < 60 * 1000) return saved.files;
    } catch (e) {}
    return null;
  }

  function loadCaptions(done) {
    fetch(BASE + "captions.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (c) { captionList = c || {}; done(); })
      .catch(function () { done(); });
  }

  // load(callback): callback receives a list of {src, caption, featured}, or null when there are no photos yet.
  function load(callback) { loadCaptions(function () { loadPhotos(callback); }); }

  // GitHub can keep listing a photo for a few minutes after it is deleted. Before showing anything,
  // check each photo really exists (a 404 means it was deleted) so no empty frame is left behind.
  function onlyExisting(photos, done) {
    if (!photos.length || typeof fetch !== "function") { done(photos); return; }
    var checks = photos.map(function (p) {
      return fetch(p.src, { method: "HEAD" })
        .then(function (r) { return r.status !== 404 && r.status !== 410; })
        .catch(function () { return true; });   // offline or blocked: keep the photo
    });
    Promise.all(checks).then(function (ok) {
      done(photos.filter(function (p, i) { return ok[i]; }));
    });
  }

  function loadPhotos(callback) {
    var original = callback;
    callback = function (list) {
      if (!list) { original(null); return; }
      onlyExisting(list, function (good) { original(good.length ? good : null); });
    };
    if (GITHUB_USER.indexOf("YOUR-") === 0 || GITHUB_REPO.indexOf("YOUR-") === 0) { callback(null); return; }

    var cached = readCache();
    if (cached) { var list = toPhotos(cached); callback(list.length ? list : null); return; }

    var url = "https://api.github.com/repos/" + encodeURIComponent(GITHUB_USER) + "/" +
      encodeURIComponent(GITHUB_REPO) + "/contents/" + PHOTO_FOLDER + "?ref=" + encodeURIComponent(GITHUB_BRANCH);

    fetch(url, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (response) {
        if (!response.ok) throw new Error("status " + response.status);
        return response.json();
      })
      .then(function (items) {
        if (!Array.isArray(items)) throw new Error("unexpected response");
        var slim = items.map(function (f) { return { name: f.name, type: f.type }; });
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), files: slim })); } catch (e) {}
        var photos = toPhotos(slim);
        callback(photos.length ? photos : null);
      })
      .catch(function () { callback(null); });
  }

  window.MagdaPhotos = { load: load, base: BASE };
})();
