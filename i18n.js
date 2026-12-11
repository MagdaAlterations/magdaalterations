// Text used by the scripts, in English and Spanish.
// The page's <html lang="..."> decides which language is used.
(function () {
  var lang = (document.documentElement.lang || "en").slice(0, 2) === "es" ? "es" : "en";

  var S = {
    en: {
      photoSoon: "Photo coming soon",
      photo: "Photo",
      // carousel
      carouselPlaceholders: ["Bridal gowns", "Quinceañera dresses", "Men's suits", "Sweet sixteen dresses", "Custom designs"],
      carouselTrack: "Photos of recent work",
      slide: "slide",
      slideOf: function (a) { return a.i + " of " + a.n; },
      prevPhoto: "Previous photo",
      nextPhoto: "Next photo",
      showPhoto: function (n) { return "Show photo " + n; },
      pause: "Pause",
      play: "Play",
      pauseLabel: "Pause automatic slideshow",
      playLabel: "Start automatic slideshow",
      // gallery
      galleryIntro: "A look at recent work. Tap a photo to see it larger.",
      viewLarger: "View larger: ",
      prevPage: "Previous page",
      nextPage: "Next page",
      previous: "Previous",
      next: "Next",
      pageN: function (n) { return "Page " + n; },
      // reviews
      starsLabel: function (n) { return n + " out of 5 stars"; },
      reviewsOnGoogle: function (n) { return n + " reviews on Google"; },
      onGoogle: "on Google",
      googleReviewer: "Google reviewer",
      // form
      sending: "Sending your request...",
      sent: "Thank you! Your request was sent. We'll be in touch soon.",
      sendFailed: "Your request didn't send. Please try again, or call or email us directly."
    },
    es: {
      photoSoon: "Foto próximamente",
      photo: "Foto",
      carouselPlaceholders: ["Vestidos de novia", "Vestidos de quinceañera", "Trajes para hombre", "Vestidos de sweet sixteen", "Diseños a la medida"],
      carouselTrack: "Fotos de trabajos recientes",
      slide: "diapositiva",
      slideOf: function (a) { return a.i + " de " + a.n; },
      prevPhoto: "Foto anterior",
      nextPhoto: "Foto siguiente",
      showPhoto: function (n) { return "Mostrar foto " + n; },
      pause: "Pausar",
      play: "Reproducir",
      pauseLabel: "Pausar la presentación automática",
      playLabel: "Iniciar la presentación automática",
      galleryIntro: "Un vistazo a trabajos recientes. Toque una foto para verla más grande.",
      viewLarger: "Ver más grande: ",
      prevPage: "Página anterior",
      nextPage: "Página siguiente",
      previous: "Anterior",
      next: "Siguiente",
      pageN: function (n) { return "Página " + n; },
      starsLabel: function (n) { return n + " de 5 estrellas"; },
      reviewsOnGoogle: function (n) { return n + " reseñas en Google"; },
      onGoogle: "en Google",
      googleReviewer: "Cliente de Google",
      sending: "Enviando su solicitud...",
      sent: "¡Gracias! Su solicitud fue enviada. Nos comunicaremos pronto.",
      sendFailed: "No se pudo enviar su solicitud. Intente de nuevo, o llámenos o escríbanos directamente."
    }
  };

  window.MagdaLang = lang;
  window.T = function (key, arg) {
    var value = (S[lang] && S[lang][key] !== undefined) ? S[lang][key] : S.en[key];
    return typeof value === "function" ? value(arg) : value;
  };
})();
