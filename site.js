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
    statusEl.textContent = "Sending your request...";

    fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (data.success) {
          form.reset();
          statusEl.className = "form-status ok";
          statusEl.textContent = "Thank you! Your request was sent. We'll be in touch soon.";
        } else {
          throw new Error(data.message || "Send failed");
        }
      })
      .catch(function () {
        statusEl.className = "form-status err";
        statusEl.textContent = "Your request didn't send. Please try again, or call or email us directly.";
      })
      .finally(function () { button.disabled = false; });
  });
}
