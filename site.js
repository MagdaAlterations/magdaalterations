// Footer year
var yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Quote form: send in the background and show a message on the page
var form = document.getElementById("quote-form");
if (form) {
  var statusEl = document.getElementById("form-status");
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var button = form.querySelector("button[type=submit]");
    button.disabled = true;
    statusEl.className = "form-status";
    statusEl.textContent = T("sending");

    fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (data.success) {
          form.reset();
          statusEl.className = "form-status ok";
          statusEl.textContent = T("sent");
        } else {
          throw new Error(data.message || "Send failed");
        }
      })
      .catch(function () {
        statusEl.className = "form-status err";
        statusEl.textContent = T("sendFailed");
      })
      .finally(function () { button.disabled = false; });
  });
}

// Language: remember an explicit choice, and gently offer Spanish to visitors whose browser is set to Spanish.
(function () {
  var toggle = document.querySelector(".lang-switch a");
  if (!toggle) return;
  var target = toggle.getAttribute("hreflang") === "es" ? "es" : "en";
  toggle.addEventListener("click", function () { try { localStorage.setItem("magda-lang", target); } catch (e) {} });

  if (document.documentElement.lang !== "en") return;
  var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
  if (!langs.some(function (l) { return /^es/i.test(l); })) return;
  try { if (localStorage.getItem("magda-lang")) return; } catch (e) {}

  var bar = document.createElement("div");
  bar.className = "lang-banner";
  bar.setAttribute("role", "region");
  bar.setAttribute("lang", "es");
  bar.setAttribute("aria-label", "Idioma");
  var text = document.createElement("span");
  text.textContent = "¿Prefiere leer este sitio en español?";
  var go = document.createElement("a");
  go.className = "btn";
  go.href = toggle.href;
  go.textContent = "Ver en español";
  go.addEventListener("click", function () { try { localStorage.setItem("magda-lang", "es"); } catch (e) {} });
  var close = document.createElement("button");
  close.type = "button";
  close.className = "lang-close";
  close.setAttribute("aria-label", "Cerrar");
  close.textContent = "×";
  close.addEventListener("click", function () { try { localStorage.setItem("magda-lang", "en"); } catch (e) {} bar.remove(); });
  bar.appendChild(text); bar.appendChild(go); bar.appendChild(close);
  document.body.insertBefore(bar, document.body.firstChild);
})();
