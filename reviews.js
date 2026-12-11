// Home page reviews: shows Google reviews listed in reviews.json.
// The whole section stays hidden until reviews.json contains at least one review.
(function () {
  // Folder of this script, so it works from /es/ and on pages that do not load photos.js.
  var BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^\/]*$/, "") : "";
  var section = document.getElementById("reviews");
  var track = document.getElementById("review-track");
  if (!section || !track) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function stars(count) {
    var n = Math.max(0, Math.min(5, Math.round(Number(count) || 0)));
    var s = el("span", "stars", "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n));
    s.setAttribute("role", "img");
    s.setAttribute("aria-label", T("starsLabel", n));
    return s;
  }

  function setLink(id, url) {
    var a = document.getElementById(id);
    if (!a) return;
    if (url && /^https:\/\//i.test(url)) { a.href = url; a.hidden = false; } else { a.hidden = true; }
  }

  function build(data) {
    var all = (data && Array.isArray(data.reviews)) ? data.reviews.filter(function (r) { return r && r.text; }) : [];
    var mine = all.filter(function (r) { return !r.lang || r.lang === MagdaLang; });
    var list = mine.length ? mine : all;
    if (!list.length) return;

    // Summary line: "5.0 ★★★★★ 48 reviews on Google"
    var summary = document.getElementById("reviews-rating");
    if (summary && data.rating) {
      summary.textContent = "";
      summary.appendChild(el("strong", "", Number(data.rating).toFixed(1)));
      summary.appendChild(stars(data.rating));
      summary.appendChild(el("span", "", data.count ? T("reviewsOnGoogle", data.count) : T("onGoogle")));
      summary.hidden = false;
    }

    track.textContent = "";
    list.forEach(function (r) {
      var card = el("figure", "review");
      if (r.stars) card.appendChild(stars(r.stars)); // stars only when a review lists them
      var quote = el("blockquote", "", r.text);
      card.appendChild(quote);
      var cap = el("figcaption", "");
      cap.appendChild(el("strong", "", r.name || T("googleReviewer")));
      if (r.when) cap.appendChild(el("span", "", r.when));
      card.appendChild(cap);
      track.appendChild(card);
    });

    setLink("reviews-all", data.googleUrl);
    setLink("reviews-write", data.writeReviewUrl);
    section.hidden = false;

    // Arrow buttons appear only when there are more reviews than fit on screen.
    var prev = document.getElementById("reviews-prev");
    var next = document.getElementById("reviews-next");
    function sync() {
      var scrollable = track.scrollWidth > track.clientWidth + 4;
      if (prev) prev.hidden = !scrollable;
      if (next) next.hidden = !scrollable;
    }
    function step(dir) {
      var card = track.querySelector(".review");
      var by = card ? card.getBoundingClientRect().width + 20 : track.clientWidth;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollBy({ left: dir * by, behavior: reduce ? "auto" : "smooth" });
    }
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
    window.addEventListener("resize", sync);
    sync();
  }

  fetch(BASE + "reviews.json", { cache: "no-cache" })
    .then(function (response) { if (!response.ok) throw new Error("no reviews file"); return response.json(); })
    .then(build)
    .catch(function () { /* leave the section hidden */ });
})();
