(() => {
  const progress = document.getElementById("reading-progress");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = document.querySelector(".slide-dots");
  const challengeIds = ["default", "chain", "parent", "spring"];
  const storageKey = "java-constructors-quest-v1";
  const questAnnouncement = document.getElementById("quest-announcement");
  const questState = { completed: [] };
  let canPersist = true;
  let activeSlide = 0;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (Array.isArray(saved.completed)) {
      questState.completed = challengeIds.filter((id) => saved.completed.includes(id));
    }
  } catch {
    canPersist = false;
    if (questAnnouncement) {
      questAnnouncement.textContent = "Saved progress could not be read. You can still play this session.";
    }
  }

  function unlockedBadges() {
    return {
      first: questState.completed.length > 0,
      chain: questState.completed.includes("chain"),
      parent: questState.completed.includes("parent"),
      spring: questState.completed.includes("spring"),
      master: questState.completed.length === challengeIds.length,
    };
  }

  function updateQuestDisplay() {
    const completedCount = questState.completed.length;
    const xp = completedCount * 10;
    const progressBar = document.getElementById("quest-progress-bar");
    const xpDisplay = document.getElementById("quest-xp");
    const countDisplay = document.getElementById("quest-count");

    if (progressBar) {
      progressBar.value = completedCount;
      progressBar.setAttribute("aria-valuetext", `${completedCount} of ${challengeIds.length} checkpoints complete`);
    }
    if (xpDisplay) xpDisplay.textContent = `${xp} XP`;
    if (countDisplay) countDisplay.textContent = `${completedCount} / ${challengeIds.length} checkpoints`;

    const badges = unlockedBadges();
    document.querySelectorAll(".quest-badge").forEach((badge) => {
      const unlocked = Boolean(badges[badge.dataset.badge]);
      badge.classList.toggle("unlocked", unlocked);
      badge.setAttribute("aria-label", `${badge.querySelector("strong").textContent}: ${unlocked ? "unlocked" : "locked"}`);
      const status = badge.querySelector("small");
      if (status) status.textContent = unlocked ? "Unlocked" : status.dataset.lockedText || status.textContent;
    });

    document.querySelectorAll(".challenge-card").forEach((card) => {
      if (!questState.completed.includes(card.dataset.challenge)) return;
      card.classList.add("is-correct");
      card.querySelectorAll('input[type="radio"]').forEach((input) => {
        input.checked = input.value === card.dataset.answer;
        input.disabled = true;
      });
      card.querySelector(".challenge-submit").disabled = true;
      card.querySelector(".challenge-submit").textContent = "Completed";
      card.querySelector(".challenge-feedback").textContent = "Checkpoint complete · 10 XP earned.";
    });
  }

  document.querySelectorAll(".quest-badge small").forEach((status) => {
    status.dataset.lockedText = status.textContent;
  });
  updateQuestDisplay();

  document.querySelectorAll(".challenge-card").forEach((card) => {
    card.addEventListener("change", (event) => {
      if (event.target.matches('input[type="radio"]')) {
        card.classList.remove("is-incorrect");
      }
    });

    card.addEventListener("submit", (event) => {
      event.preventDefault();
      const selected = card.querySelector('input[type="radio"]:checked');
      const feedback = card.querySelector(".challenge-feedback");
      if (!selected) {
        feedback.textContent = "Choose an answer before checking.";
        return;
      }

      if (selected.value !== card.dataset.answer) {
        card.classList.add("is-incorrect");
        feedback.textContent = card.dataset.challenge === "default"
          ? "Not quite. Hint: declaring even one constructor changes what the compiler generates."
          : card.dataset.challenge === "chain"
            ? "Not quite. Hint: this form of chaining stays inside one class."
            : card.dataset.challenge === "parent"
              ? "Not quite. Hint: the omitted call has no arguments."
              : "Not quite. Hint: modern Spring can infer the single injection point.";
        return;
      }

      const previousBadges = unlockedBadges();
      questState.completed.push(card.dataset.challenge);
      updateQuestDisplay();
      if (canPersist) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(questState));
        } catch {
          canPersist = false;
        }
      }

      const newlyUnlocked = Object.entries(unlockedBadges())
        .filter(([name, unlocked]) => unlocked && !previousBadges[name])
        .map(([name]) => name);
      const badgeMessages = {
        first: "First Build badge unlocked.",
        chain: "Chain Master badge unlocked.",
        parent: "Parent First badge unlocked.",
        spring: "Injection Ready badge unlocked.",
        master: "Constructor Pro badge unlocked.",
      };
      const newBadgeMessage = newlyUnlocked.map((name) => badgeMessages[name]).join(" ");
      feedback.textContent = `Correct! +10 XP. ${newBadgeMessage}`.trim();
      if (questAnnouncement) {
        questAnnouncement.textContent = canPersist
          ? `Checkpoint complete. ${document.getElementById("quest-xp").textContent} earned so far. ${newBadgeMessage}`.trim()
          : "Checkpoint complete for this session, but browser storage is unavailable; progress may not persist.";
      }
    });
  });

  document.querySelectorAll("pre code").forEach((code) => {
    const pre = code.closest("pre");
    if (!pre) return;

    pre.classList.add("copyable");
    const button = document.createElement("button");
    button.className = "copy-code";
    button.type = "button";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy code example");
    pre.append(button);
  });

  document.addEventListener("click", async (event) => {
    const button = event.target.closest?.(".copy-code");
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
      const isActive = slideIndex === activeSlide;
      slide.classList.toggle("active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });
    Array.from(dots.children).forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeSlide;
      dot.classList.toggle("active", isActive);
      dot.setAttribute("aria-current", isActive ? "step" : "false");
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

  document.querySelectorAll(".table-focus").forEach((button) => {
    button.addEventListener("click", () => {
      const table = document.getElementById(button.dataset.table);
      const column = button.dataset.column;
      if (!table || !column) return;

      const wasActive = button.getAttribute("aria-pressed") === "true";
      table.classList.remove("focus-column-1", "focus-column-2");
      table.parentElement.querySelectorAll(".table-focus").forEach((control) => {
        control.setAttribute("aria-pressed", "false");
      });

      if (!wasActive) {
        table.classList.add(`focus-column-${column}`);
        button.setAttribute("aria-pressed", "true");
      }
    });
  });

  function updateProgress() {
    if (!progress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();
})();
