// Gallery page: 3 x 3 grid with pages, filled from the "photos" folder (see photos.js).
// Click a photo to see it larger.
(function () {
  var grid = document.getElementById("gallery");
  if (!grid) return;

  var intro = document.getElementById("gallery-intro");
  var pager = document.getElementById("pager");
  var PER_PAGE = 9;
  var photos = [];
  var page = 1;

  var dialog = document.getElementById("lightbox");
  var dialogImg = dialog && dialog.querySelector("img");
  var dialogCap = dialog && dialog.querySelector(".lightbox-caption");
  var current = 0;
  var opener = null;

  function pageCount() { return Math.max(1, Math.ceil(photos.length / PER_PAGE)); }

  function pageFromHash() {
    var m = /^#page-(\d+)$/.exec(location.hash);
    var n = m ? parseInt(m[1], 10) : 1;
    return Math.min(Math.max(n, 1), pageCount());
  }

  function renderGrid() {
    grid.textContent = "";
    var start = (page - 1) * PER_PAGE;
    photos.slice(start, start + PER_PAGE).forEach(function (photo, i) {
      var figure = document.createElement("figure");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "thumb";
      button.setAttribute("aria-label", "View larger: " + photo.caption);
      var frame = document.createElement("div");
      frame.className = "arch";
      var img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption;
      img.loading = "lazy";
      img.decoding = "async";
      frame.appendChild(img);
      button.appendChild(frame);
      button.addEventListener("click", function () { openLightbox(start + i, button); });
      var cap = document.createElement("figcaption");
      cap.textContent = photo.caption;
      figure.appendChild(button);
      figure.appendChild(cap);
      grid.appendChild(figure);
    });
  }

  function renderPager() {
    pager.textContent = "";
    var total = pageCount();
    if (total < 2) { pager.hidden = true; return; }
    pager.hidden = false;

    function item(label, target, aria, disabled, isCurrent) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "page-btn";
      b.textContent = label;
      b.setAttribute("aria-label", aria);
      if (isCurrent) b.setAttribute("aria-current", "page");
      if (disabled) b.disabled = true;
      b.addEventListener("click", function () { location.hash = "page-" + target; });
      pager.appendChild(b);
    }
    item("Previous", page - 1, "Previous page", page === 1, false);
    for (var n = 1; n <= total; n++) item(String(n), n, "Page " + n, false, n === page);
    item("Next", page + 1, "Next page", page === total, false);
  }

  function show(scroll) {
    page = pageFromHash();
    renderGrid();
    renderPager();
    if (scroll) grid.scrollIntoView({ block: "start", behavior: "auto" });
  }

  /* ----- Larger view ----- */
  function setLightbox(i) {
    current = (i + photos.length) % photos.length;
    dialogImg.src = photos[current].src;
    dialogImg.alt = photos[current].caption;
    dialogCap.textContent = photos[current].caption;
  }
  function openLightbox(i, from) {
    if (!dialog || typeof dialog.showModal !== "function") return;
    opener = from;
    setLightbox(i);
    dialog.showModal();
  }
  if (dialog) {
    dialog.querySelector(".lightbox-close").addEventListener("click", function () { dialog.close(); });
    dialog.querySelector(".lightbox-prev").addEventListener("click", function () { setLightbox(current - 1); });
    dialog.querySelector(".lightbox-next").addEventListener("click", function () { setLightbox(current + 1); });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") setLightbox(current - 1);
      if (e.key === "ArrowRight") setLightbox(current + 1);
    });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", function () { if (opener) opener.focus(); });
  }

  window.addEventListener("hashchange", function () { if (photos.length) show(true); });

  window.MagdaPhotos.load(function (list) {
    if (!list) return; // keep the placeholder tiles
    photos = list;
    if (intro) intro.textContent = "A look at recent work. Tap a photo to see it larger.";
    show(false);
  });
})();
