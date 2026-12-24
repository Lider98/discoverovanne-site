/* Discover Ovanne: navigation, reveal, launch-notification form */
(function () {
  // Optional collector (e.g. a Google Apps Script web app URL). Empty = email fallback.
  var ENDPOINT = window.OVANNE_NOTIFY_ENDPOINT || "";
  var INBOX = "contact@discoverovanne.com";

  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  document.querySelectorAll("form[data-notify]").forEach(function (form) {
    var msg = form.parentNode.querySelector(".form-msg");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = (form.email.value || "").trim();
      var consent = form.consent && form.consent.checked;
      if (form.company && form.company.value) return; // honeypot
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = "Please enter a valid email address."; return; }
      if (!consent) { msg.textContent = "Please tick the box so we can email you about the launch."; return; }

      if (ENDPOINT) {
        var body = new URLSearchParams({ email: email, source: form.getAttribute("data-notify"), page: location.pathname });
        fetch(ENDPOINT, { method: "POST", mode: "no-cors", body: body })
          .then(function () { msg.textContent = "Thank you. We'll email you once when Ovanne launches."; form.reset(); })
          .catch(function () { mailFallback(email); });
      } else {
        mailFallback(email);
      }
    });

    function mailFallback(email) {
      var subject = "Notify me when Ovanne launches";
      var text = "Please add me to the Ovanne launch notification list.\n\nEmail: " + email + "\n";
      window.location.href = "mailto:" + INBOX + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
      msg.innerHTML = "Your email app should open with a ready-made message. Press send and we'll add you to the list. " +
        "If nothing opens, email <a href=\"mailto:" + INBOX + "?subject=" + encodeURIComponent(subject) + "\">" + INBOX + "</a>.";
    }
  });
})();
