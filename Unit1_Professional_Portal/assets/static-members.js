(() => {
  const body = document.body;
  const readingProgress = document.getElementById("reading-progress");
  const quizNotice = document.getElementById("static-quiz-announcement");
  const quizKey = "java-static-members-quiz-v1";
  const decisionKey = "java-static-members-decisions-v1";
  const quizState = { completed: [] };
  const decisionState = { completed: [] };
  let canSaveQuiz = true;
  let canSaveDecisions = true;

  const quizzes = [
    { id: "static-q1", group: "memory", prompt: "How many copies of a static field exist per loaded class definition?", choices: ["One shared field", "One per object", "One per method call", "One per thread"], answer: "One shared field", explanation: "A static field belongs to the class definition, not to each instance." },
    { id: "static-q2", group: "memory", prompt: "Does the Java specification guarantee one physical memory location called the Method Area for static field values?", choices: ["Yes, all JVMs use the same physical layout", "No, the Method Area is a logical runtime area and implementations vary", "Only on Java 17", "Only for final fields"], answer: "No, the Method Area is a logical runtime area and implementations vary", explanation: "The JVM specification describes logical runtime areas; physical storage details depend on the JVM." },
    { id: "static-q3", group: "variables", prompt: "How should shared class-level data usually be referenced for clarity?", choices: ["Through an object field", "With the declaring class name", "With this", "With super"], answer: "With the declaring class name", explanation: "Use Employee.companyName to make class ownership explicit." },
    { id: "static-q4", group: "variables", prompt: "If code assigns Employee.companyName = \"ABC\", what do existing Employee objects observe?", choices: ["Each keeps a private copy", "They observe the updated shared static value", "Only new objects observe it", "The assignment is ignored"], answer: "They observe the updated shared static value", explanation: "All instances refer to the same static field of that class definition." },
    { id: "static-q5", group: "methods", prompt: "Why can't a static method directly read an instance field?", choices: ["It has no implicit object receiver", "Static methods cannot return values", "Instance fields are encrypted", "It runs before compilation"], answer: "It has no implicit object receiver", explanation: "Pass an object reference or use an instance method when behavior needs per-object state." },
    { id: "static-q6", group: "methods", prompt: "Which method is class-level behavior?", choices: ["account.withdraw(amount)", "Math.sqrt(value)", "employee.rename(name)", "order.cancel()"], answer: "Math.sqrt(value)", explanation: "Math.sqrt is invoked on the Math class and does not depend on a Math object." },
    { id: "static-q7", group: "rules", prompt: "Which reference is unavailable inside a static method?", choices: ["A local variable", "A static field", "this", "An object parameter"], answer: "this", explanation: "A static method has no current instance, so it has no this reference." },
    { id: "static-q8", group: "rules", prompt: "Can a static method directly use a static field of its class?", choices: ["Yes", "No, never", "Only in a constructor", "Only if the field is private"], answer: "Yes", explanation: "Static code can directly access static members when normal access rules permit." },
    { id: "static-q9", group: "initialization", prompt: "In what order do static field initializers and static blocks run within one class?", choices: ["All fields, then all blocks", "Textual source order", "Alphabetically by member name", "Random JVM order"], answer: "Textual source order", explanation: "Static variable initializers and static blocks execute in their textual order." },
    { id: "static-q10", group: "initialization", prompt: "Before a subclass is initialized, what happens to its superclass?", choices: ["It initializes first", "It initializes after the subclass", "It is skipped", "It initializes once per object"], answer: "It initializes first", explanation: "Superclass initialization precedes subclass initialization." },
    { id: "static-q11", group: "nested", prompt: "What does a static nested class not have implicitly?", choices: ["A class name", "An enclosing-instance reference", "A constructor", "Static members"], answer: "An enclosing-instance reference", explanation: "A static nested class can be instantiated without a specific outer object." },
    { id: "static-q12", group: "nested", prompt: "How can a static nested class use an outer instance field?", choices: ["Directly through this", "It cannot ever use one", "Through an explicit outer-object reference", "Only through super"], answer: "Through an explicit outer-object reference", explanation: "The static nested class has no implicit outer receiver; pass or store an outer object explicitly." },
    { id: "static-q13", group: "imports", prompt: "What does `import static java.lang.Math.PI;` allow?", choices: ["Use PI without the Math qualifier", "Make PI mutable", "Import all Math instance methods", "Make Math an object"], answer: "Use PI without the Math qualifier", explanation: "A static import makes that accessible static member available by its simple name." },
    { id: "static-q14", group: "imports", prompt: "What is a concern with many wildcard static imports?", choices: ["They disable compilation", "They can obscure where unqualified names come from", "They make fields thread-safe", "They prevent method calls"], answer: "They can obscure where unqualified names come from", explanation: "Selective imports or explicit qualification can keep code easier to read." },
    { id: "static-q15", group: "utility", prompt: "Why does a utility class often have a private constructor?", choices: ["To prevent accidental instantiation", "To make all methods private", "To make it a singleton automatically", "To enable inheritance"], answer: "To prevent accidental instantiation", explanation: "A utility class with only static operations usually has no useful instances." },
    { id: "static-q16", group: "oop", prompt: "Which is a strong fit for a static utility method?", choices: ["A pure normalization function", "A method needing a database repository bean", "A user's mutable cart", "An order transaction"], answer: "A pure normalization function", explanation: "Stateless behavior that depends only on explicit arguments fits static well." },
    { id: "static-q17", group: "performance", prompt: "Is a plain static `count++` atomic across threads?", choices: ["Yes", "No", "Only with a final field", "Only in a static block"], answer: "No", explanation: "The increment is a read-modify-write sequence; use synchronization or an atomic type if needed." },
    { id: "static-q18", group: "singleton", prompt: "A static singleton is guaranteed one instance across which scope?", choices: ["Every server in a cluster", "Every JVM process", "A class definition in its defining class loader", "All deployments"], answer: "A class definition in its defining class loader", explanation: "Different class loaders or JVM processes can have distinct class state." },
    { id: "static-q19", group: "spring", prompt: "Which dependency is usually better provided by Spring injection than a static field?", choices: ["A stable compile-time constant", "A service or repository collaborator", "A pure Math helper", "A fixed protocol token"], answer: "A service or repository collaborator", explanation: "Injection makes lifecycle, configuration, substitution, and testing explicit." },
    { id: "static-q20", group: "practice", prompt: "Does a static method receive an injected instance dependency through a constructor?", choices: ["Yes, automatically", "No", "Only if public", "Only if final"], answer: "No", explanation: "Static methods do not belong to an instance and cannot receive constructor-injected instance fields." },
  ];

  const decisions = [
    { prompt: "Every employee shares one stable legal company name.", choices: ["static final constant", "static mutable field", "instance field", "local variable"], answer: "static final constant", reason: "A stable class-wide value is a good constant; do not make a company name mutable without a real runtime requirement." },
    { prompt: "Each employee has a different display name.", choices: ["static final constant", "static mutable field", "instance field", "local variable"], answer: "instance field", reason: "The name varies by employee object." },
    { prompt: "A total is used only while one method calculates a report.", choices: ["static final constant", "static mutable field", "instance field", "local variable"], answer: "local variable", reason: "Short-lived computation state should remain local to the operation." },
    { prompt: "A deployment-specific feature flag is loaded from environment configuration.", choices: ["static final constant", "static mutable field", "instance field", "injected configuration bean"], answer: "injected configuration bean", reason: "Runtime and deployment-specific configuration belongs in an explicit managed configuration object." },
    { prompt: "The maximum retry count is a stable compile-time policy for a small library.", choices: ["static final constant", "static mutable field", "instance field", "local variable"], answer: "static final constant", reason: "An immutable class-wide constant is appropriate." },
    { prompt: "A string normalizer depends only on its argument.", choices: ["static utility method", "static mutable field", "instance field", "injected repository"], answer: "static utility method", reason: "A pure function with no object state or injected dependencies is a good static method." },
    { prompt: "The currently authenticated user varies for every HTTP request.", choices: ["static mutable field", "instance or request-scoped context", "static final constant", "class initializer"], answer: "instance or request-scoped context", reason: "Per-request identity must not be stored in a process-wide static field." },
    { prompt: "A shopping cart contains one customer's current items.", choices: ["static mutable field", "instance field", "static final constant", "static block"], answer: "instance field", reason: "Cart state is customer/session-specific, not class-wide." },
    { prompt: "A single-threaded teaching example counts constructed objects.", choices: ["static counter", "local variable in main only", "instance field per employee", "static import"], answer: "static counter", reason: "A class-wide counter demonstrates shared state; production concurrency needs an explicit policy." },
    { prompt: "A cache is shared, updates at runtime, needs metrics, and must be replaceable in tests.", choices: ["public static HashMap", "injected cache service", "static final mutable map", "local variable"], answer: "injected cache service", reason: "A managed service can define concurrency, lifecycle, metrics, and test substitutions." },
    { prompt: "An application needs the current time and tests must control it.", choices: ["System.currentTimeMillis everywhere", "injected Clock", "static mutable timestamp", "static block"], answer: "injected Clock", reason: "An injected Clock makes time-dependent behavior deterministic in tests." },
    { prompt: "A private constructor is used to prevent creating a pure helper class.", choices: ["private utility constructor", "public constructor", "static mutable field", "protected instance method"], answer: "private utility constructor", reason: "A private constructor prevents unnecessary utility instances." },
    { prompt: "A database repository is needed by a business operation.", choices: ["static repository field", "constructor-injected service field", "local static import", "public static singleton"], answer: "constructor-injected service field", reason: "Dependencies should be explicit and managed by the application's dependency injection container." },
    { prompt: "A request has a temporary parsing buffer used by one method call.", choices: ["static field", "local variable", "class constant", "static nested class"], answer: "local variable", reason: "Keep temporary state inside the narrowest call scope." },
    { prompt: "A pure function formats an explicit list of employee names and has no dependencies.", choices: ["static utility method", "static mutable cache", "injected repository", "per-user field"], answer: "static utility method", reason: "Explicit inputs and no object state make a cohesive utility method a reasonable static choice." },
  ];

  const predictions = [
    { title: "Shared count write through an object", code: `class Employee {
    static int count = 1;
}
class Test {
    public static void main(String[] args) {
        Employee e1 = new Employee();
        Employee e2 = new Employee();
        e2.count = 10;
        System.out.println(e1.count);
    }
}`, answer: "A", explanation: "It prints 10. Both object-qualified expressions refer to the same static field; prefer Employee.count." },
    { title: "Static call before any object", code: `class Tools {
    static int twice(int value) { return value * 2; }
}
class Test {
    public static void main(String[] args) {
        System.out.println(Tools.twice(6));
    }
}`, answer: "A", explanation: "It compiles and prints 12; no Tools instance is needed." },
    { title: "Static method reads instance field", code: `class Employee {
    String name = "Mia";
    static void printName() {
        System.out.println(name);
    }
}`, answer: "B", explanation: "Compile-time error: a static method has no implicit Employee object from which to read name." },
    { title: "Two static blocks", code: `class Init {
    static { System.out.print("A"); }
    static { System.out.print("B"); }
    public static void main(String[] args) { }
}`, answer: "A", explanation: "It prints AB. Static initializers execute once in textual order during class initialization." },
    { title: "Static nested type", code: `class Outer {
    static class Nested { }
}
class Test {
    public static void main(String[] args) {
        new Outer.Nested();
        System.out.println("ok");
    }
}`, answer: "A", explanation: "It compiles and prints ok; the nested instance does not need an Outer instance." },
    { title: "Inner type needs an outer instance", code: `class Outer {
    class Inner { }
}
class Test {
    public static void main(String[] args) {
        new Outer.Inner();
    }
}`, answer: "B", explanation: "Compile-time error: create an Outer object first, then use outer.new Inner()." },
    { title: "this in a static method", code: `class Example {
    static void show() {
        System.out.println(this);
    }
}`, answer: "B", explanation: "Compile-time error: a static context has no this reference." },
    { title: "Final reference to a mutable collection", code: `import java.util.ArrayList;
import java.util.List;
class Names {
    static final List<String> VALUES = new ArrayList<>();
    public static void main(String[] args) {
        VALUES.add("Ada");
        System.out.println(VALUES.size());
    }
}`, answer: "A", explanation: "It compiles and prints 1. final prevents reassigning the reference, not mutating the list." },
    { title: "Static initializer reads instance field", code: `class Example {
    int number = 4;
    static { System.out.println(number); }
}`, answer: "B", explanation: "Compile-time error: a static initializer cannot directly access an instance field." },
    { title: "Explicit static import", code: `import static java.lang.Math.max;
class Test {
    public static void main(String[] args) {
        System.out.println(max(4, 9));
    }
}`, answer: "A", explanation: "It compiles and prints 9; the static import lets max be used unqualified." },
    { title: "Static method hiding", code: `class Parent {
    static String label() { return "P"; }
}
class Child extends Parent {
    static String label() { return "C"; }
}
class Test {
    public static void main(String[] args) {
        System.out.print(Parent.label() + Child.label());
    }
}`, answer: "A", explanation: "It prints PC. These are hidden static methods, selected by their type qualifiers." },
    { title: "Static field initializer then block", code: `class Example {
    static int value = mark("field");
    static { System.out.print("block"); }
    static int mark(String s) { System.out.print(s); return 1; }
    public static void main(String[] args) { }
}`, answer: "A", explanation: "It prints fieldblock: initialization follows textual order." },
    { title: "Unsynchronized shared increment", code: `class Counter {
    static int value;
    static void increment() { value++; }
}`, answer: "D", explanation: "The code compiles, but concurrent increments are not guaranteed to be atomic or produce an exact total." },
    { title: "Subclass static method", code: `class Parent {
    static String kind() { return "parent"; }
}
class Child extends Parent {
    static String kind() { return "child"; }
}`, answer: "A", explanation: "It compiles: the child hides the static method. This is not runtime overriding." },
    { title: "Superclass initializes first", code: `class Parent {
    static { System.out.print("P"); }
}
class Child extends Parent {
    static { System.out.print("C"); }
    public static void main(String[] args) { }
}`, answer: "A", explanation: "It prints PC when Child is initialized: its superclass initializes first." },
  ];

  const debugging = [
    { title: "Static method uses instance name", code: `static void display() {
    System.out.println(name);
}`, issue: "name is an instance field, but display has no current object.", fix: "Make display an instance method or pass an Employee object/name explicitly." },
    { title: "Static method uses this", code: `static void display() {
    System.out.println(this.name);
}`, issue: "There is no this reference in a static context.", fix: "Use an instance method or access through an explicit object reference." },
    { title: "Static field as user session", code: `static User currentUser;`, issue: "Every request can overwrite the same shared field, leaking identity across concurrent users.", fix: "Use request/session-scoped identity and authorization managed by the application framework." },
    { title: "Assuming count++ is atomic", code: `static int count;
static void increment() { count++; }`, issue: "Increment is a non-atomic read-modify-write sequence.", fix: "Use AtomicInteger, synchronization, or a concurrency-safe design if updates can race." },
    { title: "Static method calls super", code: `static void start() {
    super.start();
}`, issue: "Static methods have no super instance reference.", fix: "Use an instance method with an appropriate override or delegate explicitly to a named type's static method." },
    { title: "Static nested class captures outer field", code: `class Outer {
    int value;
    static class Nested {
        int read() { return value; }
    }
}`, issue: "A static nested class has no implicit Outer instance to supply value.", fix: "Pass an Outer reference explicitly, or use a non-static inner class if implicit enclosing-instance access is intended." },
    { title: "Mutable static configuration", code: `static String region = System.getenv("REGION");`, issue: "Deployment configuration is captured as global class state during initialization and is difficult to replace or test.", fix: "Bind runtime settings to an injected configuration object." },
    { title: "Utility can be instantiated", code: `class MathUtils {
    static int square(int x) { return x * x; }
}`, issue: "Callers can construct an object even though the class has no instance behavior.", fix: "Use a private constructor for a pure static utility class." },
    { title: "Wildcard static imports obscure origin", code: `import static java.lang.Math.*;
import static java.lang.StrictMath.*;`, issue: "Overlapping unqualified names can be ambiguous or unclear to readers.", fix: "Prefer selective imports or explicit class qualification." },
    { title: "Static block depends on external service", code: `static {
    client = new RemoteClient(System.getenv("URL"));
}`, issue: "Class initialization now performs environment-dependent I/O and hides a lifecycle dependency.", fix: "Create and configure the client through dependency injection or an explicit factory/lifecycle." },
    { title: "Race in lazy singleton", code: `if (instance == null) {
    instance = new Service();
}`, issue: "Multiple threads can observe null and create multiple instances; publication may also be unsafe.", fix: "Use initialization-on-demand holder, enum singleton, or correct synchronization when a singleton is truly needed." },
    { title: "Static block order surprise", code: `static { System.out.println(value); }
static int value = 5;`, issue: "The block runs before the later field initializer, so it observes the default value.", fix: "Order initialization deliberately or avoid cross-dependent static initialization." },
    { title: "Static as a database", code: `static Map<Long, Order> orders = new HashMap<>();`, issue: "This state is process-local, volatile across restart, unsynchronized, and not shared across service replicas.", fix: "Use a persistence/cache service with explicit lifecycle and concurrency semantics." },
    { title: "Static field retains an application object", code: `static final List<Plugin> PLUGINS = new ArrayList<>();`, issue: "Long-lived class state can retain plugin objects or class loaders and complicate unloading/redeployment.", fix: "Use lifecycle-managed registries and clear references when the owning application context stops." },
    { title: "Static service locator", code: `static PaymentService paymentService;`, issue: "A hidden global dependency bypasses constructor injection and makes isolation harder.", fix: "Inject PaymentService into the object that uses it." },
  ];

  const scenarios = [
    { title: "Banking System", summary: "Bank identity, interest policies, and account balances.", staticGood: "Stable bank identifiers or immutable default codes can be constants.", avoid: "Balances, active transactions, and customer permissions must not be global static state.", decision: "Use injected policy/configuration for rates that can vary by product or date; keep account state per account." },
    { title: "Hospital System", summary: "Facility metadata, patient records, and care workflows.", staticGood: "Stable code sets or pure validation helpers may be class-level.", avoid: "Patient records, user identity, and changing facility settings are not static fields.", decision: "Use domain objects and injected services for care workflows and data access." },
    { title: "Payroll System", summary: "Company constants, employee compensation, and reporting.", staticGood: "A stable company legal name or fixed statutory code may be a constant.", avoid: "Employee salary, deductions, and period results are per-record business data.", decision: "Use explicit payroll services and configuration; keep employee state on employee/payroll records." },
    { title: "Student Management", summary: "School name, individual student details, and grades.", staticGood: "A stable school code or pure grade-formatting function.", avoid: "Student name, grades, and active enrollment are not shared class state.", decision: "Represent per-student facts as instance/domain data and keep grading policy configurable." },
    { title: "E-commerce Platform", summary: "Tax configuration, carts, orders, and product rules.", staticGood: "A stable protocol header or compile-time default can be constant.", avoid: "Cart contents, region-varying tax rates, and order states must not be global mutable fields.", decision: "Inject tax/rule services and keep each cart/order state scoped to its owner." },
  ];

  const slides = [
    { title: "Why Static Exists", explain: "A value shared by all employees should not be copied into every employee object.", code: "static String companyName;", visual: "Employee.class → one value → many objects", memory: "class owns companyName · objects own name/id", real: "Company identity shared by every employee record.", tip: "Say 'one per loaded class definition,' not 'one per JVM forever.'" },
    { title: "Static Variables", explain: "A static field is class-owned state and all instances observe the same field.", code: 'Employee.companyName = "Northstar";', visual: "one shared field", memory: "emp1 ↘ · emp2 → companyName ← emp3", real: "A stable company identifier.", tip: "Use class qualification to show ownership." },
    { title: "Shared Memory", explain: "Static state is distinct from each object's instance fields; exact physical placement varies by JVM.", code: "Employee.count", visual: "class area / class state + heap instances", memory: "Class metadata: shared fields · Heap: object fields", real: "A class-wide object count in a learning demo.", tip: "Method Area is a logical JVM area; don't overclaim implementation layout." },
    { title: "Static Methods", explain: "Static methods have no implicit receiver and fit behavior independent of object state.", code: "Math.sqrt(81)", visual: "ClassName.method(arguments)", memory: "call → explicit arguments → result", real: "Pure parsing and transformation utilities.", tip: "Static methods are hidden, not overridden." },
    { title: "Static Blocks", explain: "Static field initializers and blocks execute once during class initialization in source order.", code: "static { CACHE_SIZE = 64; }", visual: "superclass → fields/blocks → active use", memory: "class initialization precedes first required use", real: "Simple class-owned setup; not remote configuration.", tip: "Textual order matters, including multiple blocks." },
    { title: "Static Nested Classes", explain: "A static nested type has no implicit enclosing-object reference.", code: "new Employee.Address()", visual: "Employee.Address without Employee instance", memory: "nested type instance is independent of outer instance", real: "A value helper namespaced inside its owner.", tip: "Use explicit outer references when you need outer instance state." },
    { title: "Static Imports", explain: "A static import permits unqualified use of selected static members.", code: "import static java.lang.Math.PI;", visual: "import → simple name", memory: "no new object or memory copy is created", real: "Readable math expressions in focused code.", tip: "Avoid wildcard imports that obscure name origin." },
    { title: "Utility Classes", explain: "Small pure helpers can be static; dependencies and mutable state should remain explicit.", code: "private MathUtils() { }", visual: "pure inputs → helper → output", memory: "no utility instances required", real: "String normalization with explicit input.", tip: "Keep helpers cohesive and testable." },
    { title: "Enterprise Use Cases", explain: "Use constants for stable shared facts; use DI for services and runtime configuration.", code: "private final TaxPolicy taxPolicy;", visual: "request → injected service → domain object", memory: "per-request/per-user state stays scoped", real: "Tax rates vary by region and effective date.", tip: "Static is not a substitute for a database, cache, or DI container." },
    { title: "Best Practices", explain: "Choose static only when ownership is genuinely at class level.", code: "static final constant\\ninstance business state", visual: "stable constant ✓ · global mutable state ✕", memory: "shared data has a shared lifecycle", real: "A logger constant vs customer-specific session.", tip: "Always state the lifecycle and concurrency policy." },
  ];

  function node(tag, className = "", text = "") {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text) result.textContent = text;
    return result;
  }

  function loadState(key, state, markUnavailable) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "{}");
      if (Array.isArray(saved.completed)) state.completed = saved.completed;
    } catch {
      if (markUnavailable === "quiz") canSaveQuiz = false;
      else canSaveDecisions = false;
    }
  }

  function saveState(key, state, type) {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    } catch {
      if (type === "quiz") canSaveQuiz = false;
      else canSaveDecisions = false;
      return false;
    }
  }

  loadState(quizKey, quizState, "quiz");
  loadState(decisionKey, decisionState, "decision");
  const quizIds = new Set(quizzes.map((quiz) => quiz.id));
  quizState.completed = [...new Set(quizState.completed.filter((id) => quizIds.has(id)))];
  decisionState.completed = [...new Set(decisionState.completed.filter((index) => Number.isInteger(index) && index >= 0 && index < decisions.length))];

  function updateQuizScore() {
    const score = quizState.completed.length;
    const xp = score * 10;
    const text = `${score} / ${quizzes.length}`;
    document.getElementById("static-quiz-score").textContent = text;
    document.getElementById("quiz-summary-score").textContent = `${text} correct`;
    document.getElementById("quiz-summary-xp").textContent = `${xp} XP`;
    document.getElementById("static-xp").textContent = `${xp} XP`;
    const progress = document.getElementById("static-quiz-progress");
    progress.value = score;
    progress.setAttribute("aria-valuetext", `${score} of ${quizzes.length} checkpoints correct`);
  }

  function radioChoices(choices, name) {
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

  function renderQuizzes() {
    quizzes.forEach((quiz, index) => {
      const slot = document.querySelector(`[data-quiz-group="${quiz.group}"]`);
      if (!slot) return;
      const form = node("form", "quiz-question");
      const fieldset = document.createElement("fieldset");
      fieldset.append(node("legend", "", `${index + 1}. ${quiz.prompt}`));
      const choices = radioChoices(quiz.choices, quiz.id);
      const submit = node("button", "quiz-submit", "Check answer");
      submit.type = "submit";
      const feedback = node("p", "quiz-feedback", "Choose one answer.");
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      fieldset.append(choices, submit, feedback);
      form.append(fieldset);

      function markCompleted() {
        form.classList.add("is-correct");
        form.querySelectorAll("input").forEach((input) => {
          input.disabled = true;
          input.checked = input.value === quiz.answer;
        });
        submit.disabled = true;
        submit.textContent = "Completed";
        feedback.textContent = `Correct. ${quiz.explanation}`;
      }

      if (quizState.completed.includes(quiz.id)) markCompleted();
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
        markCompleted();
        updateQuizScore();
        const persisted = canSaveQuiz && saveState(quizKey, quizState, "quiz");
        quizNotice.textContent = persisted
          ? `${quizState.completed.length} of ${quizzes.length} checkpoints correct. Progress saved on this device.`
          : "Correct answer recorded for this session; browser storage is unavailable, so it may not persist.";
      });
      slot.append(form);
    });
  }

  renderQuizzes();
  updateQuizScore();
  if (!canSaveQuiz) quizNotice.textContent = "Saved progress is unavailable; quiz answers still work for this session.";

  document.getElementById("reset-quiz-progress")?.addEventListener("click", () => {
    quizState.completed = [];
    if (canSaveQuiz) {
      try {
        localStorage.removeItem(quizKey);
      } catch {
        canSaveQuiz = false;
      }
    }
    document.querySelectorAll(".quiz-slot").forEach((slot) => slot.replaceChildren());
    renderQuizzes();
    updateQuizScore();
    quizNotice.textContent = canSaveQuiz
      ? "Quiz progress reset. Try the checkpoints again."
      : "Quiz progress reset for this session; browser storage is unavailable.";
  });

  function renderDecisions() {
    const container = document.getElementById("design-challenge-cards");
    decisions.forEach((challenge, index) => {
      const form = node("form", "interactive-card decision-card");
      form.append(node("h3", "", `Challenge ${index + 1}`), node("p", "", challenge.prompt));
      form.append(radioChoices(challenge.choices, `decision-${index}`));
      const submit = node("button", "decision-submit", "Check decision");
      submit.type = "submit";
      const feedback = node("p", "challenge-feedback", "Choose the best ownership model.");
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
        feedback.textContent = `Good choice. ${challenge.reason}`;
      };
      if (decisionState.completed.includes(index)) complete();
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const selected = form.querySelector("input:checked");
        if (!selected) {
          feedback.textContent = "Select an option before checking.";
          return;
        }
        if (selected.value !== challenge.answer) {
          form.classList.add("is-incorrect");
          feedback.textContent = `Try again. ${challenge.reason}`;
          return;
        }
        if (!decisionState.completed.includes(index)) decisionState.completed.push(index);
        complete();
        document.getElementById("design-count").textContent = `${decisionState.completed.length} / ${decisions.length} completed`;
        const saved = canSaveDecisions && saveState(decisionKey, decisionState, "decision");
        document.getElementById("design-feedback").textContent = saved
          ? "Correct. Your challenge progress is saved."
          : "Correct for this session; browser storage is unavailable.";
      });
      container.append(form);
    });
    document.getElementById("design-count").textContent = `${decisionState.completed.length} / ${decisions.length} completed`;
    document.getElementById("static-decision-count").textContent = `${decisionState.completed.length} / ${decisions.length} design challenges`;
  }
  renderDecisions();

  function renderPredictions() {
    const container = document.getElementById("prediction-games");
    predictions.forEach((game, index) => {
      const form = node("form", "interactive-card prediction-card");
      form.append(node("h3", "", `Prediction ${index + 1} · ${game.title}`));
      const pre = document.createElement("pre");
      pre.append(node("code", "language-java", game.code));
      form.append(pre);
      const choices = radioChoices(["A · Compiles / expected result", "B · Compile-time error", "C · Runtime exception", "D · Compiles, but result is not guaranteed"], `prediction-${index}`);
      choices.querySelectorAll("input").forEach((input) => { input.value = input.value[0]; });
      const submit = node("button", "prediction-submit", "Check prediction");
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
  renderPredictions();

  function renderDebugExercises() {
    const container = document.getElementById("debug-exercises");
    debugging.forEach((exercise, index) => {
      const card = node("article", "interactive-card debug-card");
      card.append(node("h3", "", `Debug ${index + 1} · ${exercise.title}`));
      const pre = document.createElement("pre");
      pre.append(node("code", "language-java", exercise.code));
      const details = document.createElement("details");
      details.append(node("summary", "", "Reveal diagnosis and fix"));
      const solution = node("div", "debug-solution");
      solution.append(node("p", "", `Issue: ${exercise.issue}`), node("p", "", `Fix: ${exercise.fix}`));
      details.append(solution);
      card.append(pre, details);
      container.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(container);
  }
  renderDebugExercises();

  function renderScenarios() {
    const container = document.getElementById("scenario-explorer");
    scenarios.forEach((scenario) => {
      const card = node("article", "scenario-card");
      card.append(node("h3", "", scenario.title), node("p", "", scenario.summary));
      const details = document.createElement("details");
      details.append(node("summary", "", "Explore static decisions"));
      const recommendation = node("div", "scenario-recommendation");
      recommendation.append(node("p", "", `Good fit: ${scenario.staticGood}`));
      recommendation.append(node("p", "", `Avoid: ${scenario.avoid}`));
      recommendation.append(node("p", "", `Design: ${scenario.decision}`));
      details.append(recommendation);
      card.append(details);
      container.append(card);
    });
  }
  renderScenarios();

  let sharedName = "Northstar";
  document.getElementById("share-update")?.addEventListener("click", () => {
    sharedName = sharedName === "Northstar" ? "Northstar Labs" : "Northstar";
    document.getElementById("share-result").textContent =
      `Company: ${sharedName} · emp1, emp2, and emp3 see the same class value.`;
  });

  let demoCount = 0;
  const counterValue = document.getElementById("counter-value");
  document.getElementById("counter-add")?.addEventListener("click", () => {
    demoCount += 1;
    counterValue.textContent = String(demoCount);
  });
  document.getElementById("counter-reset")?.addEventListener("click", () => {
    demoCount = 0;
    counterValue.textContent = "0";
  });

  const memoryButton = document.getElementById("memory-run");
  const memoryStage = document.getElementById("memory-stage");
  memoryButton?.addEventListener("click", () => {
    memoryStage.classList.remove("is-running");
    void memoryStage.offsetWidth;
    memoryStage.classList.add("is-running");
    memoryButton.setAttribute("aria-pressed", "true");
    memoryButton.textContent = "Replay class/object animation";
    document.getElementById("memory-status").textContent =
      "Class initializes its shared state once; emp1, emp2, and emp3 then keep separate instance fields.";
    window.setTimeout(() => {
      memoryStage.classList.remove("is-running");
      memoryButton.setAttribute("aria-pressed", "false");
      memoryButton.textContent = "Animate class load and object creation";
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 60 : 1600);
  });

  document.querySelectorAll(".static-filter").forEach((button) => {
    button.addEventListener("click", () => {
      const table = document.getElementById("static-instance-table");
      const column = button.dataset.column;
      const active = button.getAttribute("aria-pressed") !== "true";
      table.classList.remove("focus-column-2", "focus-column-3", "focus-column-4");
      document.querySelectorAll(".static-filter").forEach((control) => control.setAttribute("aria-pressed", "false"));
      if (active) {
        table.classList.add(`focus-column-${column}`);
        button.setAttribute("aria-pressed", "true");
        document.getElementById("static-table-status").textContent = `Comparison column ${column} is emphasized.`;
      } else {
        document.getElementById("static-table-status").textContent = "Column highlighting cleared.";
      }
    });
  });

  document.querySelectorAll(".reveal-button[data-reveal]").forEach((button) => {
    button.addEventListener("click", () => {
      const panel = document.getElementById(button.dataset.reveal);
      const show = panel.hidden;
      panel.hidden = !show;
      button.setAttribute("aria-expanded", String(show));
      button.textContent = show ? "Hide the reference solution" : "Reveal a reference solution";
    });
  });

  function addCopyButtons(root) {
    root.querySelectorAll("pre code").forEach((code) => {
      const pre = code.closest("pre");
      if (!pre || pre.querySelector(".copy-code")) return;
      pre.classList.add("copyable");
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

  const slideData = document.getElementById("static-slides");
  const dots = document.querySelector(".slide-dots");
  let activeSlide = 0;
  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slideData.querySelectorAll(".slide").forEach((slide, slideIndex) => {
      const active = slideIndex === activeSlide;
      slide.classList.toggle("active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    Array.from(dots.children).forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === activeSlide);
      dot.setAttribute("aria-current", dotIndex === activeSlide ? "step" : "false");
    });
  }
  slides.forEach((slide, index) => {
    const panel = node("div", `slide${index === 0 ? " active" : ""}`);
    panel.append(node("span", "slide-number", `${String(index + 1).padStart(2, "0")} / ${slides.length}`));
    panel.append(node("h3", "", slide.title), node("p", "", slide.explain));
    const pre = document.createElement("pre");
    pre.append(node("code", "language-java", slide.code.replaceAll("\\n", "\n")));
    const visual = node("div", "slide-visual", slide.visual);
    const memory = node("div", "memory-visual", `Memory view: ${slide.memory}`);
    panel.append(pre, visual, memory, node("p", "", `Real-world example: ${slide.real}`));
    panel.append(node("p", "interview-tip", `Interview tip: ${slide.tip}`));
    slideData.append(panel);
    const dot = node("button", "", "");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show slide ${index + 1} of ${slides.length}`);
    dot.addEventListener("click", () => showSlide(index));
    dots.append(dot);
  });
  if (window.Prism) window.Prism.highlightAllUnder(slideData);
  addCopyButtons(slideData);
  showSlide(0);
  document.getElementById("previous-slide")?.addEventListener("click", () => showSlide(activeSlide - 1));
  document.getElementById("next-slide")?.addEventListener("click", () => showSlide(activeSlide + 1));
  slideData.addEventListener("keydown", (event) => {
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
    if (!readingProgress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    readingProgress.style.width = `${scrollable > 0 ? window.scrollY / scrollable * 100 : 0}%`;
  }
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();
})();
