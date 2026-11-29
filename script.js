const toggle = document.querySelector(".menu-toggle");
const links = document.querySelector(".nav-links");
if (toggle && links) toggle.addEventListener("click", () => links.classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));
document.getElementById("year").textContent = new Date().getFullYear();

// Contact form: opens the visitor's email app with the message pre-filled.
// To receive messages directly instead, see README.txt (Formspree option).
const form = document.getElementById("cf");
if (form) {
  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(form);
    const subject = encodeURIComponent("Portfolio message from " + d.get("name"));
    const body = encodeURIComponent(d.get("message") + "\n\nFrom: " + d.get("email"));
    location.href = "mailto:nprathyush37@gmail.com?subject=" + subject + "&body=" + body;
    document.getElementById("cs").textContent = "Opening your email app…";
  });
}
