(() => {
  const body = document.body;
  const progressBar = document.getElementById("reading-progress");
  const quizAnnouncement = document.getElementById("abstraction-quiz-announcement");
  const quizStorageKey = "java-abstraction-quizzes-v1";
  const decisionStorageKey = "java-abstraction-decisions-v1";
  const quizState = { completed: [] };
  const decisionState = { completed: [] };
  let storageAvailable = true;

  const quizzes = [
    { id: "abstraction-q1", group: "foundation", prompt: "What is the central goal of abstraction?", choices: ["Expose essential behavior and hide incidental implementation", "Hide every public method", "Make every class abstract", "Store all fields as private"], answer: "Expose essential behavior and hide incidental implementation", explanation: "Abstraction defines a useful contract while callers remain independent of implementation details." },
    { id: "abstraction-q2", group: "foundation", prompt: "Which Java constructs commonly express abstractions?", choices: ["Interfaces and abstract classes", "Only enums", "Only private methods", "Packages and imports"], answer: "Interfaces and abstract classes", explanation: "Interfaces and abstract classes can define contracts at different levels of shared state and implementation." },
    { id: "abstraction-q3", group: "foundation", prompt: "Does abstraction require inheritance?", choices: ["Yes, always", "No; interfaces and composition can define boundaries too", "Only in Java 17", "Only for Spring"], answer: "No; interfaces and composition can define boundaries too", explanation: "Abstraction is a design principle; class inheritance is only one possible mechanism." },
    { id: "abstraction-q4", group: "abstract-class", prompt: "Can an abstract class have a constructor and concrete methods?", choices: ["Yes", "No", "Only if it has no fields", "Only if the constructor is static"], answer: "Yes", explanation: "An abstract class can initialize shared state and provide shared concrete behavior to subclasses." },
    { id: "abstraction-q5", group: "abstract-class", prompt: "Can you instantiate an abstract class directly with `new`?", choices: ["Yes", "No", "Only from a subclass", "Only with a public constructor"], answer: "No", explanation: "An abstract class cannot be instantiated directly, though its constructor runs when a subclass is constructed." },
    { id: "abstraction-q6", group: "abstract-methods", prompt: "What must a concrete subclass do with inherited abstract methods?", choices: ["Implement them or remain abstract", "Delete them", "Make them static", "Make the class final"], answer: "Implement them or remain abstract", explanation: "A non-abstract class must provide concrete implementations for inherited abstract methods." },
    { id: "abstraction-q7", group: "abstract-methods", prompt: "Which modifier conflicts with an abstract method?", choices: ["public", "protected", "final", "none of these"], answer: "final", explanation: "An abstract method must be implemented or overridden; final forbids overriding." },
    { id: "abstraction-q8", group: "interfaces", prompt: "How many interfaces can one Java class implement?", choices: ["One", "Two", "Any number", "None"], answer: "Any number", explanation: "A class may implement multiple interfaces, allowing it to provide several independent capabilities." },
    { id: "abstraction-q9", group: "interfaces", prompt: "Can an interface contain a default method implementation?", choices: ["Yes", "No", "Only before Java 8", "Only if it is private"], answer: "Yes", explanation: "Java interfaces support default methods, as well as static and private methods." },
    { id: "abstraction-q10", group: "interfaces", prompt: "What is true of a field declared in an interface?", choices: ["It is implicitly public static final", "It is an instance field", "It is implicitly private", "It can be reassigned by implementers"], answer: "It is implicitly public static final", explanation: "Interfaces do not hold per-instance fields; interface fields are constants." },
    { id: "abstraction-q11", group: "principles", prompt: "What does encapsulation focus on most directly?", choices: ["Controlling access to internal state and implementation", "Defining every subtype", "Choosing a runtime implementation", "Converting methods to static"], answer: "Controlling access to internal state and implementation", explanation: "Encapsulation controls how state and implementation are accessed; abstraction defines essential behavior." },
    { id: "abstraction-q12", group: "principles", prompt: "What does inheritance describe?", choices: ["A subtype relationship and a mechanism to specialize behavior", "The definition of a contract only", "Dependency injection", "A database schema"], answer: "A subtype relationship and a mechanism to specialize behavior", explanation: "Inheritance is a language mechanism; abstraction is the design goal of a useful boundary." },
    { id: "abstraction-q13", group: "principles-extra", prompt: "Why should implementations of one interface be behaviorally substitutable?", choices: ["Clients rely on the contract's semantics, not just signatures", "The compiler requires equal field layouts", "It makes all methods static", "It avoids constructors"], answer: "Clients rely on the contract's semantics, not just signatures", explanation: "Matching signatures is not enough if implementations violate expected outcomes or failure behavior." },
    { id: "abstraction-q14", group: "principles-extra", prompt: "Does dependency injection by itself guarantee a good abstraction?", choices: ["Yes", "No; the boundary and contract still need sound design", "Only with interfaces", "Only with Spring"], answer: "No; the boundary and contract still need sound design", explanation: "A container can wire objects, but it cannot make a leaky or incoherent contract useful." },
    { id: "abstraction-q15", group: "polymorphism", prompt: "When calling an overridden instance method through an interface reference, what chooses the implementation?", choices: ["The runtime object's concrete type", "The variable's declared type only", "The package name", "The method's return type"], answer: "The runtime object's concrete type", explanation: "Dynamic dispatch invokes the overriding implementation belonging to the runtime object." },
    { id: "abstraction-q16", group: "polymorphism", prompt: "What is a principal benefit of programming against a contract?", choices: ["Implementations can vary without changing every caller", "No class needs tests", "All methods become compile-time constants", "Inheritance is mandatory"], answer: "Implementations can vary without changing every caller", explanation: "A stable contract reduces coupling between callers and concrete choices." },
    { id: "abstraction-q17", group: "enterprise", prompt: "What is a repository abstraction useful for?", choices: ["Separating application behavior from storage mechanics", "Replacing all domain models", "Making SQL queries faster automatically", "Eliminating validation"], answer: "Separating application behavior from storage mechanics", explanation: "A repository port can isolate storage details when that boundary serves the application." },
    { id: "abstraction-q18", group: "enterprise", prompt: "Should every class automatically have an interface with the same methods?", choices: ["Yes", "No; introduce contracts where they clarify a real boundary or variation", "Only in enterprise apps", "Only for final classes"], answer: "No; introduce contracts where they clarify a real boundary or variation", explanation: "An interface without a client-facing purpose can add indirection without value." },
    { id: "abstraction-q19", group: "spring", prompt: "How can an abstraction help unit testing?", choices: ["A test can supply a focused fake implementation", "It prevents method calls", "It requires a database", "It removes all runtime behavior"], answer: "A test can supply a focused fake implementation", explanation: "A well-designed dependency contract allows isolated tests without external infrastructure." },
    { id: "abstraction-q20", group: "spring", prompt: "What is an appropriate controller responsibility?", choices: ["Translate web input and delegate the use case", "Contain all persistence and provider logic", "Choose SQL syntax for every operation", "Own every business invariant"], answer: "Translate web input and delegate the use case", explanation: "Controllers should stay at the web boundary and delegate application behavior to appropriate services." },
  ];

  const decisions = [
    { prompt: "Different payment providers must support one focused `charge` operation. Is a `PaymentProcessor` interface a useful contract?", answer: "Yes", reason: "This models a real capability and allows the caller to choose among interchangeable providers." },
    { prompt: "Email and SMS implementations share only a `send` capability. Should they be forced into one abstract class with unrelated shared state?", answer: "No", reason: "A focused interface models the cross-cutting capability without inventing a class-family relationship." },
    { prompt: "Several closely related report exporters share validated configuration and substantial common behavior. Could an abstract base class be appropriate?", answer: "Yes", reason: "Shared state and implementation in a related family can justify an abstract class." },
    { prompt: "Should an interface be created for every class even when there is one caller, no variation, and no meaningful boundary?", answer: "No", reason: "Avoid speculative abstraction; add a contract when it improves a real change, testing, or ownership boundary." },
    { prompt: "Should an order service depend directly on a vendor-specific SDK request type in its public business contract?", answer: "No", reason: "Translate vendor details at an adapter boundary so the application contract speaks in domain terms." },
    { prompt: "Should a repository port separate application policy from persistence when you need database substitution and focused tests?", answer: "Yes", reason: "The abstraction earns its cost by isolating storage and enabling test substitutes." },
    { prompt: "Should a huge interface with dozens of unrelated operations be split into cohesive client capabilities?", answer: "Yes", reason: "Smaller focused contracts avoid forcing clients and implementations to depend on unrelated behavior." },
    { prompt: "Does adding `@Service` to a concrete class mean the application must also introduce a matching interface?", answer: "No", reason: "Spring can manage concrete classes; introduce an interface for a meaningful contract, not as ceremony." },
    { prompt: "Should a controller contain SQL, payment-provider calls, and all business rules so there are fewer abstractions?", answer: "No", reason: "Keep web translation at the controller and put application/domain behavior behind appropriate boundaries." },
    { prompt: "Would an interface help test a service that coordinates an external clock and payment gateway?", answer: "Yes", reason: "Those are meaningful external boundaries that can be substituted in deterministic tests." },
    { prompt: "Should a capability interface expose vendor SDK objects when clients do not need them?", answer: "No", reason: "Vendor types leak implementation details and couple callers to the provider." },
    { prompt: "Should a subtype implementation honor the behavior and failure semantics documented by its contract?", answer: "Yes", reason: "Substitutability requires semantic consistency, not just method-signature compatibility." },
    { prompt: "If multiple behaviors vary independently, is composing small strategies often preferable to a deep inheritance tree?", answer: "Yes", reason: "Composition lets independent policies vary without multiplying subclasses." },
    { prompt: "Should a public service contract communicate meaningful domain outcomes and expected failures?", answer: "Yes", reason: "Clients need the semantics to use the abstraction safely and consistently." },
    { prompt: "Should an abstract class be selected only because it is called `BaseSomething`, even when subclasses share no state or behavior?", answer: "No", reason: "Choose an abstraction from the relationship and client need, not a naming convention." },
  ];

  const predictions = [
    { title: "Instantiate an abstract class", code: "abstract class Shape { abstract double area(); }\nShape s = new Shape();", answer: "B", explanation: "Compile-time error: an abstract class cannot be instantiated directly." },
    { title: "Concrete subclass implements method", code: "abstract class Shape { abstract double area(); }\nclass Circle extends Shape { double area() { return 1; } }", answer: "A", explanation: "It compiles; the concrete subclass provides the inherited abstract method." },
    { title: "Leave method unimplemented in concrete class", code: "abstract class Shape { abstract double area(); }\nclass Circle extends Shape { }", answer: "B", explanation: "Compile-time error: Circle must implement area() or itself be abstract." },
    { title: "Abstract class with concrete method only", code: "abstract class Helper { int twice(int n) { return n * 2; } }\nSystem.out.println(new Helper() { }.twice(3));", answer: "A", explanation: "It compiles: an abstract class may have no abstract methods, and an anonymous subclass can instantiate it." },
    { title: "Implement two interfaces", code: "interface A { void a(); }\ninterface B { void b(); }\nclass C implements A, B { public void a() {} public void b() {} }", answer: "A", explanation: "It compiles; a class may implement multiple interfaces." },
    { title: "Assign to an interface field", code: "interface Limits { int MAX = 10; }\nclass Demo { void run() { Limits.MAX = 20; } }", answer: "B", explanation: "Compile-time error: interface fields are implicitly final." },
    { title: "Inherit a default method", code: "interface Label { default String text() { return \"item\"; } }\nclass Product implements Label { }\nSystem.out.println(new Product().text());", answer: "A", explanation: "It compiles; Product inherits the interface's default implementation." },
    { title: "Abstract and final method", code: "abstract class Base { abstract final void run(); }", answer: "B", explanation: "Compile-time error: abstract requires implementation while final forbids overriding." },
    { title: "Runtime implementation dispatch", code: "interface Task { String run(); }\nclass FastTask implements Task { public String run() { return \"fast\"; } }\nTask t = new FastTask();\nSystem.out.println(t.run());", answer: "A", explanation: "It compiles and prints fast; dynamic dispatch uses the runtime implementation." },
    { title: "Conflicting default methods", code: "interface A { default void go() {} }\ninterface B { default void go() {} }\nclass C implements A, B { }", answer: "B", explanation: "Compile-time error: C must resolve the conflicting defaults by overriding go()." },
    { title: "Call a static interface method on an instance", code: "interface Tools { static int twice(int n) { return n * 2; } }\nTools tools = null;\nSystem.out.println(tools.twice(3));", answer: "B", explanation: "Compile-time error: interface static methods are called through the interface name, Tools.twice(...)." },
    { title: "Abstract superclass constructor", code: "abstract class Base { Base() { System.out.print(\"base \"); } }\nclass Child extends Base { }\nnew Child();", answer: "A", explanation: "It compiles; constructing Child invokes the abstract superclass constructor." },
    { title: "Private helper in interface", code: "interface Check { private boolean ok(String s) { return s != null; } default boolean test(String s) { return ok(s); } }", answer: "A", explanation: "It compiles on Java 9+; private interface methods can support default/static methods." },
    { title: "Record implements an interface", code: "interface HasId { int id(); }\nrecord UserId(int id) implements HasId { }\nSystem.out.println(new UserId(7).id());", answer: "A", explanation: "It compiles on Java 17; the record accessor satisfies the interface method." },
    { title: "Interface reference to concrete instance", code: "interface Sender { String send(); }\nclass ConsoleSender implements Sender { public String send() { return \"ok\"; } }\nSender sender = new ConsoleSender();", answer: "A", explanation: "It compiles; a concrete instance can be assigned to a compatible interface reference." },
  ];

  const debugging = [
    { title: "Constructing an abstract type", code: "abstract class Vehicle { }\nVehicle v = new Vehicle();", issue: "An abstract class cannot be instantiated directly.", fix: "Instantiate a concrete subtype such as ElectricVehicle." },
    { title: "Missing abstract implementation", code: "abstract class Shape { abstract double area(); }\nclass Circle extends Shape { }", issue: "Circle is concrete but does not implement the inherited abstract method.", fix: "Implement area() or declare Circle abstract." },
    { title: "Reducing method visibility", code: "interface Sender { void send(); }\nclass EmailSender implements Sender { void send() {} }", issue: "Interface methods are public; an implementation cannot provide weaker package-private visibility.", fix: "Declare the implementation `public void send()`." },
    { title: "Contradictory method modifiers", code: "abstract class Base { abstract final void process(); }", issue: "An abstract method must be implemented, while final prevents overriding.", fix: "Remove final if subclasses must implement it, or provide a concrete final method." },
    { title: "Default method conflict", code: "interface A { default void run() {} }\ninterface B { default void run() {} }\nclass Worker implements A, B { }", issue: "The class inherits two unrelated defaults with the same signature.", fix: "Override run() in Worker and explicitly choose or combine the behavior." },
    { title: "Calling interface static method through object", code: "interface MathOps { static int twice(int n) { return n * 2; } }\nnew MathOps() { }.twice(4);", issue: "Static interface methods are not inherited as instance methods.", fix: "Call MathOps.twice(4) using the declaring interface name." },
    { title: "Trying to mutate interface constant", code: "interface Config { int PORT = 8080; }\nConfig.PORT = 9090;", issue: "Interface fields are implicitly public, static, and final.", fix: "Use external runtime configuration if the port must vary." },
    { title: "Oversized capability contract", code: "interface SystemManager { void email(); void charge(); void store(); void print(); void ship(); }", issue: "Unrelated operations force clients and implementers to depend on methods they may not need.", fix: "Split into cohesive capability interfaces with focused clients." },
    { title: "Vendor details leak through the port", code: "interface PaymentPort { VendorSdkReceipt pay(VendorSdkRequest request); }", issue: "Callers are still coupled to vendor SDK types despite the interface.", fix: "Translate to application-owned command and result types at the adapter boundary." },
    { title: "Inheritance for an unrelated capability", code: "class EmailSender extends DatabaseConnection { }", issue: "The relationship is not a sound subtype merely because EmailSender needs data access.", fix: "Compose a repository dependency or implement a focused sending contract." },
    { title: "Concrete class leaks from factory", code: "MySqlRepository createRepository() { return new MySqlRepository(); }", issue: "Callers still depend on the concrete persistence implementation.", fix: "Return an application-owned repository abstraction when substitution is a real requirement." },
    { title: "Service hard-codes an adapter", code: "class OrderService { private final SqlOrderRepository repo = new SqlOrderRepository(); }", issue: "The high-level service creates and depends directly on a low-level database detail.", fix: "Inject an OrderRepository contract; let composition/configuration choose the adapter." },
    { title: "Private abstract method", code: "abstract class Base { private abstract void execute(); }", issue: "A private method is not inherited for a subclass to implement.", fix: "Use protected/public abstract visibility appropriate to the extension contract." },
    { title: "Record misses required contract method", code: "interface Identified { long id(); }\nrecord Person(String name) implements Identified { }", issue: "Person does not provide the required id() method.", fix: "Add a record component named id or implement id() explicitly." },
    { title: "Implementation violates documented behavior", code: "interface Cache { String get(String key); }\nclass AlwaysNullCache implements Cache { public String get(String key) { return null; } }", issue: "The implementation may break callers if the contract promises a present value or a documented miss outcome.", fix: "Specify semantics for hits, misses, and failures, then ensure each implementation honors them." },
  ];

  const scenarios = [
    { title: "Payments", summary: "Support cards, wallets, and bank transfers behind one checkout flow.", good: "A focused payment contract with a domain command/result and provider adapters.", avoid: "A giant payment interface exposing every vendor SDK operation to every caller.", prompt: "Which detail should checkout depend on?", answer: "Payment capability, not a vendor SDK." },
    { title: "Notifications", summary: "Deliver email, SMS, and push messages from different workflows.", good: "A cohesive notification capability with clearly defined delivery outcomes.", avoid: "A base class that forces unrelated channels to share mutable state.", prompt: "Should independent senders share a capability?", answer: "Yes, use a small interface when clients need the same operation." },
    { title: "Data storage", summary: "Switch storage or use an in-memory implementation in tests.", good: "An application-owned repository port around required domain operations.", avoid: "A generic CRUD abstraction that leaks SQL details and fits no actual caller.", prompt: "What belongs behind the port?", answer: "The persistence mechanism; expose domain-relevant queries and commands." },
    { title: "Shipping", summary: "Add delivery methods whose pricing policies can vary independently.", good: "Compose a shipping-rate strategy with a checkout use case.", avoid: "A subclass for every combination of region, carrier, and discount.", prompt: "How should independent policies vary?", answer: "Compose focused strategies behind contracts." },
    { title: "Spring application", summary: "Keep controllers testable and application logic outside the HTTP layer.", good: "Use a service contract where there is a meaningful application boundary and test seam.", avoid: "Adding an interface for every bean just because the project uses Spring.", prompt: "What determines whether the interface is worth keeping?", answer: "A useful contract, variation point, or dependency boundary—not the annotation." },
  ];

  const slides = [
    { title: "Why Abstraction Exists", explain: "Expose essential behavior while hiding machinery that callers do not need.", code: "car.start(); car.brake();", diagram: "driver controls → stable interface → hidden engine details", example: "A driver uses pedals without managing piston timing.", tip: "Define abstraction as contract and separation of concerns, not just hiding code." },
    { title: "Abstract Classes", explain: "Use a shared base type when a related family has common state or implementation.", code: "abstract class Notification { }", diagram: "base state + common behavior + subtype hooks", example: "Email and SMS jobs share validated recipient data.", tip: "An abstract class can have constructors and concrete methods." },
    { title: "Abstract Methods", explain: "Declare behavior that concrete subclasses must implement.", code: "abstract double area();", diagram: "declare obligation → concrete override", example: "Each shape calculates area using its own representation.", tip: "A concrete subclass must implement inherited abstract methods." },
    { title: "Interfaces", explain: "Represent a capability or client contract that multiple types can implement.", code: "interface PaymentProcessor { Receipt charge(...); }", diagram: "one capability → many unrelated implementers", example: "Card and wallet adapters share the checkout contract.", tip: "Interfaces also support default, static, and private methods." },
    { title: "Contract vs Implementation", explain: "Keep a client stable while implementations change behind a contract.", code: "Storage storage = new MemoryStorage();", diagram: "client → port → SQL / memory / remote adapter", example: "Use an in-memory repository in unit tests.", tip: "Do not leak implementation/vendor types through the abstraction." },
    { title: "Abstraction and Encapsulation", explain: "Abstraction defines what callers can do; encapsulation controls access to internals.", code: "deposit(amount) → validate → private balance", diagram: "public behavior outside · protected state inside", example: "An account exposes withdraw rather than public balance mutation.", tip: "They complement one another but are not synonyms." },
    { title: "Polymorphism", explain: "A call through a contract dispatches to the runtime implementation.", code: "processor.charge(command);", diagram: "same call → different provider behavior", example: "Checkout uses card or wallet without branching on concrete class.", tip: "The runtime type selects overridden instance behavior." },
    { title: "Enterprise Boundaries", explain: "Introduce contracts where substitution, ownership, or testing benefits justify them.", code: "OrderService → OrderRepository", diagram: "application policy ↔ adapter boundary", example: "Replace SQL repository with a fake in a focused test.", tip: "An interface for every class is not a design goal." },
    { title: "Spring Boot", explain: "Dependency injection wires concrete implementations to meaningful service contracts.", code: "OrderService service;", diagram: "HTTP controller → use case → repository port", example: "A controller delegates to an application service.", tip: "Spring does not require an interface for every bean." },
    { title: "Best Practices", explain: "Keep abstractions small, semantic, and aligned with client needs.", code: "interface ShippingRate { int quote(...); }", diagram: "cohesive contract ✓ · speculative indirection ✕", example: "Compose rate strategies instead of growing a deep class tree.", tip: "Choose the smallest boundary that supports the expected change." },
  ];

  function node(tag, className = "", text = "") {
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
    const score = quizState.completed.length;
    const xp = score * 10 + decisionState.completed.length * 5;
    const scoreText = `${score} / ${quizzes.length}`;
    document.getElementById("abstraction-quiz-score").textContent = scoreText;
    document.getElementById("quiz-summary-score").textContent = `${scoreText} correct`;
    document.getElementById("quiz-summary-xp").textContent = `${xp} XP`;
    document.getElementById("abstraction-xp").textContent = `${xp} XP`;
    const progress = document.getElementById("abstraction-quiz-progress");
    progress.value = score;
    progress.setAttribute("aria-valuetext", `${score} of ${quizzes.length} checkpoints correct`);
    document.getElementById("abstraction-decision-count").textContent =
      `${decisionState.completed.length} / ${decisions.length} design challenges`;
  }

  function buildChoices(choices, name) {
    const wrapper = node("div", "choice-list");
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
    const form = node("form", "quiz-question");
    const fieldset = document.createElement("fieldset");
    fieldset.append(node("legend", "", `${index + 1}. ${quiz.prompt}`));
    fieldset.append(buildChoices(quiz.choices, quiz.id));
    const submit = node("button", "", "Check answer");
    submit.type = "submit";
    const feedback = node("p", "quiz-feedback", "Choose one answer.");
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
      if (slot) slot.append(buildQuiz(quiz, index));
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
      const card = node("article", "scenario-card");
      card.append(node("h3", "", scenario.title), node("p", "", scenario.summary));
      const details = document.createElement("details");
      details.append(node("summary", "", "Explore the abstraction boundary"));
      const recommendation = node("div", "scenario-recommendation");
      recommendation.append(
        node("p", "", `Good fit: ${scenario.good}`),
        node("p", "", `Avoid: ${scenario.avoid}`),
        node("p", "", `Question: ${scenario.prompt}`),
        node("p", "", `Design answer: ${scenario.answer}`),
      );
      details.append(recommendation);
      card.append(details);
      container.append(card);
    });
  }

  function renderPredictions() {
    const container = document.getElementById("prediction-games");
    predictions.forEach((game, index) => {
      const form = node("form", "interactive-card prediction-card");
      form.append(node("h3", "", `Prediction ${index + 1} · ${game.title}`));
      const pre = document.createElement("pre");
      pre.append(node("code", "language-java", game.code));
      form.append(pre);
      const choices = buildChoices([
        "A · Compiles successfully",
        "B · Compile-time error",
        "C · Runtime exception",
        "D · Compiles, but contract behavior is incorrect",
      ], `prediction-${index}`);
      choices.querySelectorAll("input").forEach((input) => { input.value = input.value[0]; });
      const submit = node("button", "", "Check prediction");
      submit.type = "submit";
      const feedback = node("p", "challenge-feedback", "Choose A, B, C, or D.");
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
      const form = node("form", "interactive-card decision-card");
      form.append(node("h3", "", `Challenge ${index + 1}`), node("p", "", challenge.prompt));
      form.append(buildChoices(["Yes", "No"], `design-${index}`));
      const submit = node("button", "", "Check design");
      submit.type = "submit";
      const feedback = node("p", "challenge-feedback", "Choose yes or no.");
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
        feedback.textContent = `Good design. ${challenge.reason}`;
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
          feedback.textContent = `Reconsider the trade-off. ${challenge.reason}`;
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
      const card = node("article", "interactive-card debug-card");
      card.append(node("h3", "", `Debug ${index + 1} · ${challenge.title}`));
      const pre = document.createElement("pre");
      pre.append(node("code", "language-java", challenge.code));
      const details = document.createElement("details");
      details.append(node("summary", "", "Reveal diagnosis and fix"));
      const solution = node("div", "debug-solution");
      solution.append(
        node("p", "", `Issue: ${challenge.issue}`),
        node("p", "", `Fix: ${challenge.fix}`),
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

  const implementation = document.getElementById("processor-choice");
  const dispatchTarget = document.getElementById("dispatch-target");
  const dispatchStatus = document.getElementById("dispatch-status");
  const implementationNames = {
    card: "CardProcessor",
    wallet: "WalletProcessor",
    bank: "BankTransferProcessor",
  };
  document.getElementById("run-dispatch").addEventListener("click", () => {
    const name = implementationNames[implementation.value];
    dispatchTarget.textContent = name;
    dispatchStatus.textContent = `The client still calls PaymentProcessor.charge(amount); runtime dispatch selects ${name}.`;
  });

  const slidesContainer = document.getElementById("abstraction-slides");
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
      dot.setAttribute("aria-current", dotIndex === activeSlide ? "step" : "false");
    });
  }

  slides.forEach((slide, index) => {
    const panel = node("article", `slide${index === 0 ? " active" : ""}`);
    panel.setAttribute("aria-hidden", String(index !== 0));
    panel.append(
      node("span", "slide-number", `${String(index + 1).padStart(2, "0")} / ${slides.length}`),
      node("h3", "", slide.title),
      node("p", "", slide.explain),
    );
    const pre = document.createElement("pre");
    pre.append(node("code", "language-java", slide.code));
    panel.append(pre, node("div", "slide-diagram", `Diagram: ${slide.diagram}`));
    panel.append(node("p", "slide-example", `Enterprise example: ${slide.example}`));
    panel.append(node("p", "slide-interview", `Interview tip: ${slide.tip}`));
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

  function addCopyButtons(root) {
    root.querySelectorAll("pre code").forEach((code) => {
      const pre = code.closest("pre");
      if (!pre || pre.querySelector(".copy-code")) return;
      const button = node("button", "copy-code", "Copy");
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
    if (!progressBar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  }

  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();
})();
