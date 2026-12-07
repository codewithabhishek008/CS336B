(() => {
  const data = window.Unit2LessonData;
  const app = document.getElementById("lesson-app");
  const topicId = document.body.dataset.topic;
  const topic = data?.topics.find(item => item.id === topicId);

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  })[character]);

  if (!topic) {
    const message = `No lesson content was found for "${topicId}".`;
    console.error(message);
    app.innerHTML = `<section class="lesson-error" role="alert"><h1>Lesson unavailable</h1><p>${escapeHtml(message)}</p><a href="index.html">Return to Unit 2 topics</a></section>`;
    return;
  }

  const codeLines = code => code.split("\n");
  const lineExplanation = (line, index) => {
    const value = line.trim();
    if (value.startsWith("import ")) return "Imports the Java library types used in this standalone example.";
    if (value.startsWith("public class ") || value.startsWith("record ")) return "Declares a type that can be compiled and run as a small Java program.";
    if (value.startsWith("public static void main")) return "Defines Java's program entry point.";
    if (value === "}") return "Closes the current class or method body.";
    if (value.includes("System.out.println")) return `Prints the result to standard output. In this example the expected output is ${topic.output.replace(/\n/g, " / ")}.`;
    if (value.includes("compareTo(")) return `Defines the comparison rule used by ${topic.title}.`;
    if (value.includes(".sort(") || value.includes("Collections.sort")) return "Applies the selected ordering to the values.";
    if (/\.(add|put|offer|push|setProperty)\(/.test(value)) return topic.operation;
    if (/\.(remove|poll|pop|get|contains|headSet|merge)\(/.test(value)) return topic.operation;
    if (value.includes("while ") || value.startsWith("for ")) return "Repeats the operation for each relevant element.";
    if (value === "{") return "Begins a class or method body.";
    if (value.endsWith(";")) return topic.operation;
    return `This line supports the ${topic.title} example.`;
  };

  const exampleExplanation = codeLines(topic.code).map((line, index) =>
    `<li><span>Line ${index + 1}</span><code>${escapeHtml(line || " ")}</code><p>${escapeHtml(lineExplanation(line, index))}</p></li>`
  ).join("");

  const sidebar = [
    ["learning-objectives", "Learning objectives"],
    ["concept-slideshow", "Concept slideshow"],
    ["memory-visualization", "Memory visualization"],
    ["real-life-scenario", "Real-life scenario"],
    ["theory", "Theory &amp; practice"],
    ["code-example", "Code walkthrough"],
    ["code-playground", "Code playground"],
    ["practice-exercises", "Practice exercises"],
    ["prediction-challenge", "Code prediction"],
    ["debugging-challenge", "Debugging challenge"],
    ["interactive-quiz", "Interactive quiz"],
    ["interview-corner", "Interview corner"],
    ["comparison-tables", "Comparisons"],
    ["performance", "Performance"],
    ["common-errors", "Common errors"],
    ["quick-revision", "Quick revision"],
    ["cheat-sheet", "Cheat sheet"],
    ["mini-project", "Mini project"],
    ["challenge-mode", "Challenge mode"]
  ].map(([id, label]) => `<a href="#${id}">${label}</a>`).join("");

  const outcomes = [
    `Explain the purpose and contract of ${topic.title}.`,
    `Write a small Java example using the concept safely.`,
    `Choose an appropriate collection for a stated requirement.`,
    "Reason about ordering, duplicates, null handling, and complexity.",
    "Apply the concept in a project and explain the trade-offs in interviews."
  ].map(item => `<li>${escapeHtml(item)}</li>`).join("");

  const slideMarkup = data.slides.map(([heading, key], index) => {
    const body = topic[key] || topic.summary;
    return `<article class="slide-card" data-slide="${index}" ${index ? "hidden" : ""}>
      <p class="eyebrow">Slide ${index + 1} of ${data.slides.length}</p>
      <h3>${escapeHtml(heading)}</h3>
      <p>${escapeHtml(body)}</p>
      <pre><code>${escapeHtml(topic.code.split("\n").slice(0, 5).join("\n"))}</code></pre>
    </article>`;
  }).join("");

  const memoryMarkup = data.memory.map(([title, diagram, explanation]) =>
    `<article class="card memory-card"><h3>${escapeHtml(title)}</h3><pre aria-label="${escapeHtml(title)} diagram">${escapeHtml(diagram)}</pre><p>${escapeHtml(explanation)}</p></article>`
  ).join("");

  const theoryCards = [
    ["What and how", `${topic.definition} ${topic.internals}`],
    ["Why it exists", topic.why],
    ["Advantages", topic.advantages],
    ["Disadvantages and trade-offs", topic.tradeoffs],
    ["When to use", topic.use],
    ["When not to use", topic.avoid],
    ["Best practices", `Program to the narrowest useful interface. State ordering and null assumptions. Keep equals/hashCode stable for hash keys. Measure realistic workloads before optimizing.`],
    ["Common mistake", topic.mistake],
    ["Interview tip", `Explain the contract first, then compare implementations. For ${topic.title}, mention the ordering, duplicate policy, typical operation costs, and one real scenario.`]
  ].map(([title, body]) => `<article class="card theory-card"><h3>${escapeHtml(title)}</h3><p>${escapeHtml(body)}</p></article>`).join("");

  const exerciseMarkup = data.exercises.map((exercise, index) =>
    `<article class="card exercise-card">
      <div class="exercise-heading"><span class="difficulty-badge ${exercise.level.toLowerCase()}">${escapeHtml(exercise.level)}</span><span>Exercise ${index + 1}</span></div>
      <h3>${escapeHtml(exercise.title)}</h3><p>${escapeHtml(exercise.problem)}</p>
      <details><summary>Show hint</summary><p>${escapeHtml(exercise.hint)}</p></details>
      <details><summary>Show solution</summary><pre><code>${escapeHtml(exercise.solution)}</code></pre></details>
    </article>`
  ).join("");

  const predictionMarkup = data.predictions.map((item, index) =>
    `<article class="card prediction-card" data-prediction="${index}">
      <h3>Prediction ${index + 1}</h3><p>${escapeHtml(item.q)}</p>
      <pre><code>${escapeHtml(item.code)}</code></pre>
      <fieldset><legend>Select an output</legend>${item.o.map((option, optionIndex) =>
        `<label><input type="radio" name="prediction-${index}" value="${optionIndex}"> <span><strong>${String.fromCharCode(65 + optionIndex)}.</strong> ${escapeHtml(option)}</span></label>`
      ).join("")}</fieldset>
      <button class="lesson-button secondary" type="button" data-reveal-prediction="${index}">Reveal answer</button>
      <p class="answer-feedback" id="prediction-answer-${index}" aria-live="polite" hidden></p>
    </article>`
  ).join("");

  const debuggingMarkup = data.bugs.map((bug, index) =>
    `<details class="card debug-card"><summary><span class="difficulty-badge ${index < 2 ? "beginner" : index < 4 ? "intermediate" : "advanced"}">Bug ${index + 1}</span> ${escapeHtml(bug.title)}</summary>
      <p>Find the problem:</p><pre><code>${escapeHtml(bug.bug)}</code></pre>
      <p>${escapeHtml(bug.why)}</p><h4>Corrected version</h4><pre><code>${escapeHtml(bug.fix)}</code></pre>
    </details>`
  ).join("");

  const quizMarkup = data.quizzes.map((item, index) =>
    `<article class="quiz-question" data-quiz-question="${index}">
      <h3>${index + 1}. ${escapeHtml(item.q)}</h3>
      <fieldset><legend>Choose one answer</legend>${item.o.map((option, optionIndex) =>
        `<label><input type="radio" name="quiz-${index}" value="${optionIndex}"> <span>${escapeHtml(option)}</span></label>`
      ).join("")}</fieldset>
      <button class="lesson-button secondary" type="button" data-check-quiz="${index}">Check answer</button>
      <p class="answer-feedback" aria-live="polite" hidden></p>
    </article>`
  ).join("");

  const interviewMarkup = data.interviews.map(([level, question, answer, followup], index) =>
    `<details class="interview-question"><summary><span class="difficulty-badge ${level.toLowerCase()}">${escapeHtml(level)}</span> ${index + 1}. ${escapeHtml(question)}</summary>
      <p><strong>Answer:</strong> ${escapeHtml(answer)}</p><p><strong>Follow-up:</strong> ${escapeHtml(followup)}</p>
    </details>`
  ).join("");

  const comparisonRows = data.comparisons.map(([left, right, leftUse, rightUse, nulls, performance]) =>
    `<tr><th scope="row">${escapeHtml(left)} vs ${escapeHtml(right)}</th><td>${escapeHtml(leftUse)}<br>${escapeHtml(rightUse)}</td><td>${escapeHtml(nulls)}</td><td>${escapeHtml(performance)}</td></tr>`
  ).join("");

  const bugFixCards = data.bugs.map(bug =>
    `<article class="card error-card"><h3>${escapeHtml(bug.title)}</h3><p>${escapeHtml(bug.why)}</p><pre><code>${escapeHtml(bug.fix)}</code></pre></article>`
  ).join("");

  const projectExplanationMarkup = codeLines(data.project.code).map((line, index) =>
    `<li><span>Line ${index + 1}</span><code>${escapeHtml(line || " ")}</code><p>${escapeHtml(data.project.lineNotes[index] || "This line contributes to the student directory workflow.")}</p></li>`
  ).join("");

  const challengeMarkup = [
    ["Bronze", "Select an implementation that satisfies the topic's main contract.", "bronze"],
    ["Silver", "Explain the ordering, duplicate, and null behavior of your chosen structure.", "silver"],
    ["Gold", "Compare two implementations and justify the choice using expected operations and constraints.", "gold"]
  ].map(([name, task, id]) =>
    `<article class="card challenge-card"><span class="challenge-medal ${id}" aria-hidden="true">${name === "Bronze" ? "🥉" : name === "Silver" ? "🥈" : "🥇"}</span><h3>${name} challenge</h3><p>${escapeHtml(task)}</p><button class="lesson-button secondary" type="button" data-complete-challenge="${id}" aria-pressed="false">Mark challenge complete</button></article>`
  ).join("");

  const neighboring = data.topics;
  const currentIndex = neighboring.findIndex(item => item.id === topic.id);
  const previous = neighboring[(currentIndex - 1 + neighboring.length) % neighboring.length];
  const next = neighboring[(currentIndex + 1) % neighboring.length];
  const related = [neighboring[(currentIndex + 2) % neighboring.length], neighboring[(currentIndex + 3) % neighboring.length]];
  const examplePrefix = escapeHtml(topic.code);

  document.title = `${topic.title} | Unit 2 Java Collections`;
  document.querySelector('meta[name="description"]')?.setAttribute("content", topic.summary);
  document.getElementById("lesson-title").textContent = topic.title;
  document.getElementById("lesson-summary").textContent = topic.summary;

  app.innerHTML = `
    <aside class="lesson-sidebar">
      <div class="sidebar-card">
        <p class="eyebrow">On this page</p>
        <label for="lesson-search" class="sidebar-search-label">Find a section</label>
        <input id="lesson-search" type="search" placeholder="Search this lesson..." aria-controls="lesson-article">
        <p id="lesson-search-status" class="search-status" aria-live="polite">Search headings and notes.</p>
        <nav class="lesson-toc" aria-label="Lesson sections">${sidebar}</nav>
        <a class="back-to-unit" href="index.html">← Unit 2 topics</a>
      </div>
    </aside>
    <article id="lesson-article" class="lesson-article">
      <section id="learning-objectives" class="lesson-section" data-lesson-section aria-labelledby="objectives-title">
        <p class="eyebrow">${escapeHtml(topic.category)}</p><h2 id="objectives-title">Learning objectives</h2>
        <p>${escapeHtml(topic.definition)}</p>
        <div class="objective-grid">
          <article><h3>Why it matters</h3><p>${escapeHtml(topic.why)}</p></article>
          <article><h3>Prerequisites</h3><p>Java classes and objects, generics syntax, references, and basic control flow.</p></article>
        </div>
        <h3>After this lesson, you can</h3><ul class="outcome-list">${outcomes}</ul>
      </section>

      <section id="concept-slideshow" class="lesson-section" data-lesson-section aria-labelledby="slides-title">
        <p class="eyebrow">Learn in sequence</p><h2 id="slides-title">Concept slideshow</h2>
        <div class="slideshow" aria-roledescription="slideshow">
          <div class="slide-stage" id="slide-stage" aria-live="polite">${slideMarkup}</div>
          <div class="slide-controls">
            <button type="button" class="lesson-button secondary" data-slide-prev aria-label="Previous slide">← Previous</button>
            <p id="slide-count">Slide 1 of ${data.slides.length}</p>
            <button type="button" class="lesson-button primary" data-slide-next aria-label="Next slide">Next →</button>
            <button type="button" class="lesson-button secondary" data-slide-autoplay aria-pressed="false">Start auto-play</button>
          </div>
        </div>
      </section>

      <section id="memory-visualization" class="lesson-section" data-lesson-section aria-labelledby="memory-title">
        <p class="eyebrow">Visual learning</p><h2 id="memory-title">Memory visualization</h2>
        <p>These are conceptual diagrams, not a promise about private JVM implementation details.</p>
        <div class="memory-grid">${memoryMarkup}</div>
      </section>

      <section id="real-life-scenario" class="lesson-section" data-lesson-section aria-labelledby="scenario-title">
        <p class="eyebrow">Real project scenario</p><h2 id="scenario-title">A requirement before an implementation</h2>
        <article class="scenario-panel"><h3>${escapeHtml(topic.title)} in a student management system</h3>
          <p>${escapeHtml(topic.scenario)}</p>
          <p><strong>Decision principle:</strong> ${escapeHtml(topic.use)}</p>
          <p><strong>Trade-off to explain:</strong> ${escapeHtml(topic.tradeoffs)}</p>
        </article>
      </section>

      <section id="theory" class="lesson-section" data-lesson-section aria-labelledby="theory-title">
        <p class="eyebrow">Understand the contract</p><h2 id="theory-title">Theory: what, why, and when</h2>
        <div class="theory-grid">${theoryCards}</div>
      </section>

      <section id="code-example" class="lesson-section" data-lesson-section aria-labelledby="example-title">
        <p class="eyebrow">Complete Java example</p><h2 id="example-title">Step-by-step code walkthrough</h2>
        <p>This standalone example uses Java 17 standard library APIs.</p>
        <div class="code-toolbar"><span>Example.java</span><button type="button" class="lesson-button secondary" data-copy-code="main-example">Copy code</button></div>
        <pre class="code-block"><code id="main-example">${examplePrefix}</code></pre>
        <h3>Line-by-line explanation</h3><ol class="line-explanations">${exampleExplanation}</ol>
        <div class="output-panel"><h3>Expected output</h3><pre>${escapeHtml(topic.output)}</pre></div>
        <div class="memory-note"><h3>Memory explanation</h3><p>${escapeHtml(topic.memory)}</p></div>
      </section>

      <section id="code-playground" class="lesson-section" data-lesson-section aria-labelledby="playground-title">
        <p class="eyebrow">Try the controls</p><h2 id="playground-title">Code playground</h2>
        <p>This is a front-end simulation, not a Java compiler. The untouched example shows its expected output; edited code is not executed.</p>
        <div class="playground" id="playground">
          <label for="code-editor">Java source editor</label>
          <textarea id="code-editor" spellcheck="false" aria-label="Java source code editor">${examplePrefix}</textarea>
          <div class="playground-controls">
            <button class="lesson-button primary" type="button" data-play-run>Run simulation</button>
            <button class="lesson-button secondary" type="button" data-play-reset>Reset</button>
            <button class="lesson-button secondary" type="button" data-play-solution>Show solution</button>
            <button class="lesson-button secondary" type="button" data-play-copy>Copy code</button>
            <button class="lesson-button secondary" type="button" data-play-fullscreen>Full screen</button>
          </div>
          <p class="console-label">Output console</p><pre id="play-output" class="console-output" aria-live="polite">Run the sample to view its expected output.</pre>
          <p id="play-error" class="play-error" role="alert" hidden></p>
          <div id="play-solution" hidden><h3>Reference solution</h3><pre class="code-block"><code>${examplePrefix}</code></pre></div>
        </div>
      </section>

      <section id="practice-exercises" class="lesson-section" data-lesson-section aria-labelledby="exercises-title">
        <p class="eyebrow">Build fluency</p><h2 id="exercises-title">Practice exercises</h2>
        <p>Use the hints first, then reveal a solution approach and adapt it to the full requirements.</p>
        <div class="exercise-grid">${exerciseMarkup}</div>
      </section>

      <section id="prediction-challenge" class="lesson-section" data-lesson-section aria-labelledby="prediction-title">
        <p class="eyebrow">Predict before you run</p><h2 id="prediction-title">Code prediction challenge</h2>
        <div class="prediction-grid">${predictionMarkup}</div>
      </section>

      <section id="debugging-challenge" class="lesson-section" data-lesson-section aria-labelledby="debug-title">
        <p class="eyebrow">Find the defect</p><h2 id="debug-title">Debugging challenge</h2>
        <div class="debug-grid">${debuggingMarkup}</div>
      </section>

      <section id="interactive-quiz" class="lesson-section" data-lesson-section aria-labelledby="quiz-title">
        <p class="eyebrow">Check your understanding</p><h2 id="quiz-title">Interactive quiz: 15 questions</h2>
        <div class="quiz-scorebar"><progress id="quiz-progress" value="0" max="${data.quizzes.length}" aria-label="Quiz questions answered"></progress><p id="quiz-score" aria-live="polite">0 of ${data.quizzes.length} answered · Score 0</p></div>
        <div class="quiz-list">${quizMarkup}</div>
      </section>

      <section id="interview-corner" class="lesson-section" data-lesson-section aria-labelledby="interview-title">
        <p class="eyebrow">Placement preparation</p><h2 id="interview-title">Interview corner: top 20 questions</h2>
        <p>Open each question to review a concise answer and a follow-up that interviewers commonly use to probe understanding.</p>
        <div class="interview-list">${interviewMarkup}</div>
      </section>

      <section id="comparison-tables" class="lesson-section" data-lesson-section aria-labelledby="comparison-title">
        <p class="eyebrow">Choose deliberately</p><h2 id="comparison-title">Collection comparison table</h2>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Scrollable collection comparison table">
          <table><caption>Ordering, duplicates, null behavior, performance, and typical use</caption>
            <thead><tr><th scope="col">Comparison</th><th scope="col">Choose when</th><th scope="col">Duplicates / nulls</th><th scope="col">Typical performance</th></tr></thead>
            <tbody>${comparisonRows}</tbody>
          </table>
        </div>
      </section>

      <section id="performance" class="lesson-section" data-lesson-section aria-labelledby="performance-title">
        <p class="eyebrow">Think in workloads</p><h2 id="performance-title">Performance visualization</h2>
        <p>Complexities are typical guidance, not a substitute for documenting assumptions or benchmarking representative inputs.</p>
        <div class="performance-grid">
          <article class="card complexity-card"><h3>Hash-based collections</h3><p>Expected lookup / insert</p><div class="complexity-bar"><span style="--bar:24%"></span></div><strong>O(1) expected</strong><small>Depends on good hash distribution.</small></article>
          <article class="card complexity-card"><h3>Balanced trees</h3><p>Lookup / insert / delete</p><div class="complexity-bar"><span style="--bar:48%"></span></div><strong>O(log n)</strong><small>Sorted order and navigation are available.</small></article>
          <article class="card complexity-card"><h3>List scan</h3><p>Search by value</p><div class="complexity-bar"><span style="--bar:76%"></span></div><strong>O(n)</strong><small>Indexed ArrayList get is O(1); LinkedList indexed access is O(n).</small></article>
          <article class="card complexity-card"><h3>Comparison sort</h3><p>Sort n elements</p><div class="complexity-bar"><span style="--bar:92%"></span></div><strong>O(n log n)</strong><small>Comparator cost and data shape also matter.</small></article>
        </div>
      </section>

      <section id="common-errors" class="lesson-section" data-lesson-section aria-labelledby="errors-title">
        <p class="eyebrow">Avoid avoidable bugs</p><h2 id="errors-title">Common errors and fixes</h2>
        <div class="error-grid">${bugFixCards}
          <article class="card error-card"><h3>NullPointerException</h3><p>Validate nullable input or use a deliberate null policy; many collection factories and queue implementations reject null.</p><pre><code>Objects.requireNonNull(value, "value");</code></pre></article>
          <article class="card error-card"><h3>ClassCastException</h3><p>Use generics consistently so incompatible values are rejected at compile time rather than retrieved with unsafe casts.</p><pre><code>List&lt;String&gt; names = new ArrayList&lt;&gt;();</code></pre></article>
        </div>
      </section>

      <section id="quick-revision" class="lesson-section" data-lesson-section aria-labelledby="revision-title">
        <p class="eyebrow">Exam and interview recap</p><h2 id="revision-title">Quick revision</h2>
        <ul class="revision-list">
          <li>${escapeHtml(topic.definition)}</li><li>${escapeHtml(topic.internals)}</li>
          <li>${escapeHtml(topic.use)}</li><li>${escapeHtml(topic.mistake)}</li>
          <li>Choose behavior first: ordering, uniqueness, key lookup, concurrency, and allowed nulls.</li>
        </ul>
      </section>

      <section id="cheat-sheet" class="lesson-section" data-lesson-section aria-labelledby="cheat-title">
        <p class="eyebrow">Fast lookup</p><h2 id="cheat-title">Cheat sheet</h2>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Scrollable Java collection methods">
          <table><caption>Frequently used collection APIs</caption>
            <thead><tr><th scope="col">Need</th><th scope="col">Methods / syntax</th><th scope="col">Note</th></tr></thead>
            <tbody>
              <tr><th scope="row">Add / inspect</th><td>add, offer, put, contains, containsKey</td><td>Method availability depends on the interface.</td></tr>
              <tr><th scope="row">Remove / retrieve</th><td>remove, poll, pop, get, getOrDefault</td><td>Choose throwing or sentinel-return behavior deliberately.</td></tr>
              <tr><th scope="row">Traverse</th><td>for-each, iterator, entrySet</td><td>Use the iterator to remove during traversal.</td></tr>
              <tr><th scope="row">Order</th><td>Comparable, Comparator, sort, thenComparing</td><td>Keep comparison contracts consistent and transitive.</td></tr>
              <tr><th scope="row">Choose</th><td>List / Set / Queue / Map</td><td>Select the contract before selecting its implementation.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="mini-project" class="lesson-section" data-lesson-section aria-labelledby="project-title">
        <p class="eyebrow">Apply the unit</p><h2 id="project-title">Mini project: ${escapeHtml(data.project.title)}</h2>
        <h3>Requirements</h3><ul>${data.project.requirements.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <h3>Design and implementation steps</h3><ol>
          <li>Use an immutable record as the student value.</li><li>Use a Map keyed by student ID for lookup and uniqueness.</li>
          <li>Validate duplicate IDs before insertion in a production version.</li><li>Create a List snapshot for report ordering and sort with Comparator.</li>
        </ol>
        <div class="code-toolbar"><span>StudentDirectory.java</span><button type="button" class="lesson-button secondary" data-copy-code="project-example">Copy solution</button></div>
        <pre class="code-block"><code id="project-example">${escapeHtml(data.project.code)}</code></pre>
        <h3>Project solution: line-by-line</h3><ol class="line-explanations">${projectExplanationMarkup}</ol>
        <h3>Sample output</h3><pre class="output-block">${escapeHtml(data.project.output)}</pre>
      </section>

      <section id="challenge-mode" class="lesson-section" data-lesson-section aria-labelledby="challenge-title">
        <p class="eyebrow">Earn learning badges</p><h2 id="challenge-title">Challenge mode</h2>
        <div class="challenge-grid">${challengeMarkup}</div>
      </section>

      <section id="completion" class="lesson-section completion-panel" aria-labelledby="completion-title">
        <p class="eyebrow">Finish this topic</p><h2 id="completion-title">Completion status</h2>
        <label class="completion-check"><input class="complete" type="checkbox" data-key="${escapeHtml(topic.id)}" id="lesson-complete"> <span>Mark ${escapeHtml(topic.title)} completed</span></label>
        <progress id="topic-progress" value="0" max="1" aria-label="This topic completion"></progress>
        <p id="completion-status" aria-live="polite">Not completed yet.</p>
        <nav class="lesson-pager" aria-label="Previous and next lessons">
          <a class="lesson-button secondary" href="${escapeHtml(previous.id)}.html">← Previous: ${escapeHtml(previous.title)}</a>
          <a class="lesson-button primary" href="${escapeHtml(next.id)}.html">Next: ${escapeHtml(next.title)} →</a>
        </nav>
        <h3>Recommended topics</h3><ul class="recommended-list">${related.map(item => `<li><a href="${escapeHtml(item.id)}.html">${escapeHtml(item.title)}</a></li>`).join("")}</ul>
        <a class="back-to-unit" href="index.html">Return to Unit 2 topic index</a>
      </section>
    </article>`;

  const search = document.getElementById("lesson-search");
  const searchStatus = document.getElementById("lesson-search-status");
  const searchableSections = Array.from(app.querySelectorAll("[data-lesson-section]"));
  search.addEventListener("input", () => {
    const query = search.value.trim().toLocaleLowerCase();
    searchableSections.forEach(section => {
      section.classList.toggle("search-match", Boolean(query) && section.textContent.toLocaleLowerCase().includes(query));
    });
    const count = searchableSections.filter(section => section.classList.contains("search-match")).length;
    searchStatus.textContent = query ? `${count} section${count === 1 ? "" : "s"} match.` : "Search headings and notes.";
  });

  let slide = 0;
  let autoplayTimer;
  const slides = Array.from(app.querySelectorAll("[data-slide]"));
  const slideCount = document.getElementById("slide-count");
  const showSlide = index => {
    slide = (index + slides.length) % slides.length;
    slides.forEach((element, itemIndex) => { element.hidden = itemIndex !== slide; });
    slideCount.textContent = `Slide ${slide + 1} of ${slides.length}`;
  };
  app.querySelector("[data-slide-prev]").addEventListener("click", () => showSlide(slide - 1));
  app.querySelector("[data-slide-next]").addEventListener("click", () => showSlide(slide + 1));
  app.querySelector("[data-slide-autoplay]").addEventListener("click", event => {
    const button = event.currentTarget;
    if (autoplayTimer) {
      window.clearInterval(autoplayTimer);
      autoplayTimer = undefined;
      button.textContent = "Start auto-play";
      button.setAttribute("aria-pressed", "false");
    } else {
      autoplayTimer = window.setInterval(() => showSlide(slide + 1), 5000);
      button.textContent = "Stop auto-play";
      button.setAttribute("aria-pressed", "true");
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && autoplayTimer) {
      window.clearInterval(autoplayTimer);
      autoplayTimer = undefined;
      const button = app.querySelector("[data-slide-autoplay]");
      button.textContent = "Start auto-play";
      button.setAttribute("aria-pressed", "false");
    }
  });

  const editor = document.getElementById("code-editor");
  const output = document.getElementById("play-output");
  const errorPanel = document.getElementById("play-error");
  const solutionPanel = document.getElementById("play-solution");
  const showError = message => {
    console.error(message);
    errorPanel.hidden = false;
    errorPanel.textContent = message;
  };
  app.querySelector("[data-play-run]").addEventListener("click", () => {
    errorPanel.hidden = true;
    if (!editor.value.trim()) {
      showError("Input is empty. Add Java code or reset to the example.");
      return;
    }
    if (editor.value.trim() !== topic.code.trim()) {
      output.textContent = "No Java compiler is connected; edited code was not executed.";
      showError("Simulation only: restore the sample to see its expected output.");
      return;
    }
    output.textContent = topic.output;
  });
  app.querySelector("[data-play-reset]").addEventListener("click", () => {
    editor.value = topic.code;
    output.textContent = "Run the sample to view its expected output.";
    errorPanel.hidden = true;
    solutionPanel.hidden = true;
  });
  app.querySelector("[data-play-solution]").addEventListener("click", event => {
    solutionPanel.hidden = !solutionPanel.hidden;
    event.currentTarget.textContent = solutionPanel.hidden ? "Show solution" : "Hide solution";
  });
  const copyText = async value => {
    try {
      await navigator.clipboard.writeText(value);
      errorPanel.hidden = true;
      output.textContent = "Copied to clipboard.";
    } catch (error) {
      showError(`Copy failed: ${error.message}`);
    }
  };
  app.querySelector("[data-play-copy]").addEventListener("click", () => copyText(editor.value));
  app.querySelectorAll("[data-copy-code]").forEach(button => {
    button.addEventListener("click", () => copyText(document.getElementById(button.dataset.copyCode).textContent));
  });
  app.querySelector("[data-play-fullscreen]").addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.getElementById("playground").requestFullscreen();
    } catch (error) {
      showError(`Full screen is unavailable: ${error.message}`);
    }
  });

  app.querySelectorAll("[data-reveal-prediction]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.revealPrediction);
      const prediction = data.predictions[index];
      const selected = app.querySelector(`input[name="prediction-${index}"]:checked`);
      const feedback = document.getElementById(`prediction-answer-${index}`);
      feedback.hidden = false;
      const answerLabel = String.fromCharCode(65 + prediction.a);
      feedback.textContent = `${selected && Number(selected.value) === prediction.a ? "Correct. " : "Answer: "}${answerLabel}. ${prediction.o[prediction.a]} — ${prediction.x}`;
    });
  });

  const quizAnswers = new Map();
  app.querySelectorAll("[data-check-quiz]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.checkQuiz);
      const question = data.quizzes[index];
      const selected = app.querySelector(`input[name="quiz-${index}"]:checked`);
      const card = button.closest("[data-quiz-question]");
      const feedback = card.querySelector(".answer-feedback");
      if (!selected) {
        feedback.hidden = false;
        feedback.textContent = "Choose an option first.";
        return;
      }
      const correct = Number(selected.value) === question.a;
      quizAnswers.set(index, correct);
      feedback.hidden = false;
      feedback.textContent = `${correct ? "Correct. " : `Not quite. Correct answer: ${question.o[question.a]}. `}${question.x}`;
      const answered = quizAnswers.size;
      const score = Array.from(quizAnswers.values()).filter(Boolean).length;
      document.getElementById("quiz-progress").value = answered;
      document.getElementById("quiz-score").textContent = `${answered} of ${data.quizzes.length} answered · Score ${score}`;
    });
  });

  app.querySelectorAll("[data-complete-challenge]").forEach(button => {
    const key = `unit2:challenge:${topic.id}:${button.dataset.completeChallenge}`;
    const sync = () => {
      const completed = localStorage.getItem(key) === "1";
      button.setAttribute("aria-pressed", String(completed));
      button.textContent = completed ? "Challenge complete ✓" : "Mark challenge complete";
      button.closest(".challenge-card").classList.toggle("is-complete", completed);
    };
    button.addEventListener("click", () => {
      localStorage.setItem(key, localStorage.getItem(key) === "1" ? "0" : "1");
      sync();
    });
    sync();
  });

  const completeCheckbox = document.getElementById("lesson-complete");
  const completionStatus = document.getElementById("completion-status");
  const topicProgress = document.getElementById("topic-progress");
  const syncCompletion = () => {
    const completed = localStorage.getItem(topic.id) === "1";
    completeCheckbox.checked = completed;
    topicProgress.value = Number(completed);
    completionStatus.textContent = completed ? "Topic completed — progress saved on this device." : "Not completed yet.";
  };
  completeCheckbox.addEventListener("change", () => {
    localStorage.setItem(topic.id, completeCheckbox.checked ? "1" : "0");
    syncCompletion();
  });
  syncCompletion();

  const themeToggle = document.querySelector("[aria-label='Toggle dark theme']");
  const syncThemeState = () => themeToggle?.setAttribute("aria-pressed", String(document.body.classList.contains("dark")));
  themeToggle?.addEventListener("click", syncThemeState);
  window.addEventListener("load", syncThemeState, { once: true });
  syncThemeState();
})();
