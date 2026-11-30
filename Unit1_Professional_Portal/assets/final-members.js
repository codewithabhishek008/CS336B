(() => {
  const body = document.body;
  const readingProgress = document.getElementById("reading-progress");
  const quizAnnouncement = document.getElementById("final-quiz-announcement");
  const quizStorageKey = "java-final-members-quizzes-v1";
  const decisionStorageKey = "java-final-members-decisions-v1";
  const quizState = { completed: [] };
  const decisionState = { completed: [] };
  let storageAvailable = true;

  const quizzes = [
    { id: "final-q1", group: "foundation", prompt: "What does `final` do to a class?", choices: ["Prevents subclassing", "Prevents object creation", "Makes every field static", "Encrypts its fields"], answer: "Prevents subclassing", explanation: "A final class cannot be extended." },
    { id: "final-q2", group: "foundation", prompt: "Is `final` a runtime authorization or security boundary?", choices: ["Yes, it blocks hostile runtime code", "No, it is a Java language constraint", "Only for private fields", "Only in Java 17"], answer: "No, it is a Java language constraint", explanation: "Final restricts assignment or inheritance in Java source; it does not replace runtime security controls." },
    { id: "final-q3", group: "variables", prompt: "After assigning a final primitive local, what is prohibited?", choices: ["Reading its value", "Reassigning it", "Using it in an expression", "Passing it as an argument"], answer: "Reassigning it", explanation: "A final variable can be assigned only once." },
    { id: "final-q4", group: "variables", prompt: "Which value can be a compile-time constant variable?", choices: ["A final int initialized with a method call", "A final int initialized with a constant expression", "Any final object", "A final field assigned by a setter"], answer: "A final int initialized with a constant expression", explanation: "A constant variable is a final primitive or String initialized with a constant expression." },
    { id: "final-q5", group: "references", prompt: "What is blocked by `final Employee employee`?", choices: ["Calling a mutating method", "Reassigning employee to another object", "Reading employee fields", "Passing employee to a method"], answer: "Reassigning employee to another object", explanation: "Final locks the reference variable, not necessarily the referenced object's state." },
    { id: "final-q6", group: "references", prompt: "Can a final reference point to a mutable list whose contents change?", choices: ["Yes", "No", "Only if the list is static", "Only during construction"], answer: "Yes", explanation: "The reference cannot change, but methods on the list can still mutate its contents." },
    { id: "final-q7", group: "blank", prompt: "Where must an instance blank final field be assigned?", choices: ["In every constructor path that completes normally", "Only in a setter", "In a static block", "It never needs assignment"], answer: "In every constructor path that completes normally", explanation: "Definite assignment rules ensure every constructed instance initializes its blank final fields." },
    { id: "final-q8", group: "blank", prompt: "What does a final parameter prevent?", choices: ["Passing an object argument", "Mutating the object passed in", "Reassigning the parameter variable", "Reading the parameter"], answer: "Reassigning the parameter variable", explanation: "A final parameter cannot be assigned a new value inside the method; the object may still be mutable." },
    { id: "final-q9", group: "methods", prompt: "Can a subclass override an inherited final instance method?", choices: ["Yes, with @Override", "No", "Only if the subclass is abstract", "Only from the same package"], answer: "No", explanation: "A final instance method cannot be overridden." },
    { id: "final-q10", group: "methods", prompt: "Why might a base class mark a template operation final?", choices: ["To preserve a required invariant while allowing selected hooks", "To make it static", "To disable all method calls", "To make parameters immutable"], answer: "To preserve a required invariant while allowing selected hooks", explanation: "A final template method can protect a sequence, but should be used only when the design requires it." },
    { id: "final-q11", group: "classes", prompt: "Which statement about a final class is correct?", choices: ["It cannot declare methods", "It cannot be extended", "It cannot be instantiated", "It must be abstract"], answer: "It cannot be extended", explanation: "Final closes the class's inheritance branch; it can still be instantiated unless its constructors prevent that." },
    { id: "final-q12", group: "classes", prompt: "Which JDK type is final?", choices: ["String", "ArrayList", "AbstractList", "Number"], answer: "String", explanation: "java.lang.String is final; many value-oriented JDK classes are also final." },
    { id: "final-q13", group: "inheritance", prompt: "What is the effect of a final method in a non-final class?", choices: ["No subclasses are allowed", "That method cannot be overridden", "All methods become final", "The class becomes immutable"], answer: "That method cannot be overridden", explanation: "The subclass may still extend the class and override other eligible methods." },
    { id: "final-q14", group: "immutability", prompt: "Does a final reference by itself make an object immutable?", choices: ["Yes", "No", "Only for collections", "Only when private"], answer: "No", explanation: "The referenced object may still be mutated; immutability requires controlling the object's whole state and API." },
    { id: "final-q15", group: "constants", prompt: "Can the contents of a `static final List` change?", choices: ["Yes, if its list implementation allows mutation", "No, never", "Only before class initialization", "Only when the list is empty"], answer: "Yes, if its list implementation allows mutation", explanation: "The static final field's reference cannot be reassigned, but the object can be mutable." },
    { id: "final-q16", group: "constants", prompt: "A tax rate can change by region and effective date. What is usually the better model?", choices: ["A hard-coded public static final constant", "Versioned or injected policy/configuration", "A final local in main", "A mutable global field"], answer: "Versioned or injected policy/configuration", explanation: "A changing business rule needs explicit ownership, effective dates, and configuration rather than a compile-time constant." },
    { id: "final-q17", group: "spring", prompt: "Why use constructor injection with a private final repository field?", choices: ["It makes the dependency explicit and prevents reassignment", "It makes the repository static", "It disables testing", "It prevents the repository from being mocked"], answer: "It makes the dependency explicit and prevents reassignment", explanation: "Constructor injection documents required dependencies, supports substitution, and final locks the reference after construction." },
    { id: "final-q18", group: "concurrency", prompt: "What do final fields provide when an object is correctly constructed and `this` does not escape?", choices: ["Special initialization visibility guarantees", "Atomic increments", "Thread-safe mutation of all fields", "A volatile reference"], answer: "Special initialization visibility guarantees", explanation: "The Java Memory Model gives final fields special guarantees; it does not make mutable state or compound operations thread-safe." },
    { id: "final-q19", group: "enterprise", prompt: "A final field references an Employee whose name can be changed through a method. Is the Employee immutable?", choices: ["Yes, because the reference is final", "No, its state can still change", "Only if Employee is static", "Only if the name is public"], answer: "No, its state can still change", explanation: "Finality of the field and mutability of the object are separate properties." },
    { id: "final-q20", group: "performance", prompt: "Does adding `final` guarantee a measurable speedup?", choices: ["Yes, always", "No; it is primarily a semantic/design constraint", "Only for local variables", "Only for static methods"], answer: "No; it is primarily a semantic/design constraint", explanation: "JIT optimizations depend on context and profiling; benchmark real workloads instead of assuming a speedup." },
  ];

  const decisions = [
    { prompt: "An account identifier is fixed after the account is constructed. Should its instance field be final?", answer: "Yes", reason: "Stable identity is a useful invariant; validate it during construction." },
    { prompt: "A required repository is passed to a service constructor. Should the service's reference field be final?", answer: "Yes", reason: "The dependency is required and should not be replaced after construction." },
    { prompt: "A customer address can change through a verified business workflow. Should the address field necessarily be final?", answer: "No", reason: "The domain permits a real state transition; enforce it through a deliberate validated operation." },
    { prompt: "A fixed protocol version string is shared by all instances. Should it be a static final constant?", answer: "Yes", reason: "It is stable class-wide data and can be named as an explicit constant." },
    { prompt: "A global cart registry must change during requests and is shared by all tenants. Should it be a static final mutable map?", answer: "No", reason: "Final would only lock the map reference; global mutable state creates lifecycle, concurrency, and isolation problems." },
    { prompt: "A pure utility class should not be subclassed or instantiated. Should the class be final with a private constructor?", answer: "Yes", reason: "The restrictions match the utility type's intended contract." },
    { prompt: "A Spring service must support subclass-based transaction proxies. Should its class be marked final without checking proxy configuration?", answer: "No", reason: "A subclass-based proxy cannot extend a final class; verify the framework strategy before closing extension." },
    { prompt: "A payment template method must always validate before charging, and subclasses customize only a protected hook. Should the template method be final?", answer: "Yes", reason: "This final method preserves the invariant while leaving the designed hook open." },
    { prompt: "A tax percentage changes by jurisdiction and effective date. Should it be a static final primitive constant?", answer: "No", reason: "Changing policy should be represented as versioned data or injected policy, not a hard-coded constant." },
    { prompt: "An immutable snapshot receives a mutable list. Is declaring the list field final enough?", answer: "No", reason: "Copy the incoming list and expose an immutable view or defensive copy; final alone does not freeze contents." },
    { prompt: "A small value object has no intended subclass semantics and preserves invariants internally. Is final class a reasonable choice?", answer: "Yes", reason: "Closing inheritance is appropriate when subclassing is not part of the type's contract." },
    { prompt: "A method is intentionally a framework extension hook for subclasses. Should it be final?", answer: "No", reason: "Final would contradict the documented extension contract." },
    { prompt: "A constructor-injected immutable policy object is required by each service instance. Should the field reference be final?", answer: "Yes", reason: "The service's required collaborator should remain stable after construction." },
    { prompt: "A mutable account balance changes after deposits and withdrawals. Should the balance itself be final?", answer: "No", reason: "The domain state changes; protect it with private visibility and validated methods instead." },
    { prompt: "A final field stores an immutable String account code after validation. Is final a good fit?", answer: "Yes", reason: "The code is a stable object invariant and String is immutable." },
  ];

  const predictions = [
    { title: "Reassign a final primitive", code: "final int age = 18;\nage = 25;", answer: "B", explanation: "Compile-time error: age was already assigned." },
    { title: "Mutate through a final reference", code: "final class Employee { String name = \"Mina\"; }\nfinal Employee e = new Employee();\ne.name = \"Nia\";", answer: "A", explanation: "It compiles; the reference stays fixed, while the Employee object is mutable." },
    { title: "Add to a final list", code: "final List<String> names = new ArrayList<>();\nnames.add(\"Ada\");", answer: "A", explanation: "The list reference is final, but its contents may change." },
    { title: "Read a blank local final", code: "final int amount;\nSystem.out.println(amount);", answer: "B", explanation: "Compile-time error: the local variable is not definitely assigned." },
    { title: "Assign a blank final in constructor", code: "class Id { final int value; Id(int value) { this.value = value; } }", answer: "A", explanation: "This is legal; each constructed instance receives one assigned value." },
    { title: "Reassign a final parameter", code: "void update(final int amount) {\n    amount = 5;\n}", answer: "B", explanation: "Compile-time error: a final parameter cannot be reassigned." },
    { title: "Override a final method", code: "class A { final void run() {} }\nclass B extends A { void run() {} }", answer: "B", explanation: "Compile-time error: B cannot override A's final method." },
    { title: "Extend a final class", code: "final class Token {}\nclass SpecialToken extends Token {}", answer: "B", explanation: "Compile-time error: a final class cannot have subclasses." },
    { title: "Use a String constant", code: "final String language = \"Java\";\nSystem.out.println(language.toUpperCase());", answer: "A", explanation: "It compiles and prints JAVA; the String is immutable and the local is not reassigned." },
    { title: "Initialize a static final constant", code: "class Limits { static final int MAX = 10; }\nSystem.out.println(Limits.MAX);", answer: "A", explanation: "It compiles; the constant is initialized in its declaration and read by class name." },
    { title: "Overload a final method", code: "class A { final void show() {} }\nclass B extends A { void show(String text) {} }", answer: "A", explanation: "It compiles. The different parameter list overloads rather than overrides the final method." },
    { title: "Reassign a final object reference", code: "final Object first = new Object();\nfirst = new Object();", answer: "B", explanation: "Compile-time error: the variable cannot refer to a different object." },
    { title: "Change an array element", code: "final int[] values = {1, 2};\nvalues[0] = 9;", answer: "A", explanation: "It compiles; final does not make array elements immutable." },
    { title: "Share a mutable final field", code: "final List<String> names = new ArrayList<>();\n// two threads call names.add(...)", answer: "D", explanation: "It compiles, but final does not make ArrayList operations thread-safe." },
    { title: "Mutate a static final map", code: "static final Map<String, Integer> LIMITS = new HashMap<>();\nLIMITS.put(\"daily\", 10);", answer: "A", explanation: "It compiles; the map object is still mutable even though the field reference is final." },
  ];

  const debugging = [
    { title: "Uninitialized local final", code: "final int amount;\nSystem.out.println(amount);", issue: "A local variable must be definitely assigned before it is read.", fix: "Assign amount on every path before printing it." },
    { title: "Reassigning a final value", code: "final int retries = 2;\nretries = 3;", issue: "The variable has already received its one permitted assignment.", fix: "Choose the value before assignment or use a non-final variable if the value genuinely changes." },
    { title: "Changing a final reference", code: "final Employee employee = first;\nemployee = second;", issue: "The employee variable cannot point to a different object after assignment.", fix: "Use a different reference variable or remove final only if reassignment is intended." },
    { title: "Assuming a final list is immutable", code: "static final List<String> USERS = new ArrayList<>();\nUSERS.add(\"guest\");", issue: "The final modifier protects the list reference, not the list contents.", fix: "Encapsulate mutation or use an immutable collection when the contents must not change." },
    { title: "Overriding a final method", code: "class Base { final void validate() {} }\nclass Child extends Base { void validate() {} }", issue: "A subclass cannot override a final instance method.", fix: "Remove the override, change the base contract if extension is intentional, or use a separate strategy hook." },
    { title: "Extending a final class", code: "final class AccountId {}\nclass ExternalAccountId extends AccountId {}", issue: "Final classes cannot be extended.", fix: "Use composition or an interface if a family of account ID implementations is required." },
    { title: "Constructor misses a blank final", code: "class Record {\n  final int id;\n  Record(boolean valid) { if (valid) id = 1; }\n}", issue: "The constructor may complete normally without assigning id.", fix: "Ensure every normally completing constructor path assigns id exactly once or throws." },
    { title: "Treating a final object as immutable", code: "final Employee employee = new Employee();\nemployee.setName(\"Changed\");", issue: "The reference is stable, but the Employee can still mutate its own state.", fix: "Design Employee as immutable if stable state is required; final on the reference alone is insufficient." },
    { title: "Missing defensive copy", code: "final class Roster {\n  private final List<String> names;\n  Roster(List<String> names) { this.names = names; }\n}", issue: "The caller still owns the original mutable list and can change the Roster's observed contents.", fix: "Copy input with List.copyOf(names) and avoid exposing a mutable backing list." },
    { title: "Leaking a mutable collection", code: "final class Roster {\n  private final List<String> names = new ArrayList<>();\n  List<String> names() { return names; }\n}", issue: "Callers can mutate internal state through the returned list.", fix: "Return an immutable snapshot/view or a defensive copy; provide intentional domain operations." },
    { title: "Making a changing rate a constant", code: "static final double TAX_RATE = 0.08;", issue: "A rate may differ across products, regions, and effective dates.", fix: "Model tax as versioned domain policy or injected configuration with explicit effective dates." },
    { title: "Final parameter misunderstanding", code: "void rename(final Employee employee) {\n  employee.setName(\"New name\");\n}", issue: "This is legal if Employee is mutable; final only prevents assigning employee to a new reference.", fix: "Do not remove final to control object mutation. Make the object immutable or restrict its mutator API." },
    { title: "Final field with unsafe construction", code: "class Config {\n  final String region;\n  Config() { Registry.publish(this); region = \"eu\"; }\n}", issue: "The object escapes before its final field is initialized, undermining safe-construction guarantees.", fix: "Initialize every final field before publishing the object; avoid leaking this from constructors." },
    { title: "Using finalization for cleanup", code: "protected void finalize() { releaseResource(); }", issue: "Finalization is nondeterministic and deprecated for removal; cleanup may happen late or not before process exit.", fix: "Use try-with-resources and AutoCloseable for deterministic resource cleanup." },
    { title: "Final reference used as a lock substitute", code: "final int[] counter = {0};\n// multiple threads run counter[0]++;", issue: "The array reference is final, but increments race and are not atomic.", fix: "Use AtomicInteger or synchronization and define the desired concurrency behavior." },
  ];

  const scenarios = [
    { title: "Banking", summary: "Account identity, balances, and interest policies.", good: "Keep account ID and immutable opening terms final after validated construction.", avoid: "Do not make changing balances or effective-dated interest policy static constants.", decision: "Use domain operations for balance changes and a versioned policy for rates." },
    { title: "Hospital", summary: "Patient identifiers, records, and care-plan workflows.", good: "Use final for stable patient identifiers and immutable event snapshots.", avoid: "Do not freeze fields that clinicians must update through authorized workflows.", decision: "Represent corrections as audited domain transitions; keep access control separate." },
    { title: "Payroll", summary: "Employee identity, pay periods, and evolving compensation policies.", good: "Make each payroll-run snapshot and its inputs immutable.", avoid: "Avoid hard-coded tax thresholds or policy values that change by period.", decision: "Version policies and inject the policy effective for the payroll date." },
    { title: "Security", summary: "Token parsing, credential validation, and signing utilities.", good: "Use immutable configuration and final required collaborators.", avoid: "Final is not secret storage, cryptographic protection, or authorization.", decision: "Use vetted crypto APIs, managed secret stores, and explicit validation." },
    { title: "E-commerce", summary: "Order snapshots, carts, and changing regional tax rules.", good: "Freeze an order's accepted item and price snapshot after placement.", avoid: "Do not use a global final mutable cart registry or one universal tax constant.", decision: "Use order state transitions and injected regional policy services." },
  ];

  const slides = [
    { title: "Why Final Exists", explain: "Prevent accidental reassignment and close extension points that protect real invariants.", code: "final int maxAttempts = 3;", diagram: "one assignment → stable value", real: "A fixed retry cap for a library operation.", tip: "Final expresses a source-level constraint; it is not authorization." },
    { title: "Final Variables", explain: "A final variable is assigned once; blank finals need definite assignment before use.", code: "final long accountId = 42L;", diagram: "declare → assign once → read", real: "An immutable identity value.", tip: "Distinguish a compile-time constant from any final variable." },
    { title: "Final References", explain: "A final reference keeps the same target, but the object can remain mutable.", code: "final List<String> names = new ArrayList<>();", diagram: "stack reference → heap object", real: "A final list reference can still add entries.", tip: "Say 'reference cannot be reassigned,' not 'object cannot change.'" },
    { title: "Blank Final Fields", explain: "Constructors assign instance blank finals; static initializers assign static blank finals.", code: "private final String id;", diagram: "validate → assign in constructor → ready", real: "A validated account identifier.", tip: "Every successful constructor path must assign the field." },
    { title: "Final Methods", explain: "A final method cannot be overridden; selected other hooks may remain extensible.", code: "final Receipt process(Request request)", diagram: "fixed invariant + controlled hook", real: "Validation before a payment strategy hook.", tip: "Avoid closing methods without a clear contract." },
    { title: "Final Classes", explain: "No subclass can extend a final class; use composition for variation.", code: "final class AccountId { }", diagram: "final type → inheritance branch ends", real: "A value type whose invariants depend on controlled construction.", tip: "String is final, but finality alone does not make a class immutable." },
    { title: "Final vs Immutable", explain: "Final locks a declaration; immutability describes all observable object state.", code: "private final List<String> names;", diagram: "final reference ≠ immutable collection", real: "Copy an input list before storing it in a value object.", tip: "Mention defensive copies and mutators." },
    { title: "Static Final Constants", explain: "Static final is for stable class-owned values, not mutable policy.", code: "static final int MAX_BATCH_SIZE = 500;", diagram: "class initialization → shared constant", real: "A stable protocol limit.", tip: "Runtime rates and secrets should not be compile-time constants." },
    { title: "Spring Boot Usage", explain: "Constructor injection with final fields makes required collaborators explicit.", code: "private final EmployeeRepository repository;", diagram: "container → constructor → final dependency", real: "An EmployeeService that requires a repository.", tip: "Class-based proxies cannot extend final classes or override final methods." },
    { title: "Best Practices", explain: "Use final for design clarity and invariants; avoid restrictions that block legitimate change.", code: "private final Policy policy;", diagram: "immutable values ✓ · hidden mutable globals ✕", real: "Immutable order snapshot plus injected current tax policy.", tip: "Final improves reasoning; benchmark before claiming performance." },
  ];

  function element(tag, className = "", text = "") {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text) result.textContent = text;
    return result;
  }

  function loadState(key, state) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "{}");
      if (Array.isArray(saved.completed)) state.completed = saved.completed;
    } catch {
      storageAvailable = false;
    }
  }

  function saveState(key, state) {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    } catch {
      storageAvailable = false;
      return false;
    }
  }

  loadState(quizStorageKey, quizState);
  loadState(decisionStorageKey, decisionState);
  const validQuizIds = new Set(quizzes.map((quiz) => quiz.id));
  quizState.completed = [...new Set(quizState.completed.filter((id) => validQuizIds.has(id)))];
  decisionState.completed = [...new Set(decisionState.completed.filter(
    (index) => Number.isInteger(index) && index >= 0 && index < decisions.length,
  ))];

  function updateScore() {
    const correct = quizState.completed.length;
    const xp = correct * 10 + decisionState.completed.length * 5;
    const scoreText = `${correct} / ${quizzes.length}`;
    document.getElementById("final-quiz-score").textContent = scoreText;
    document.getElementById("quiz-summary-score").textContent = `${scoreText} correct`;
    document.getElementById("quiz-summary-xp").textContent = `${xp} XP`;
    document.getElementById("final-xp").textContent = `${xp} XP`;
    const progress = document.getElementById("final-quiz-progress");
    progress.value = correct;
    progress.setAttribute("aria-valuetext", `${correct} of ${quizzes.length} checkpoints correct`);
    document.getElementById("final-decision-count").textContent =
      `${decisionState.completed.length} / ${decisions.length} design challenges`;
  }

  function buildChoices(choices, name) {
    const wrapper = element("div", "choice-list");
    choices.forEach((choice) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = name;
      input.value = choice;
      label.append(input, document.createTextNode(` ${choice}`));
      wrapper.append(label);
    });
    return wrapper;
  }

  function buildQuiz(quiz, index) {
    const form = element("form", "quiz-question");
    const fieldset = document.createElement("fieldset");
    fieldset.append(element("legend", "", `${index + 1}. ${quiz.prompt}`));
    fieldset.append(buildChoices(quiz.choices, quiz.id));
    const submit = element("button", "", "Check answer");
    submit.type = "submit";
    const feedback = element("p", "quiz-feedback", "Choose one answer.");
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    fieldset.append(submit, feedback);
    form.append(fieldset);

    const complete = () => {
      form.classList.add("is-correct");
      form.querySelectorAll("input").forEach((input) => {
        input.disabled = true;
        input.checked = input.value === quiz.answer;
      });
      submit.disabled = true;
      submit.textContent = "Completed";
      feedback.textContent = `Correct. ${quiz.explanation}`;
    };

    if (quizState.completed.includes(quiz.id)) complete();
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const selected = form.querySelector("input:checked");
      if (!selected) {
        feedback.textContent = "Choose an answer before checking.";
        return;
      }
      if (selected.value !== quiz.answer) {
        form.classList.add("is-incorrect");
        feedback.textContent = `Not yet. ${quiz.explanation}`;
        return;
      }
      form.classList.remove("is-incorrect");
      if (!quizState.completed.includes(quiz.id)) quizState.completed.push(quiz.id);
      complete();
      updateScore();
      const saved = saveState(quizStorageKey, quizState);
      quizAnnouncement.textContent = saved
        ? `${quizState.completed.length} of ${quizzes.length} checkpoints correct. Progress saved on this device.`
        : "Correct answer recorded for this session; browser storage is unavailable, so it may not persist.";
    });
    return form;
  }

  function renderQuizzes() {
    const slots = new Map(
      [...document.querySelectorAll("#quizzes .quiz-slot")].map((slot) => [slot.dataset.quizGroup, slot]),
    );
    quizzes.forEach((quiz, index) => {
      const slot = slots.get(quiz.group);
      if (slot) slot.append(buildQuiz(quiz, index + 1));
    });
    if (window.Prism) window.Prism.highlightAllUnder(document.getElementById("quizzes"));
  }

  renderQuizzes();
  updateScore();
  if (!storageAvailable) {
    quizAnnouncement.textContent = "Browser storage is unavailable; quiz and challenge progress will last for this session only.";
  }

  document.getElementById("reset-quiz-progress").addEventListener("click", () => {
    quizState.completed = [];
    if (storageAvailable) {
      try {
        localStorage.removeItem(quizStorageKey);
      } catch {
        storageAvailable = false;
      }
    }
    document.querySelectorAll("#quizzes .quiz-slot").forEach((slot) => slot.replaceChildren());
    renderQuizzes();
    updateScore();
    quizAnnouncement.textContent = storageAvailable
      ? "Quiz progress reset. Try the checkpoints again."
      : "Quiz progress reset for this session; browser storage is unavailable.";
  });

  function renderScenarios() {
    const container = document.getElementById("scenario-explorer");
    scenarios.forEach((scenario) => {
      const card = element("article", "scenario-card");
      card.append(element("h3", "", scenario.title), element("p", "", scenario.summary));
      const details = document.createElement("details");
      details.append(element("summary", "", "Explore finality decisions"));
      const recommendation = element("div", "scenario-recommendation");
      recommendation.append(
        element("p", "", `Good fit: ${scenario.good}`),
        element("p", "", `Avoid: ${scenario.avoid}`),
        element("p", "", `Design: ${scenario.decision}`),
      );
      details.append(recommendation);
      card.append(details);
      container.append(card);
    });
  }

  function renderPredictions() {
    const container = document.getElementById("prediction-games");
    predictions.forEach((game, index) => {
      const form = element("form", "interactive-card prediction-card");
      form.append(element("h3", "", `Prediction ${index + 1} · ${game.title}`));
      const pre = document.createElement("pre");
      pre.append(element("code", "language-java", game.code));
      form.append(pre);
      const choices = buildChoices([
        "A · Compiles successfully",
        "B · Compile-time error",
        "C · Runtime exception",
        "D · Compiles, but behavior is not guaranteed",
      ], `prediction-${index}`);
      choices.querySelectorAll("input").forEach((input) => { input.value = input.value[0]; });
      const submit = element("button", "", "Check prediction");
      submit.type = "submit";
      const feedback = element("p", "challenge-feedback", "Choose A, B, C, or D.");
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      form.append(choices, submit, feedback);
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const selected = form.querySelector("input:checked");
        if (!selected) {
          feedback.textContent = "Choose an option before checking.";
          return;
        }
        const correct = selected.value === game.answer;
        form.classList.toggle("is-correct", correct);
        form.classList.toggle("is-incorrect", !correct);
        feedback.textContent = `${correct ? "Correct." : `Answer ${game.answer}.`} ${game.explanation}`;
      });
      container.append(form);
    });
    if (window.Prism) window.Prism.highlightAllUnder(container);
  }

  function renderDecisions() {
    const container = document.getElementById("design-challenges");
    decisions.forEach((challenge, index) => {
      const form = element("form", "interactive-card decision-card");
      form.append(element("h3", "", `Challenge ${index + 1}`), element("p", "", challenge.prompt));
      form.append(buildChoices(["Yes", "No"], `decision-${index}`));
      const submit = element("button", "", "Check decision");
      submit.type = "submit";
      const feedback = element("p", "challenge-feedback", "Choose yes or no.");
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      form.append(submit, feedback);

      const complete = () => {
        form.classList.add("is-correct");
        form.querySelectorAll("input").forEach((input) => {
          input.disabled = true;
          input.checked = input.value === challenge.answer;
        });
        submit.disabled = true;
        submit.textContent = "Completed";
        feedback.textContent = `Good decision. ${challenge.reason}`;
      };

      if (decisionState.completed.includes(index)) complete();
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const selected = form.querySelector("input:checked");
        if (!selected) {
          feedback.textContent = "Choose yes or no before checking.";
          return;
        }
        if (selected.value !== challenge.answer) {
          form.classList.add("is-incorrect");
          feedback.textContent = `Consider the trade-off. ${challenge.reason}`;
          return;
        }
        if (!decisionState.completed.includes(index)) decisionState.completed.push(index);
        complete();
        updateScore();
        const saved = saveState(decisionStorageKey, decisionState);
        document.getElementById("decision-feedback").textContent = saved
          ? "Correct. Your design challenge progress is saved."
          : "Correct for this session; browser storage is unavailable.";
      });
      container.append(form);
    });
  }

  function renderDebugging() {
    const container = document.getElementById("debug-exercises");
    debugging.forEach((challenge, index) => {
      const card = element("article", "interactive-card debug-card");
      card.append(element("h3", "", `Debug ${index + 1} · ${challenge.title}`));
      const pre = document.createElement("pre");
      pre.append(element("code", "language-java", challenge.code));
      const details = document.createElement("details");
      details.append(element("summary", "", "Reveal diagnosis and fix"));
      const solution = element("div", "debug-solution");
      solution.append(
        element("p", "", `Issue: ${challenge.issue}`),
        element("p", "", `Fix: ${challenge.fix}`),
      );
      details.append(solution);
      card.append(pre, details);
      container.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(container);
  }

  renderScenarios();
  renderPredictions();
  renderDecisions();
  renderDebugging();

  document.querySelectorAll(".reveal-button[data-reveal]").forEach((button) => {
    button.addEventListener("click", () => {
      const panel = document.getElementById(button.dataset.reveal);
      const show = panel.hidden;
      panel.hidden = !show;
      button.setAttribute("aria-expanded", String(show));
      button.textContent = show ? "Hide reference implementation" : "Reveal reference implementation";
      if (show && window.Prism) window.Prism.highlightAllUnder(panel);
    });
  });

  const slidesContainer = document.getElementById("final-slides");
  const dotsContainer = document.querySelector(".slide-dots");
  let activeSlide = 0;

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slidesContainer.querySelectorAll(".slide").forEach((slide, slideIndex) => {
      const active = slideIndex === activeSlide;
      slide.classList.toggle("active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    [...dotsContainer.children].forEach((dot, dotIndex) => {
      const active = dotIndex === activeSlide;
      dot.setAttribute("aria-current", active ? "step" : "false");
    });
  }

  slides.forEach((slide, index) => {
    const panel = element("article", `slide${index === 0 ? " active" : ""}`);
    panel.setAttribute("aria-hidden", String(index !== 0));
    panel.append(
      element("span", "slide-number", `${String(index + 1).padStart(2, "0")} / ${slides.length}`),
      element("h3", "", slide.title),
      element("p", "", slide.explain),
    );
    const pre = document.createElement("pre");
    pre.append(element("code", "language-java", slide.code));
    panel.append(pre, element("div", "slide-diagram", `Diagram: ${slide.diagram}`));
    panel.append(element("p", "slide-example", `Enterprise example: ${slide.real}`));
    panel.append(element("p", "slide-interview", `Interview tip: ${slide.tip}`));
    slidesContainer.append(panel);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show slide ${index + 1} of ${slides.length}`);
    dot.setAttribute("aria-current", index === 0 ? "step" : "false");
    dot.addEventListener("click", () => showSlide(index));
    dotsContainer.append(dot);
  });
  if (window.Prism) window.Prism.highlightAllUnder(slidesContainer);

  document.getElementById("previous-slide").addEventListener("click", () => showSlide(activeSlide - 1));
  document.getElementById("next-slide").addEventListener("click", () => showSlide(activeSlide + 1));
  slidesContainer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showSlide(activeSlide - 1);
    if (event.key === "ArrowRight") showSlide(activeSlide + 1);
  });

  const interviewButton = document.getElementById("interview-mode-toggle");
  interviewButton.addEventListener("click", () => {
    const enabled = interviewButton.getAttribute("aria-pressed") !== "true";
    interviewButton.setAttribute("aria-pressed", String(enabled));
    interviewButton.textContent = enabled ? "🎯 Interview Mode: On" : "🎯 Interview Mode: Off";
    body.classList.toggle("interview-mode", enabled);
    document.querySelectorAll("#interview details").forEach((detail) => { detail.open = enabled; });
  });

  const memoryButton = document.getElementById("memory-run");
  const memoryStage = document.getElementById("memory-stage");
  memoryButton.addEventListener("click", () => {
    memoryStage.classList.remove("is-running");
    void memoryStage.offsetWidth;
    memoryStage.classList.add("is-running");
    memoryButton.setAttribute("aria-pressed", "true");
    document.getElementById("memory-status").textContent =
      "The final variable still points to @A1 while the object's mutable name changes from Mina to Nia.";
    window.setTimeout(() => {
      memoryStage.classList.remove("is-running");
      memoryButton.setAttribute("aria-pressed", "false");
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 60 : 1300);
  });

  function addCopyButtons(root) {
    root.querySelectorAll("pre code").forEach((code) => {
      const pre = code.closest("pre");
      if (!pre || pre.querySelector(".copy-code")) return;
      const button = element("button", "copy-code", "Copy");
      button.type = "button";
      button.setAttribute("aria-label", "Copy code example");
      pre.append(button);
    });
  }

  addCopyButtons(document);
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

  function updateReadingProgress() {
    if (!readingProgress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    readingProgress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  }

  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();
})();
