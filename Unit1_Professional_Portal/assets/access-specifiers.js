(() => {
  const body = document.body;
  const progress = document.getElementById("reading-progress");
  const quizAnnouncement = document.getElementById("quiz-announcement");
  const quizStorageKey = "java-access-specifiers-quiz-v1";
  const decisionStorageKey = "java-access-specifiers-decisions-v1";
  const quizState = { completed: [] };
  const decisionState = { completed: [] };
  let canPersistQuiz = true;
  let canPersistDecisions = true;

  const quizQuestions = [
    { id: "q-foundation-1", group: "foundation", prompt: "Which modifier makes a member accessible from any package, assuming its enclosing types are visible?", options: ["public", "protected", "package-private", "private"], answer: "public", explanation: "Public is the broadest member access level, subject to enclosing-type visibility." },
    { id: "q-foundation-2", group: "foundation", prompt: "Which statement about a public member is correct?", options: ["It is always authorized for any user", "It can be named wherever its declaring type is accessible", "It is encrypted in memory", "It is inherited by every unrelated class"], answer: "It can be named wherever its declaring type is accessible", explanation: "Java visibility is not authentication or authorization, and the enclosing type must also be accessible." },
    { id: "q-matrix-1", group: "matrix", prompt: "What does no access modifier on a member mean?", options: ["Public access", "Package-private access", "Protected access", "Private access"], answer: "Package-private access", explanation: "The member is accessible within its declaring package, but not from other packages." },
    { id: "q-matrix-2", group: "matrix", prompt: "Which access is allowed to an unrelated class in a different package?", options: ["private", "package-private", "protected", "public"], answer: "public", explanation: "An unrelated class in another package can access a public member when the enclosing types are accessible." },
    { id: "q-public-1", group: "public", prompt: "A public method is declared in a package-private class in another package. Can an external caller use it?", options: ["Yes, public always wins", "No, the enclosing class is inaccessible", "Only through reflection", "Only if the method is static"], answer: "No, the enclosing class is inaccessible", explanation: "Access to a member is constrained by its enclosing types." },
    { id: "q-public-2", group: "public", prompt: "What is a good reason to make a method public?", options: ["It is short", "It is a supported operation for callers outside the package", "It accesses a private field", "It has a getter name"], answer: "It is a supported operation for callers outside the package", explanation: "Public should express an intentional API contract, not simply convenience." },
    { id: "q-private-1", group: "private", prompt: "Where can ordinary Java source code access a private member?", options: ["Any subclass", "Any class in the same package", "Within the declaring top-level type", "Every class in the module"], answer: "Within the declaring top-level type", explanation: "Private members are not directly accessible from unrelated classes or subclasses." },
    { id: "q-private-2", group: "private", prompt: "Does private encrypt a field's bytes in heap memory?", options: ["Yes, automatically", "Only in a record", "No, it is a source-level access rule", "Only when final"], answer: "No, it is a source-level access rule", explanation: "Private controls ordinary source access; it is not encryption or physical memory isolation." },
    { id: "q-package-1", group: "package", prompt: "Can a subclass in another package directly access a package-private superclass field?", options: ["Yes, because it inherits", "No, package-private does not cross the package boundary", "Only if the field is final", "Only if the parent is abstract"], answer: "No, package-private does not cross the package boundary", explanation: "Inheritance does not widen package-private access across packages." },
    { id: "q-package-2", group: "package", prompt: "Which top-level class declarations are legal?", options: ["private and protected only", "public or package-private", "private only", "all four modifiers"], answer: "public or package-private", explanation: "A top-level type can be public or have no access modifier; private and protected apply to nested types, not top-level classes." },
    { id: "q-protected-1", group: "protected", prompt: "Which callers can access a protected member?", options: ["Same package and qualifying subclasses in other packages", "Only subclasses, never same-package classes", "Every package", "Only the declaring class"], answer: "Same package and qualifying subclasses in other packages", explanation: "Protected combines package access with restricted cross-package subclass access." },
    { id: "q-protected-2", group: "protected", prompt: "In a cross-package subclass, which expression can access an inherited protected instance member?", options: ["An arbitrary Parent-typed reference", "this or a qualifying subclass-typed reference", "Any static reference", "Only a reflection call"], answer: "this or a qualifying subclass-typed reference", explanation: "The cross-package protected rule restricts the qualifying receiver expression." },
    { id: "q-comparison-1", group: "comparison", prompt: "Which access level is the narrowest for a field?", options: ["public", "protected", "package-private", "private"], answer: "private", explanation: "Private limits ordinary direct access to the declaring top-level type." },
    { id: "q-comparison-2", group: "comparison", prompt: "Which statement is true about protected?", options: ["It is always safer than private", "It supports an inheritance extension point", "It is the same as package-private everywhere", "It grants access to all subclasses through any receiver"], answer: "It supports an inheritance extension point", explanation: "Protected can enable subclassing, so it should be used deliberately and its receiver rule matters." },
    { id: "q-encapsulation-1", group: "encapsulation", prompt: "What is a good default for mutable object state?", options: ["public", "protected", "private", "package-private always"], answer: "private", explanation: "Private state can only change through the object's intentional API." },
    { id: "q-encapsulation-2", group: "encapsulation", prompt: "Does every private field need a public setter?", options: ["Yes, for JavaBeans", "No, expose only valid operations callers need", "Only if final", "Only in services"], answer: "No, expose only valid operations callers need", explanation: "Encapsulation is about controlled behavior, not generating getters and setters for everything." },
    { id: "q-inheritance-1", group: "inheritance", prompt: "Can a subclass directly name a private field declared in its parent?", options: ["Yes, all inherited fields are visible", "No, use an accessible parent operation instead", "Only from a constructor", "Only in the same package"], answer: "No, use an accessible parent operation instead", explanation: "Private members are not directly accessible inherited API." },
    { id: "q-inheritance-2", group: "inheritance", prompt: "What happens to a package-private parent member when a child is in another package?", options: ["It becomes protected", "It remains inaccessible across the package boundary", "It becomes public", "It becomes private"], answer: "It remains inaccessible across the package boundary", explanation: "A subclass does not change the access modifier declared by its superclass." },
    { id: "q-enterprise-1", group: "enterprise", prompt: "What does Java visibility provide for an HTTP endpoint?", options: ["Authentication", "Authorization", "Compile-time source access control", "Encryption"], answer: "Compile-time source access control", explanation: "Use Spring Security or another runtime security layer for authentication and authorization." },
    { id: "q-enterprise-2", group: "enterprise", prompt: "Which access is a typical choice for an internal package helper?", options: ["public by default", "package-private when callers stay in the package", "protected for every utility", "private even if other package classes need it"], answer: "package-private when callers stay in the package", explanation: "Package-private can keep implementation collaborators out of the public API." },
  ];

  const designChallenges = [
    { prompt: "A mutable account balance must only change through validated deposit and withdrawal operations.", answer: "private", reason: "Keep the balance private and expose domain commands that validate amount, authorization, and account state." },
    { prompt: "A method is the documented entry point for consumers in different packages.", answer: "public", reason: "A public method makes the supported cross-package contract explicit." },
    { prompt: "A parsing helper is used only by other classes in the same package.", answer: "package-private", reason: "No modifier avoids widening an implementation detail beyond its package." },
    { prompt: "A superclass intentionally provides a customization hook for subclasses in other packages.", answer: "protected", reason: "Protected can support a designed extension point; document its contract and receiver behavior." },
    { prompt: "A password hash is an implementation detail of a credential object.", answer: "private", reason: "Hide sensitive representation and expose narrowly scoped verification behavior; visibility alone is not secret protection." },
    { prompt: "A Spring service operation is called by controllers in a different package.", answer: "public", reason: "The cross-package application contract must be accessible; keep collaborators and state private." },
    { prompt: "An internal mapper is shared by repository and service classes in one package.", answer: "package-private", reason: "Package visibility supports internal collaboration without creating a public library API." },
    { prompt: "A base class exposes a method intended for overriding by approved subclasses.", answer: "protected", reason: "Use protected only when subclassing is a deliberate extension contract." },
    { prompt: "A private validation routine is called by two public methods in the same class.", answer: "private", reason: "The helper is an implementation detail of the declaring type." },
    { prompt: "A record DTO is serialized across an HTTP API boundary.", answer: "public", reason: "Its type and intended API accessors need to be visible to the application/framework boundary." },
    { prompt: "A public immutable identifier has no supported mutation after construction.", answer: "private", reason: "Keep the field private and expose a public read-only accessor." },
    { prompt: "A package-level workflow implementation should be replaceable only inside its module package.", answer: "package-private", reason: "Package-private narrows the source API to the cooperating package." },
    { prompt: "A framework callback is called by code outside the package and subclasses must override it.", answer: "protected", reason: "Protected can support the extension scenario; verify the framework's exact callback requirements." },
    { prompt: "A controller endpoint is called by Spring's request mapping across a public app boundary.", answer: "public", reason: "Use an accessible handler method, and enforce user permissions separately at runtime." },
    { prompt: "A constructor-only helper should not be called by other classes.", answer: "private", reason: "Private is the narrowest boundary for a same-class implementation helper." },
  ];

  const predictionGames = [
    { title: "Private field from another class", code: "class Employee { private int salary = 50000; }\\nclass Test {\\n  public static void main(String[] args) {\\n    System.out.println(new Employee().salary);\\n  }\\n}", answer: "B", explanation: "Compile-time error: salary is private in Employee." },
    { title: "Public method on a public type", code: 'class Greeter { public String greet() { return "Hi"; } }\\nclass Test {\\n  public static void main(String[] args) {\\n    System.out.println(new Greeter().greet());\\n  }\\n}', answer: "A", explanation: "The method and type are accessible here; it prints Hi." },
    { title: "Package-private, same package", code: "class Internal { int value = 7; }\\nclass Test {\\n  public static void main(String[] args) {\\n    System.out.println(new Internal().value);\\n  }\\n}", answer: "A", explanation: "Both top-level classes are in the same package (the unnamed package in this small example)." },
    { title: "Package-private across packages", code: "package app; class Internal { int value; }\\n// package client\\nclass Test { void read(app.Internal x) { System.out.println(x.value); } }", answer: "B", explanation: "A package-private type and member cannot be named from another package." },
    { title: "Protected from a same-package peer", code: "class Parent { protected int n = 4; }\\nclass Peer { int read(Parent p) { return p.n; } }", answer: "A", explanation: "Protected members are also accessible to other classes in the same package." },
    { title: "Protected inside a subclass", code: "class Parent { protected int n = 4; }\\nclass Child extends Parent { int read() { return n; } }", answer: "A", explanation: "The subclass can access the inherited protected field." },
    { title: "Private parent field in a child", code: "class Parent { private int n = 4; }\\nclass Child extends Parent { int read() { return n; } }", answer: "B", explanation: "The child cannot directly access a private member declared in Parent." },
    { title: "Public member on package-private type", code: "class Hidden { public int n = 1; }\\n// A different package tries to use Hidden", answer: "B", explanation: "The enclosing top-level class is package-private, so a different package cannot access the member through it." },
    { title: "Top-level private type", code: "private class Secret { }", answer: "B", explanation: "A top-level type cannot be private. Use a package-private type or a private nested type." },
    { title: "Default is not a field modifier", code: "class Counter { default int count; }", answer: "B", explanation: "Omit the modifier to get package-private access; default is used for interface default methods, not field access." },
    { title: "Private helper in declaring class", code: "class Box { private int size() { return 3; }\\n  int label() { return size(); }\\n}", answer: "A", explanation: "A class can access its own private methods." },
    { title: "Protected through superclass reference", code: "package child;\\nclass Child extends Parent {\\n  int read(Parent p) { return p.value; }\\n}", answer: "B", explanation: "Across packages, protected instance access cannot use an arbitrary Parent-typed receiver." },
    { title: "Private nested class from enclosing class", code: "class Outer { private static class Inner { }\\n  Object make() { return new Inner(); }\\n}", answer: "A", explanation: "The enclosing top-level class can access its private nested type." },
    { title: "Private method from same package peer", code: "class A { private void run() { } }\\nclass B { void call(A a) { a.run(); } }", answer: "B", explanation: "Private methods are not accessible to a separate same-package class." },
    { title: "Same package is not same class", code: "class A { private int id = 2; }\\nclass B { int read(A a) { return a.id; } }", answer: "B", explanation: "Private access does not extend to other classes merely because they share a package." },
  ];

  const debuggingExercises = [
    { title: "Public balance field", code: "public long balanceCents;", issue: "Callers can change the balance without validation or auditing.", fix: "Make the field private and expose validated deposit/withdraw operations." },
    { title: "Private access from a peer", code: "class A { private int id; }\\nclass B { int get(A a) { return a.id; } }", issue: "B cannot directly access A.id.", fix: "Provide a deliberate read method, or move the operation into A if that is the right responsibility." },
    { title: "Protected used as package access", code: "protected class Employee { } // top-level", issue: "A top-level type cannot be protected.", fix: "Use public or package-private for a top-level class; protected is permitted on a nested type." },
    { title: "Default written as a modifier", code: "class Counter { default int count; }", issue: "default is not an access modifier for a field.", fix: "Write int count; to get package-private access." },
    { title: "Package-private across package", code: "package domain; class Employee { }\\npackage api; class Controller { Employee e; }", issue: "The API package cannot access the package-private Employee type.", fix: "Expose a public type if it is an intentional cross-package API, or keep the caller in the package." },
    { title: "Child reaching private parent state", code: "class Person { private String name; }\\nclass Employee extends Person { void print() { System.out.println(name); } }", issue: "Employee cannot directly name Person.name.", fix: "Use an accessible method on Person or redesign the behavior around a public/protected contract." },
    { title: "Public type hidden by package boundary", code: "class Internal { public void run() { } }", issue: "The public method cannot make its package-private declaring class visible to other packages.", fix: "Make the class public only if it is intended as a cross-package API." },
    { title: "Protected everywhere", code: "protected String databasePassword;", issue: "Protected exposes state to subclasses and same-package code without a good extension contract.", fix: "Keep credentials private and provide only purpose-built behavior; store secrets securely." },
    { title: "Getter plus unrestricted setter", code: "private long balance;\\npublic void setBalance(long value) { balance = value; }", issue: "The setter can bypass the account's business rules.", fix: "Use operations such as deposit and withdraw that validate their inputs and invariants." },
    { title: "Field is not private", code: "public double salary;", issue: "Any code can write an invalid or unauthorized salary.", fix: "Use private state and authorized, validated domain operations." },
    { title: "Private handler called by framework", code: "@GetMapping private List<Employee> list() { ... }", issue: "The mapped handler is not an appropriate public application entry point under common Spring MVC conventions.", fix: "Use a public handler method and secure the request through Spring Security." },
    { title: "Cross-package protected receiver", code: "class Child extends Parent { int read(Parent p) { return p.value; } }", issue: "The receiver's declared type does not satisfy cross-package protected access.", fix: "Access through this or a qualifying Child-typed receiver, while respecting the protected contract." },
    { title: "Top-level private class", code: "private class AuditHelper { }", issue: "Private is not permitted on a top-level type.", fix: "Use package-private or declare it as a private nested type inside another class." },
    { title: "Public mutable DTO implementation", code: "public class User { public String passwordHash; }", issue: "The public field exposes representation and invites accidental disclosure or mutation.", fix: "Keep the field private; expose only required safe values and operations." },
    { title: "Assuming visibility authorizes users", code: "public void deleteAccount(long id) { ... }", issue: "Public Java visibility does not check the current user's permission.", fix: "Add runtime authentication and authorization checks at the application boundary." },
  ];

  const scenarios = [
    { title: "Banking", summary: "Account state, transfers, and audit history.", recommendation: "Use private balance and transaction fields; public transfer/deposit/withdraw operations validate rules. A public service contract can be called by the application layer; external authentication and authorization remain separate." },
    { title: "Hospital", summary: "Patient records and care workflows.", recommendation: "Keep raw record state private, expose purpose-specific domain operations, and apply runtime role/consent checks. Avoid public mutable fields for protected health information." },
    { title: "E-commerce", summary: "Orders, payments, and inventory.", recommendation: "Use private order status and payment details; expose commands such as confirmPayment or cancelOrder that enforce valid state transitions." },
    { title: "School management", summary: "Students, grades, and enrollment.", recommendation: "Keep grade and identity data private; publish only authorized read models and validate updates through teacher or registrar workflows." },
    { title: "Payroll system", summary: "Employee compensation and deductions.", recommendation: "Keep salary details private, expose narrow operations to authorized services, and enforce caller permissions at runtime. Use package-private mapping helpers where they are package-internal." },
  ];

  const slides = [
    { title: "Why Access Control Exists", explanation: "A public field lets any caller bypass domain rules.", code: "private long balanceCents;\\npublic void deposit(long cents) { ... }", visual: "caller → validated operation → state", analogy: "A bank teller processes a request; customers do not edit the ledger.", tip: "Visibility prevents accidental source coupling; it is not authorization." },
    { title: "Public Access", explanation: "Public members are available wherever their enclosing type is accessible.", code: "public Employee findById(long id)", visual: "public contract → package callers", analogy: "A documented service counter is open to its intended clients.", tip: "The enclosing type can still restrict a public member." },
    { title: "Private Access", explanation: "Private members keep implementation details inside their declaring type.", code: "private String passwordHash;", visual: "class boundary → hidden representation", analogy: "A sealed desk drawer is reachable only through its owner-approved workflow.", tip: "Private does not encrypt data or replace secret storage." },
    { title: "Default Access", explanation: "No modifier means package-private: same package only.", code: "class InternalMapper { }", visual: "package A: visible · package B: blocked", analogy: "A team-only utility stays inside the team space.", tip: "There is no `default` access modifier keyword." },
    { title: "Protected Access", explanation: "Protected combines package access with qualifying subclass access across packages.", code: "protected void onStart() { }", visual: "same package + subclass hook", analogy: "A framework gives an extension point to approved builders.", tip: "Remember the cross-package receiver restriction." },
    { title: "Encapsulation", explanation: "Hide state and expose operations that preserve invariants.", code: "private long balance;\\npublic void withdraw(long cents)", visual: "request → validate → update", analogy: "A thermostat accepts a setting request and enforces a valid range.", tip: "Do not add setters mechanically." },
    { title: "Package Access", explanation: "Packages help group collaborators without exporting implementation types.", code: "class PayrollMapper { }", visual: "domain package → internal mapper", analogy: "A backstage tool is available to the production crew, not the audience.", tip: "Package-private does not cross packages through inheritance." },
    { title: "Inheritance Access", explanation: "Subclassing gives access to protected members, not private or cross-package package-private members.", code: "class Employee extends Person {\\n  ...\\n}", visual: "Person → Employee → Manager", analogy: "A child class inherits a deliberate extension contract, not every internal detail.", tip: "Protected access across packages has a receiver rule." },
    { title: "Enterprise Usage", explanation: "Use narrow APIs between controllers, services, repositories, and domain objects.", code: "public EmployeeDto getEmployee(long id)", visual: "controller → service → repository", analogy: "Each department receives only the interface needed for its work.", tip: "Spring visibility and runtime authorization are different concerns." },
    { title: "Best Practices", explanation: "Start private, widen deliberately, and review public/protected as API commitments.", code: "private state\\npublic behavior", visual: "private → package → protected → public", analogy: "Give each user the smallest necessary key.", tip: "State the real caller before widening an access level." },
  ];

  function readProgress(key, state, persistFlagName) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "{}");
      if (Array.isArray(saved.completed)) state.completed = saved.completed;
    } catch {
      if (persistFlagName === "quiz") canPersistQuiz = false;
      else canPersistDecisions = false;
    }
  }

  readProgress(quizStorageKey, quizState, "quiz");
  readProgress(decisionStorageKey, decisionState, "decisions");
  const knownQuestionIds = new Set(quizQuestions.map((question) => question.id));
  quizState.completed = [...new Set(quizState.completed.filter((id) => knownQuestionIds.has(id)))];
  decisionState.completed = [...new Set(decisionState.completed.filter((index) => Number.isInteger(index) && index >= 0 && index < designChallenges.length))];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function storeProgress(key, state, type) {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    } catch {
      if (type === "quiz") canPersistQuiz = false;
      else canPersistDecisions = false;
      return false;
    }
  }

  function updateQuizScore() {
    const correct = quizState.completed.length;
    const xp = correct * 10;
    const score = `${correct} / ${quizQuestions.length}`;
    document.getElementById("quiz-score").textContent = score;
    document.getElementById("quiz-summary-score").textContent = `${score} correct`;
    document.getElementById("quiz-summary-xp").textContent = `${xp} XP`;
    document.getElementById("access-xp").textContent = `${xp} XP`;
    const bar = document.getElementById("quiz-progress");
    bar.value = correct;
    bar.setAttribute("aria-valuetext", `${correct} of ${quizQuestions.length} checkpoints correct`);
  }

  function buildQuizQuestion(question, number) {
    const form = element("form", "quiz-question");
    form.dataset.question = question.id;
    const fieldset = document.createElement("fieldset");
    const legend = element("legend", "", `${number}. ${question.prompt}`);
    fieldset.append(legend);
    const choices = element("div", "choice-list");
    question.options.forEach((option, index) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = question.id;
      input.value = option;
      input.checked = quizState.completed.includes(question.id) && option === question.answer;
      input.disabled = quizState.completed.includes(question.id);
      label.append(input, document.createTextNode(` ${String.fromCharCode(65 + index)}. ${option}`));
      choices.append(label);
    });
    const submit = element("button", "quiz-submit", quizState.completed.includes(question.id) ? "Completed" : "Check answer");
    submit.type = "submit";
    submit.disabled = quizState.completed.includes(question.id);
    const feedback = element("p", "quiz-feedback", quizState.completed.includes(question.id)
      ? `Correct. ${question.explanation}` : "Choose one answer.");
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    fieldset.append(choices, submit, feedback);
    form.append(fieldset);
    if (quizState.completed.includes(question.id)) form.classList.add("is-correct");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const selected = form.querySelector('input[type="radio"]:checked');
      if (!selected) {
        feedback.textContent = "Choose an answer before checking.";
        return;
      }
      if (selected.value !== question.answer) {
        form.classList.add("is-incorrect");
        feedback.textContent = `Not yet. ${question.explanation}`;
        return;
      }
      form.classList.remove("is-incorrect");
      form.classList.add("is-correct");
      quizState.completed.push(question.id);
      form.querySelectorAll("input").forEach((input) => { input.disabled = true; });
      submit.disabled = true;
      submit.textContent = "Completed";
      feedback.textContent = `Correct · +10 XP. ${question.explanation}`;
      updateQuizScore();
      const persisted = canPersistQuiz && storeProgress(quizStorageKey, quizState, "quiz");
      quizAnnouncement.textContent = persisted
        ? `${quizState.completed.length} of ${quizQuestions.length} checkpoints correct. Progress saved on this device.`
        : "Correct answer recorded for this session; browser storage is unavailable, so it may not persist.";
    });
    return form;
  }

  quizQuestions.forEach((question, index) => {
    const slot = document.querySelector(`[data-quiz-group="${question.group}"]`);
    if (slot) slot.append(buildQuizQuestion(question, index + 1));
  });
  updateQuizScore();
  if (!canPersistQuiz) quizAnnouncement.textContent = "Saved progress is unavailable; quiz answers still work for this session.";

  document.getElementById("reset-quiz-progress")?.addEventListener("click", () => {
    quizState.completed = [];
    if (canPersistQuiz) {
      try {
        localStorage.removeItem(quizStorageKey);
      } catch {
        canPersistQuiz = false;
      }
    }
    document.querySelectorAll(".quiz-slot").forEach((slot) => { slot.replaceChildren(); });
    quizQuestions.forEach((question, index) => {
      const slot = document.querySelector(`[data-quiz-group="${question.group}"]`);
      if (slot) slot.append(buildQuizQuestion(question, index + 1));
    });
    updateQuizScore();
    quizAnnouncement.textContent = canPersistQuiz
      ? "Quiz progress reset. Start again whenever you are ready."
      : "Quiz progress reset for this session; browser storage is unavailable.";
  });

  function buildRadioChoices(options, name) {
    const choices = element("div", "choice-list");
    options.forEach((option) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = name;
      input.value = option;
      label.append(input, document.createTextNode(` ${option}`));
      choices.append(label);
    });
    return choices;
  }

  function renderDecisionChallenges() {
    const container = document.getElementById("decision-challenges");
    if (!container) return;
    container.replaceChildren();
    designChallenges.forEach((challenge, index) => {
      const card = element("form", "interactive-card decision-card");
      card.dataset.index = String(index);
      card.dataset.answer = challenge.answer;
      const title = element("h3", "", `Challenge ${index + 1}`);
      const prompt = element("p", "", challenge.prompt);
      const choices = buildRadioChoices(["public", "protected", "package-private", "private"], `decision-${index}`);
      const button = element("button", "challenge-submit", "Check choice");
      button.type = "submit";
      const feedback = element("p", "challenge-feedback", "Choose the narrowest suitable modifier.");
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      card.append(title, prompt, choices, button, feedback);
      container.append(card);
      if (decisionState.completed.includes(index)) {
        const answerInput = card.querySelector(`input[value="${challenge.answer}"]`);
        if (answerInput) answerInput.checked = true;
        card.classList.add("is-correct");
        card.querySelectorAll("input").forEach((input) => { input.disabled = true; });
        button.disabled = true;
        button.textContent = "Completed";
        feedback.textContent = `Good choice. ${challenge.reason}`;
      }
      card.addEventListener("submit", (event) => {
        event.preventDefault();
        const selected = card.querySelector("input:checked");
        if (!selected) {
          feedback.textContent = "Select a modifier before checking.";
          return;
        }
        if (selected.value !== challenge.answer) {
          card.classList.add("is-incorrect");
          feedback.textContent = `Try again. ${challenge.reason}`;
          return;
        }
        card.classList.remove("is-incorrect");
        card.classList.add("is-correct");
        if (!decisionState.completed.includes(index)) decisionState.completed.push(index);
        card.querySelectorAll("input").forEach((input) => { input.disabled = true; });
        button.disabled = true;
        button.textContent = "Completed";
        feedback.textContent = `Correct. ${challenge.reason}`;
        document.getElementById("decision-count").textContent = `${decisionState.completed.length} / ${designChallenges.length} answered`;
        document.getElementById("access-streak").textContent = `${decisionState.completed.length} / ${designChallenges.length} design challenges`;
        const persisted = canPersistDecisions && storeProgress(decisionStorageKey, decisionState, "decisions");
        document.getElementById("decision-feedback").textContent = persisted
          ? "Correct choice saved on this device."
          : "Correct choice recorded for this session; browser storage is unavailable.";
      });
    });
    document.getElementById("decision-count").textContent = `${decisionState.completed.length} / ${designChallenges.length} answered`;
    document.getElementById("access-streak").textContent = `${decisionState.completed.length} / ${designChallenges.length} design challenges`;
  }
  renderDecisionChallenges();

  function renderPredictionGames() {
    const container = document.getElementById("prediction-games");
    if (!container) return;
    predictionGames.forEach((game, index) => {
      const card = element("form", "interactive-card prediction-card");
      const title = element("h3", "", `Prediction ${index + 1} · ${game.title}`);
      const pre = document.createElement("pre");
      const code = element("code", "language-java", game.code.replaceAll("\\n", "\n"));
      pre.append(code);
      const choices = buildRadioChoices(["A · Compiles successfully", "B · Compile-time access error", "C · Runtime exception", "D · Compiles but prints nothing"], `prediction-${index}`);
      choices.querySelectorAll("input").forEach((input) => {
        input.value = input.value[0];
      });
      const button = element("button", "prediction-submit", "Check prediction");
      button.type = "submit";
      const feedback = element("p", "challenge-feedback", "Choose A, B, C, or D.");
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      card.append(title, pre, choices, button, feedback);
      card.addEventListener("submit", (event) => {
        event.preventDefault();
        const selected = card.querySelector("input:checked");
        if (!selected) {
          feedback.textContent = "Choose an option before checking.";
          return;
        }
        const correct = selected.value === game.answer;
        card.classList.toggle("is-correct", correct);
        card.classList.toggle("is-incorrect", !correct);
        feedback.textContent = `${correct ? "Correct." : `Answer ${game.answer}.`} ${game.explanation}`;
      });
      container.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(container);
  }
  renderPredictionGames();

  function renderDebugExercises() {
    const container = document.getElementById("debug-exercises");
    if (!container) return;
    debuggingExercises.forEach((exercise, index) => {
      const card = element("article", "interactive-card debug-card");
      card.append(element("h3", "", `Debug ${index + 1} · ${exercise.title}`));
      const pre = document.createElement("pre");
      const code = element("code", "language-java", exercise.code.replaceAll("\\n", "\n"));
      pre.append(code);
      const details = document.createElement("details");
      details.append(element("summary", "", "Reveal the issue and fix"));
      const solution = element("div", "debug-solution");
      solution.append(element("p", "", `Issue: ${exercise.issue}`), element("p", "", `Fix: ${exercise.fix}`));
      details.append(solution);
      card.append(pre, details);
      container.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(container);
  }
  renderDebugExercises();

  function renderScenarios() {
    const container = document.getElementById("scenario-explorer");
    if (!container) return;
    scenarios.forEach((scenario) => {
      const card = element("article", "scenario-card");
      card.append(element("h3", "", scenario.title), element("p", "", scenario.summary));
      const details = document.createElement("details");
      details.append(element("summary", "", "Explore recommended access"));
      details.append(element("p", "scenario-recommendation", scenario.recommendation));
      card.append(details);
      container.append(card);
    });
  }
  renderScenarios();

  const accessRules = {
    "same-class": { public: true, protected: true, package: true, private: true },
    "same-package": { public: true, protected: true, package: true, private: false },
    "other-package": { public: true, protected: false, package: false, private: false },
    "child-other-package": { public: true, protected: true, package: false, private: false },
  };
  const callerLabels = {
    "same-class": "Employee itself",
    "same-package": "Manager in the same package",
    "other-package": "Admin in another package",
    "child-other-package": "Employee subclass in another package",
  };
  const modifierLabels = { public: "public", protected: "protected", package: "package-private", private: "private" };
  document.getElementById("package-check")?.addEventListener("click", () => {
    const caller = document.getElementById("package-caller").value;
    const modifier = document.getElementById("package-modifier").value;
    const allowed = accessRules[caller][modifier];
    const result = document.getElementById("package-result");
    result.classList.toggle("is-allowed", allowed);
    result.classList.toggle("is-blocked", !allowed);
    const receiverNote = caller === "child-other-package" && modifier === "protected"
      ? " Protected works here only through this or a qualifying subclass-typed receiver."
      : "";
    result.textContent = `${modifierLabels[modifier]} access from ${callerLabels[caller]}: ${allowed ? "ALLOWED." : "BLOCKED by Java access rules."}${receiverNote}`;
  });

  const inheritanceAccess = {
    declaring: { public: true, protected: true, package: true, private: true },
    "same-package": { public: true, protected: true, package: true, private: false },
    "subclass-same": { public: true, protected: true, package: true, private: false },
    "subclass-other": { public: true, protected: true, package: false, private: false },
    "unrelated-other": { public: true, protected: false, package: false, private: false },
  };
  function updateInheritanceSimulator() {
    const context = document.getElementById("inheritance-context").value;
    const results = document.getElementById("inheritance-outcomes");
    results.replaceChildren();
    ["public", "protected", "package", "private"].forEach((modifier) => {
      const allowed = inheritanceAccess[context][modifier];
      const item = element("div", `inheritance-outcome ${allowed ? "allowed" : "blocked"}`);
      item.append(element("strong", "", modifierLabels[modifier]), element("span", "", allowed ? "Accessible" : "Not accessible"));
      results.append(item);
    });
  }
  document.getElementById("inheritance-context")?.addEventListener("change", updateInheritanceSimulator);
  updateInheritanceSimulator();

  document.querySelectorAll(".matrix-mode").forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.mode;
      const active = button.getAttribute("aria-pressed") !== "true";
      body.classList.remove("matrix-highlight-accessible", "matrix-highlight-restricted");
      document.querySelectorAll(".matrix-mode").forEach((control) => control.setAttribute("aria-pressed", "false"));
      if (active) {
        body.classList.add(`matrix-highlight-${mode}`);
        button.setAttribute("aria-pressed", "true");
      }
      document.getElementById("matrix-status").textContent = active
        ? `${mode === "accessible" ? "Accessible" : "Restricted"} cells are emphasized.`
        : "Highlighting cleared; all access rules remain visible.";
    });
  });

  document.getElementById("interview-notes-toggle")?.addEventListener("click", (event) => {
    const button = event.currentTarget;
    const active = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(active));
    body.classList.toggle("interview-notes-mode", active);
    button.textContent = active ? "Hide interview notes" : "Interview notes mode";
    document.getElementById("matrix-status").textContent = active
      ? "Interview notes are visible beside the access matrix."
      : "Interview notes are hidden.";
  });

  document.querySelectorAll(".comparison-filter").forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      document.querySelectorAll(".comparison-filter").forEach((control) => {
        control.setAttribute("aria-pressed", String(control === button));
      });
      const table = document.getElementById("modifier-comparison");
      table.classList.remove("focus-scope", "focus-security", "focus-enterprise");
      if (filter !== "all") table.classList.add(`focus-${filter}`);
    });
  });

  document.querySelectorAll(".reveal-button[data-reveal]").forEach((button) => {
    button.addEventListener("click", () => {
      const panel = document.getElementById(button.dataset.reveal);
      const willShow = panel.hidden;
      panel.hidden = !willShow;
      button.setAttribute("aria-expanded", String(willShow));
      if (button.dataset.reveal === "project-reference") {
        button.textContent = willShow ? "Hide the reference implementation sketch" : "Reveal a reference implementation sketch";
      } else {
        button.textContent = willShow ? "Hide the full package rules" : "Reveal the full package rules";
      }
    });
  });

  const memoryButton = document.getElementById("memory-toggle");
  const memoryFlow = document.getElementById("memory-animation");
  memoryButton?.addEventListener("click", () => {
    memoryFlow.classList.remove("is-running");
    void memoryFlow.offsetWidth;
    memoryFlow.classList.add("is-running");
    memoryButton.setAttribute("aria-pressed", "true");
    memoryButton.textContent = "Flow animated";
    window.setTimeout(() => {
      memoryFlow.classList.remove("is-running");
      memoryButton.setAttribute("aria-pressed", "false");
      memoryButton.textContent = "Animate reference and getter flow";
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 1800);
  });

  function addCopyButtons(root) {
    root.querySelectorAll("pre code").forEach((code) => {
      const pre = code.closest("pre");
      if (!pre || pre.querySelector(".copy-code")) return;
      pre.classList.add("copyable");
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

  const slideFrame = document.getElementById("access-slides");
  const dots = document.querySelector(".slide-dots");
  let activeSlide = 0;
  function renderSlides() {
    if (!slideFrame || !dots) return;
    slideFrame.replaceChildren();
    dots.replaceChildren();
    slides.forEach((slide, index) => {
      const panel = element("div", `slide${index === 0 ? " active" : ""}`);
      panel.dataset.slide = String(index);
      panel.append(element("span", "slide-number", `${String(index + 1).padStart(2, "0")} / ${slides.length}`));
      panel.append(element("h3", "", slide.title), element("p", "", slide.explanation));
      const pre = document.createElement("pre");
      pre.append(element("code", "language-java", slide.code.replaceAll("\\n", "\n")));
      const visual = element("div", "slide-visual");
      visual.append(element("span", "", slide.visual));
      panel.append(pre, visual, element("p", "", `Real-life analogy: ${slide.analogy}`));
      panel.append(element("p", "interview-tip", `Interview tip: ${slide.tip}`));
      slideFrame.append(panel);
      const dot = element("button", "", "");
      dot.type = "button";
      dot.setAttribute("aria-label", `Show slide ${index + 1} of ${slides.length}`);
      dot.addEventListener("click", () => showSlide(index));
      dots.append(dot);
    });
    if (window.Prism) window.Prism.highlightAllUnder(slideFrame);
    showSlide(0);
  }

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slideFrame.querySelectorAll(".slide").forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeSlide;
      slide.classList.toggle("active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });
    Array.from(dots.children).forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === activeSlide);
      dot.setAttribute("aria-current", dotIndex === activeSlide ? "step" : "false");
    });
  }
  renderSlides();
  addCopyButtons(slideFrame);
  document.getElementById("previous-slide")?.addEventListener("click", () => showSlide(activeSlide - 1));
  document.getElementById("next-slide")?.addEventListener("click", () => showSlide(activeSlide + 1));
  slideFrame?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showSlide(activeSlide - 1);
    if (event.key === "ArrowRight") showSlide(activeSlide + 1);
  });

  const interviewButton = document.getElementById("interview-mode-toggle");
  interviewButton?.addEventListener("click", () => {
    const enabled = interviewButton.getAttribute("aria-pressed") !== "true";
    interviewButton.setAttribute("aria-pressed", String(enabled));
    interviewButton.textContent = enabled ? "🎯 Interview Mode: On" : "🎯 Interview Mode: Off";
    body.classList.toggle("interview-mode", enabled);
    document.querySelectorAll("#interview details").forEach((detail) => { detail.open = enabled; });
  });

  function updateReadingProgress() {
    if (!progress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${scrollable > 0 ? window.scrollY / scrollable * 100 : 0}%`;
  }
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();
})();
