// Home page carousel: shows up to 5 photos of Magda's work.
// Photos named "featured-..." in the photos folder are used first; otherwise the first 5 photos are shown.
(function () {
  var root = document.getElementById("carousel");
  if (!root) return;

  var MAX = 5;
  var DELAY = 5000;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var PLACEHOLDERS = ["Bridal gowns", "Quinceañera dresses", "Men's suits", "Sweet sixteen dresses", "Custom designs"]
    .map(function (c) { return { src: null, caption: c }; });

  var track, dotsBox, pauseBtn, slides = [], dots = [], index = 0, timer = null, paused = reduceMotion, userStopped = false;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function build(items) {
    root.textContent = "";
    slides = []; dots = []; index = 0;

    track = el("div", "carousel-track");
    track.tabIndex = 0;
    track.setAttribute("aria-label", "Photos of recent work");

    items.forEach(function (item, i) {
      var figure = el("figure", "slide");
      figure.setAttribute("role", "group");
      figure.setAttribute("aria-roledescription", "slide");
      figure.setAttribute("aria-label", (i + 1) + " of " + items.length);
      var frame = el("div", "arch wide");
      if (item.src) {
        var img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption;
        if (i > 0) img.loading = "lazy";
        frame.appendChild(img);
      } else {
        frame.appendChild(el("div", "ph", "Photo coming soon"));
      }
      figure.appendChild(frame);
      figure.appendChild(el("figcaption", "", item.caption));
      track.appendChild(figure);
      slides.push(figure);
    });

    var controls = el("div", "carousel-controls");
    var prev = el("button", "carousel-btn", "‹");
    prev.type = "button"; prev.setAttribute("aria-label", "Previous photo");
    var next = el("button", "carousel-btn", "›");
    next.type = "button"; next.setAttribute("aria-label", "Next photo");

    dotsBox = el("div", "carousel-dots");
    items.forEach(function (item, i) {
      var dot = el("button", "carousel-dot");
      dot.type = "button";
      dot.setAttribute("aria-label", "Show photo " + (i + 1));
      dot.addEventListener("click", function () { stopAuto(); goTo(i); });
      dotsBox.appendChild(dot);
      dots.push(dot);
    });

    pauseBtn = el("button", "carousel-pause", paused ? "Play" : "Pause");
    pauseBtn.type = "button";
    pauseBtn.setAttribute("aria-label", paused ? "Start automatic slideshow" : "Pause automatic slideshow");

    prev.addEventListener("click", function () { stopAuto(); goTo(index - 1); });
    next.addEventListener("click", function () { stopAuto(); goTo(index + 1); });
    pauseBtn.addEventListener("click", function () {
      if (paused) { paused = false; userStopped = false; setPauseLabel(); start(); }
      else { stopAuto(); }
    });

    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { stopAuto(); goTo(index - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { stopAuto(); goTo(index + 1); e.preventDefault(); }
    });
    var scrollFrame;
    track.addEventListener("scroll", function () {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(function () {
        var i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== index) { index = Math.max(0, Math.min(slides.length - 1, i)); mark(); }
      });
    });
    // Touching or focusing the carousel stops the automatic slideshow.
    track.addEventListener("pointerdown", stopAuto);
    track.addEventListener("focusin", stopAuto);

    controls.appendChild(prev);
    controls.appendChild(dotsBox);
    controls.appendChild(next);

    root.appendChild(track);
    var bar = el("div", "carousel-bar");
    bar.appendChild(controls);
    if (items.length > 1) bar.appendChild(pauseBtn);
    root.appendChild(bar);
    if (items.length < 2) { controls.hidden = true; }
    mark();
  }

  function mark() {
    dots.forEach(function (dot, i) {
      if (i === index) dot.setAttribute("aria-current", "true"); else dot.removeAttribute("aria-current");
    });
  }

  function goTo(i) {
    if (!slides.length) return;
    index = (i + slides.length) % slides.length;
    track.scrollTo({ left: index * track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
    mark();
  }

  function setPauseLabel() {
    if (!pauseBtn) return;
    pauseBtn.textContent = paused ? "Play" : "Pause";
    pauseBtn.setAttribute("aria-label", paused ? "Start automatic slideshow" : "Pause automatic slideshow");
  }

  function start() {
    clearInterval(timer);
    if (paused || slides.length < 2) return;
    timer = setInterval(function () { goTo(index + 1); }, DELAY);
  }

  function stopAuto() {
    paused = true; userStopped = true;
    clearInterval(timer);
    setPauseLabel();
  }

  window.addEventListener("resize", function () {
    if (track) track.scrollTo({ left: index * track.clientWidth, behavior: "auto" });
  });

  // Placeholders first, so the page never looks empty; real photos replace them when the folder has any.
  build(PLACEHOLDERS);

  window.MagdaPhotos.load(function (photos) {
    if (!photos) return;
    var featured = photos.filter(function (p) { return p.featured; });
    var chosen = (featured.length ? featured : photos).slice(0, MAX);
    userStopped = false; paused = reduceMotion;
    build(chosen);
    start();
  });
})();
