(() => {
  const init = () => {
    const topicCards = Array.from(document.querySelectorAll(".topic-card[data-topic-key]"));
    const searchInput = document.getElementById("topic-search");
    const difficultyFilter = document.getElementById("difficulty-filter");
    const searchStatus = document.getElementById("search-status");
    const noTopics = document.getElementById("no-topics");
    const recentList = document.getElementById("recent-list");
    const recentEmpty = document.getElementById("recent-empty");
    const progress = document.getElementById("unit-progress");
    const continueLink = document.getElementById("continue-learning");
    const themeToggle = document.querySelector("[aria-label='Toggle dark theme']");
    const completedStorageKey = key => `unit2:complete:${key}`;
    const recentStorageKey = "unit2:recent-topics";

    if (localStorage.getItem("theme") === "true") {
      document.body.classList.add("dark");
    }

    const isComplete = key => localStorage.getItem(completedStorageKey(key)) === "1";
    const setCardCompleteStyle = (card, checked) => {
      card.classList.toggle("is-complete", checked);
    };

    const updateProgress = () => {
      const completed = topicCards.filter(card => isComplete(card.dataset.topicKey)).length;
      const total = topicCards.length;
      const percent = total ? Math.round((completed / total) * 100) : 0;
      document.getElementById("completed-count").textContent = String(completed);
      document.getElementById("topic-count").textContent = String(total);
      document.getElementById("progress-percent").textContent = `${percent}%`;
      progress.max = total;
      progress.value = completed;
      progress.textContent = `${percent}%`;

      const recentKeys = readRecentKeys();
      const nextCard = topicCards.find(card =>
        !isComplete(card.dataset.topicKey) && card.dataset.topicKey === recentKeys[0]
      ) || topicCards.find(card => !isComplete(card.dataset.topicKey)) || topicCards[0];
      if (nextCard) {
        const lessonLink = nextCard.querySelector("[data-topic-link]");
        continueLink.href = lessonLink.href;
        continueLink.innerHTML = `${completed === total ? "Review a topic" : "Continue learning"} <span aria-hidden="true">→</span>`;
      }
    };

    const readRecentKeys = () => {
      const stored = localStorage.getItem(recentStorageKey);
      return stored ? stored.split(",").filter(Boolean) : [];
    };

    const renderRecent = () => {
      const cardsByKey = new Map(topicCards.map(card => [card.dataset.topicKey, card]));
      const recentCards = readRecentKeys()
        .map(key => cardsByKey.get(key))
        .filter(Boolean)
        .slice(0, 5);
      recentList.replaceChildren();
      recentCards.forEach(card => {
        const lessonLink = card.querySelector("[data-topic-link]");
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = lessonLink.href;
        link.textContent = lessonLink.dataset.topicLabel;
        item.append(link);
        recentList.append(item);
      });
      recentList.hidden = recentCards.length === 0;
      recentEmpty.hidden = recentCards.length > 0;
      updateProgress();
    };

    const rememberTopic = key => {
      const keys = readRecentKeys().filter(item => item !== key);
      keys.unshift(key);
      localStorage.setItem(recentStorageKey, keys.slice(0, 5).join(","));
      renderRecent();
    };

    const applyFilters = () => {
      const query = searchInput.value.trim().toLocaleLowerCase();
      const difficulty = difficultyFilter.value;
      let visible = 0;
      topicCards.forEach(card => {
        const matchesQuery = card.textContent.toLocaleLowerCase().includes(query);
        const matchesDifficulty = difficulty === "all" || card.dataset.difficulty === difficulty;
        const isVisible = matchesQuery && matchesDifficulty;
        card.hidden = !isVisible;
        if (isVisible) visible += 1;
      });
      searchStatus.textContent = query || difficulty !== "all"
        ? `${visible} of ${topicCards.length} topics shown.`
        : `Showing all ${topicCards.length} topics.`;
      noTopics.hidden = visible > 0;
    };

    topicCards.forEach(card => {
      const key = card.dataset.topicKey;
      const checkbox = card.querySelector("[data-topic-complete]");
      checkbox.checked = isComplete(key);
      setCardCompleteStyle(card, checkbox.checked);
      checkbox.addEventListener("change", () => {
        localStorage.setItem(completedStorageKey(key), checkbox.checked ? "1" : "0");
        setCardCompleteStyle(card, checkbox.checked);
        updateProgress();
      });
      card.querySelectorAll("[data-topic-link]").forEach(link => {
        link.addEventListener("click", () => rememberTopic(key));
      });
    });

    searchInput.addEventListener("input", applyFilters);
    difficultyFilter.addEventListener("change", applyFilters);
    document.getElementById("clear-filters").addEventListener("click", () => {
      searchInput.value = "";
      difficultyFilter.value = "all";
      applyFilters();
      searchInput.focus();
    });

    themeToggle?.addEventListener("click", () => {
      themeToggle.setAttribute("aria-pressed", String(document.body.classList.contains("dark")));
    });
    themeToggle?.setAttribute("aria-pressed", String(document.body.classList.contains("dark")));

    renderRecent();
    applyFilters();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
