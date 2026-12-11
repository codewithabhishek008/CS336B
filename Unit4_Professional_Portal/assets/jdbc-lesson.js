document.querySelectorAll(".lesson-slideshow").forEach(slideshow => {
  const slides = Array.from(slideshow.querySelectorAll("[data-slide]"));
  const previous = slideshow.querySelector("[data-slide-previous]");
  const next = slideshow.querySelector("[data-slide-next]");
  const status = slideshow.querySelector("[data-slide-status]");
  let activeSlide = 0;

  function showSlide(index) {
    activeSlide = index;
    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== activeSlide;
    });
    previous.disabled = activeSlide === 0;
    next.disabled = activeSlide === slides.length - 1;
    status.textContent = `Showing concept ${activeSlide + 1} of ${slides.length}`;
  }

  previous.addEventListener("click", () => showSlide(activeSlide - 1));
  next.addEventListener("click", () => showSlide(activeSlide + 1));
  showSlide(0);
});

document.querySelectorAll(".lesson-quiz").forEach(quiz => {
  const questions = Array.from(quiz.querySelectorAll(".quiz-question[data-answer]"));
  const result = quiz.querySelector(".quiz-result");

  quiz.addEventListener("submit", event => {
    event.preventDefault();
    const answers = questions.map(question => question.querySelector("input:checked"));
    const unanswered = answers.filter(answer => !answer).length;
    if (unanswered) {
      result.textContent = `Answer all ${questions.length} questions before checking. ${unanswered} remaining.`;
      return;
    }

    const score = questions.reduce((total, question, index) => {
      return total + (answers[index].value === question.dataset.answer ? 1 : 0);
    }, 0);
    result.textContent = `You scored ${score} out of ${questions.length}. ${score === questions.length ? "Excellent work!" : "Review the notes and try again."}`;
  });

  quiz.addEventListener("reset", () => {
    result.textContent = "";
  });
});
