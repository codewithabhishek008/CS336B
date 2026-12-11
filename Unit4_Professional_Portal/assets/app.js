function toggleTheme() {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "true" : "false");
  updateThemeButton();
}

function updateThemeButton() {
  const button = document.querySelector(".theme-toggle");
  if (button) {
    const dark = document.body.classList.contains("dark");
    button.setAttribute("aria-pressed", String(dark));
  }
}

function copyCode(id) {
  const element = document.getElementById(id);
  if (!element) return;
  navigator.clipboard.writeText(element.innerText).then(() => {
    const button = document.querySelector(`[onclick*="${id}"]`);
    if (button) {
      button.textContent = "Copied";
      setTimeout(() => { button.textContent = "Copy Code"; }, 1200);
    }
  });
}

function searchTopics() {
  const input = document.getElementById("search");
  const status = document.getElementById("search-status");
  const empty = document.getElementById("no-topics");
  if (!input) return;

  const query = input.value.trim().toLowerCase();
  let count = 0;
  document.querySelectorAll(".topic-card").forEach(card => {
    const matches = card.innerText.toLowerCase().includes(query);
    card.style.display = matches ? "" : "none";
    if (matches) count++;
  });
  if (status) status.textContent = query ? `Showing ${count} matching topic${count === 1 ? "" : "s"}.` : "Showing all 13 topics.";
  if (empty) empty.hidden = count !== 0;
}

window.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("theme") === "true") document.body.classList.add("dark");
  updateThemeButton();

  document.querySelectorAll(".complete").forEach(checkbox => {
    const key = checkbox.dataset.key;
    checkbox.checked = localStorage.getItem(key) === "1";
    checkbox.addEventListener("change", () => {
      localStorage.setItem(key, checkbox.checked ? "1" : "0");
    });
  });
});
