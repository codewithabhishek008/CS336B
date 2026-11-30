(() => {
  const body = document.body;
  const themeToggle = document.getElementById("theme-toggle");
  const progress = document.getElementById("reading-progress");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = document.querySelector(".slide-dots");
  let activeSlide = 0;

  function applyTheme(isDark) {
    body.classList.toggle("dark", isDark);
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
      themeToggle.innerHTML = `${isDark ? "☀" : "☾"} <span>Theme</span>`;
    }
  }

  try {
    applyTheme(localStorage.getItem("sealed-page-theme") === "dark");
  } catch {
    applyTheme(false);
  }

  themeToggle?.addEventListener("click", () => {
    const isDark = !body.classList.contains("dark");
    applyTheme(isDark);
    try {
      localStorage.setItem("sealed-page-theme", isDark ? "dark" : "light");
    } catch {
      themeToggle.setAttribute("title", "Theme changed for this page view; browser storage is unavailable.");
    }
  });

  document.querySelectorAll("pre.code-block").forEach((pre) => {
    const button = document.createElement("button");
    button.className = "copy-code";
    button.type = "button";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy code example");
    pre.classList.add("copyable");
    pre.append(button);
  });

  document.addEventListener("click", async (event) => {
    const button = event.target.closest(".copy-code");
    if (!button) return;
    const code = button.parentElement.querySelector("code");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(code.innerText);
      button.textContent = "Copied";
      button.setAttribute("aria-label", "Code copied");
      window.setTimeout(() => {
        button.textContent = "Copy";
        button.setAttribute("aria-label", "Copy code example");
      }, 1400);
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = "Selected";
      button.setAttribute("aria-label", "Code selected; copy it with your keyboard");
      window.setTimeout(() => {
        button.textContent = "Copy";
        button.setAttribute("aria-label", "Copy code example");
      }, 1800);
    }
  });

  function showSlide(index) {
    if (!slides.length || !dots) return;
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === activeSlide;
      slide.classList.toggle("active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    Array.from(dots.children).forEach((dot, dotIndex) => {
      const active = dotIndex === activeSlide;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-current", active ? "step" : "false");
    });
  }

  if (slides.length && dots) {
    slides.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Show slide ${index + 1} of ${slides.length}`);
      dot.addEventListener("click", () => showSlide(index));
      dots.append(dot);
    });
    document.getElementById("previous-slide")?.addEventListener("click", () => showSlide(activeSlide - 1));
    document.getElementById("next-slide")?.addEventListener("click", () => showSlide(activeSlide + 1));
    document.getElementById("slideshow")?.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") showSlide(activeSlide - 1);
      if (event.key === "ArrowRight") showSlide(activeSlide + 1);
    });
    showSlide(0);
  }

  function updateProgress() {
    if (!progress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();
})();
