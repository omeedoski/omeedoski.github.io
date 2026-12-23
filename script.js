document.addEventListener("DOMContentLoaded", () => {
  // Keep footer copyright year up to date automatically
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Smooth fade-in animation for portfolio sections
  const sections = document.querySelectorAll("section");
  sections.forEach((section, index) => {
    setTimeout(() => {
      section.classList.add("visible");
    }, 100 * (index + 1));
  });
});
