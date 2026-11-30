(() => {
  const body = document.body;
  const readingProgress = document.getElementById("reading-progress");
  const quizAnnouncement = document.getElementById("inheritance-quiz-announcement");
  const quizStorageKey = "java-inheritance-quizzes-v1";
  const decisionStorageKey = "java-inheritance-decisions-v1";
  const quizState = { completed: [] };
  const decisionState = { completed: [] };
  let storageAvailable = true;

  const quizzes = [
    { id: "inherit-q1", group: "is-a", prompt: "What is the key test for a proposed subclass relationship?", choices: ["The child can be substituted wherever the parent contract is expected", "The child needs one copied method", "The names share a prefix", "The classes are in one package"], answer: "The child can be substituted wherever the parent contract is expected", explanation: "A valid subtype honors the parent contract and remains usable by its clients." },
    { id: "inherit-q2", group: "is-a", prompt: "A Car owns and delegates to an Engine. Which relationship is this?", choices: ["IS-A", "HAS-A / composition", "Overriding", "Constructor chaining"], answer: "HAS-A / composition", explanation: "A car is not an engine; it has an engine collaborator." },
    { id: "inherit-q3", group: "is-a", prompt: "Is code reuse alone a sufficient reason to extend a class?", choices: ["Yes", "No; the subtype relationship must be valid", "Only for abstract classes", "Only when the parent is public"], answer: "No; the subtype relationship must be valid", explanation: "Inheritance creates a behavioral and coupling relationship, not merely a code-sharing shortcut." },
    { id: "inherit-q4", group: "types", prompt: "How many direct superclass classes can a Java class extend?", choices: ["Zero or one", "Two", "Any number", "One per interface"], answer: "Zero or one", explanation: "Java supports single class inheritance; a class can implement multiple interfaces." },
    { id: "inherit-q5", group: "types", prompt: "Which types of class inheritance can Java express?", choices: ["Single, multilevel, hierarchical", "Multiple class inheritance", "Only single", "No inheritance"], answer: "Single, multilevel, hierarchical", explanation: "Java classes can form single-parent chains and parent-to-many-child hierarchies." },
    { id: "inherit-q6", group: "types", prompt: "Can a class implement multiple interfaces?", choices: ["Yes", "No", "Only one", "Only if abstract"], answer: "Yes", explanation: "A class may implement any number of interfaces." },
    { id: "inherit-q7", group: "types", prompt: "What must a class do if two unrelated interfaces provide the same default method?", choices: ["Resolve it by overriding the method", "The JVM randomly chooses", "Delete one interface", "Make the method static"], answer: "Resolve it by overriding the method", explanation: "The class must explicitly resolve the conflicting defaults." },
    { id: "inherit-q8", group: "constructors", prompt: "Are superclass constructors inherited by a child class?", choices: ["Yes", "No", "Only public constructors", "Only no-argument constructors"], answer: "No", explanation: "Constructors are not inherited; child constructors chain to superclass constructors." },
    { id: "inherit-q9", group: "constructors", prompt: "When does an implicit `super()` compile?", choices: ["When the parent has an accessible no-argument constructor", "Always", "Only when the child is abstract", "Only for Object"], answer: "When the parent has an accessible no-argument constructor", explanation: "If no explicit constructor invocation appears, Java inserts super() only when it is valid." },
    { id: "inherit-q10", group: "constructors", prompt: "In Java 17, where must an explicit `super(...)` call appear?", choices: ["As the first statement in the constructor body", "At the end", "Inside a static block", "Anywhere in the class"], answer: "As the first statement in the constructor body", explanation: "A superclass constructor invocation must be first in a Java 17 constructor body." },
    { id: "inherit-q11", group: "super", prompt: "What does `super.method()` call?", choices: ["The superclass implementation of an accessible instance method", "A new parent object", "A static child method", "A constructor after object creation"], answer: "The superclass implementation of an accessible instance method", explanation: "super provides access to the direct superclass view and implementation." },
    { id: "inherit-q12", group: "super", prompt: "Does `super` refer to a separate parent object embedded in the child?", choices: ["Yes", "No; it is a superclass view of the same object", "Only for fields", "Only with abstract classes"], answer: "No; it is a superclass view of the same object", explanation: "A child instance is one object with inherited and child state; super is not a second object." },
    { id: "inherit-q13", group: "overriding", prompt: "What annotation helps the compiler verify that a method is intended to override?", choices: ["@Override", "@Inherited", "@Parent", "@Runtime"], answer: "@Override", explanation: "@Override catches signature mistakes and confirms an override exists." },
    { id: "inherit-q14", group: "overriding", prompt: "What return type may an overriding method use?", choices: ["The same type or a covariant subtype", "Any unrelated type", "Only void", "A wider supertype always"], answer: "The same type or a covariant subtype", explanation: "Java permits a covariant return type when overriding reference-returning methods." },
    { id: "inherit-q15", group: "overriding", prompt: "What happens when a subclass declares a static method with the same signature as a parent static method?", choices: ["It hides the parent method", "It overrides it dynamically", "It is always illegal", "It becomes abstract"], answer: "It hides the parent method", explanation: "Static methods are resolved from the qualifying type and are hidden, not overridden." },
    { id: "inherit-q16", group: "polymorphism", prompt: "In `Animal a = new Dog()`, which type determines whether `a.sound()` is available at compile time?", choices: ["Animal, the declared reference type", "Dog only", "The package", "The constructor"], answer: "Animal, the declared reference type", explanation: "The declared type controls member access and compile-time checking." },
    { id: "inherit-q17", group: "polymorphism", prompt: "Which type selects the body for an overridden instance method?", choices: ["The runtime object's class", "The reference variable's name", "The import order", "The return type"], answer: "The runtime object's class", explanation: "Dynamic dispatch chooses the overriding implementation from the actual object type." },
    { id: "inherit-q18", group: "composition", prompt: "Which relation usually describes a Car and an Engine?", choices: ["IS-A", "HAS-A", "Override", "Implements"], answer: "HAS-A", explanation: "A car composes an Engine rather than inheriting from Engine." },
    { id: "inherit-q19", group: "composition", prompt: "When is composition often more flexible than inheritance?", choices: ["When behavior varies independently or the IS-A test fails", "When constructors exist", "When methods are public", "When classes have fields"], answer: "When behavior varies independently or the IS-A test fails", explanation: "Composition lets collaborators vary without a fragile base-class relationship." },
    { id: "inherit-q20", group: "protected", prompt: "Does protected mean accessible from any unrelated class in any package?", choices: ["Yes", "No", "Only for static fields", "Only in Java 17"], answer: "No", explanation: "Protected access is package/subclass-scoped and has receiver restrictions across packages." },
    { id: "inherit-q21", group: "spring", prompt: "What is a JPA @MappedSuperclass commonly used for?", choices: ["Shared mapping fields inherited by entity classes", "A required database table for each parent", "A Spring controller", "A replacement for interfaces"], answer: "Shared mapping fields inherited by entity classes", explanation: "A mapped superclass contributes mappings to subclasses and is not itself necessarily an entity table." },
    { id: "inherit-q22", group: "spring", prompt: "Should every Spring service automatically have a matching interface?", choices: ["Yes", "No; add an abstraction when it has a useful boundary or contract", "Only if it has fields", "Only for repositories"], answer: "No; add an abstraction when it has a useful boundary or contract", explanation: "Interface-per-class is ceremony unless it clarifies variation, ownership, or a test seam." },
    { id: "inherit-q23", group: "jvm", prompt: "Does the Java specification require a literal vtable data structure?", choices: ["Yes", "No; JVM implementation details may vary", "Only for interfaces", "Only on HotSpot"], answer: "No; JVM implementation details may vary", explanation: "Vtables are a common implementation model, not a mandated Java object-layout guarantee." },
    { id: "inherit-q24", group: "jvm", prompt: "Are instance fields dynamically dispatched like overridden methods?", choices: ["Yes", "No; field selection is based on the compile-time reference type", "Only protected fields", "Only final fields"], answer: "No; field selection is based on the compile-time reference type", explanation: "Dynamic dispatch applies to overridden instance methods, not field access." },
    { id: "inherit-q25", group: "best-practices", prompt: "What should be preferred when a subtype contract is doubtful?", choices: ["Composition or a focused interface", "A deeper superclass", "More protected fields", "A cast in every caller"], answer: "Composition or a focused interface", explanation: "Start with the least coupled design and use inheritance only for a valid subtype." },
  ];

  const decisions = [
    { prompt: "SavingsAccount and CurrentAccount share valid Account operations and preserve Account invariants. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Inheritance", reason: "They are Account subtypes when every subtype honors the Account contract." },
    { prompt: "A Car needs an Engine that can be swapped independently. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Composition", reason: "A car has an engine; the collaborator can vary independently." },
    { prompt: "Email and SMS senders need one send capability but are otherwise unrelated. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Interface", reason: "A capability contract can be implemented by unrelated sender classes." },
    { prompt: "A class extends a utility superclass solely to reuse one pure formatting method. Choose a better relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Composition", reason: "Extract a focused formatter collaborator or utility; the class is not a subtype of a utility." },
    { prompt: "A Labrador is a Dog and must honor Dog's behavior. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Inheritance", reason: "This is a clear subtype specialization." },
    { prompt: "A payment service can use CardGateway or WalletGateway behind the same charging operation. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Interface", reason: "The common capability is a contract; implementations need not share a class parent." },
    { prompt: "A Hospital has a replaceable SchedulingPolicy collaborator. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Composition", reason: "Policy is a HAS-A/uses dependency that can be injected and varied." },
    { prompt: "A Developer is an Employee and shares stable identity and validated common behavior. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Inheritance", reason: "A role-specific Employee subtype can be valid if its behavior remains substitutable." },
    { prompt: "A Product can be shipped or downloaded; not all products support shipping. Choose a way to model the capability.", choices: ["Inheritance", "Composition", "Interface"], answer: "Interface", reason: "A Shippable capability avoids forcing irrelevant shipping behavior onto every Product subtype." },
    { prompt: "A Controller uses a Service to handle a request. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Composition", reason: "The controller delegates to a collaborator; it is not a subtype of the service." },
    { prompt: "A child class needs the parent's code but cannot honor its public behavior. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Composition", reason: "A broken IS-A relation should be replaced by delegation or a smaller contract." },
    { prompt: "Different storage adapters provide the same application-owned persistence operations. Choose the shared boundary.", choices: ["Inheritance", "Composition", "Interface"], answer: "Interface", reason: "A repository port lets unrelated adapters honor one stable capability contract." },
    { prompt: "A Manager contains a Team object that changes over time. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Composition", reason: "Team membership is owned/associated state, not a Manager superclass." },
    { prompt: "A specialized audit record shares validated timestamp logic and must be usable as an AuditRecord. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Inheritance", reason: "A real shared base may be suitable if the subtype contract is stable." },
    { prompt: "A class can both serialize and validate a document; these are independent capabilities. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Interface", reason: "Multiple focused interfaces model orthogonal capabilities without multiple class inheritance." },
    { prompt: "A checkout workflow should delegate tax calculation to a region-specific policy. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Composition", reason: "The workflow uses a replaceable policy collaborator." },
    { prompt: "A base class exposes protected mutable fields only so subclasses can copy code. Choose a safer relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Composition", reason: "Encapsulate shared behavior in a collaborator rather than coupling subclasses to representation." },
    { prompt: "A hospital's Patient has a MedicalRecord that is separately persisted and audited. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Composition", reason: "The record is a related domain object, not a subtype of Patient." },
    { prompt: "Several employee roles must be searchable through one stable Employee API and satisfy the same invariants. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Inheritance", reason: "A polymorphic Employee hierarchy is useful when the contract is truly shared." },
    { prompt: "A class needs to offer a capability to plugin implementations but has no common instance state. Choose a relationship.", choices: ["Inheritance", "Composition", "Interface"], answer: "Interface", reason: "A focused interface expresses the capability with no unnecessary shared base class." },
  ];

  const predictions = [
    { title: "Runtime override", code: "class Animal { void sound() { System.out.print(\"Animal\"); } }\nclass Dog extends Animal { void sound() { System.out.print(\"Dog\"); } }\nAnimal a = new Dog(); a.sound();", answer: "A", explanation: "It prints Dog: the runtime Dog object supplies the override." },
    { title: "Extend inherited behavior", code: "class A { String text() { return \"A\"; } }\nclass B extends A { String text() { return super.text() + \"B\"; } }\nSystem.out.print(new B().text());", answer: "A", explanation: "It prints AB; super.text() invokes A's implementation." },
    { title: "Missing accessible no-argument parent constructor", code: "class A { A(int value) {} }\nclass B extends A { B() {} }", answer: "B", explanation: "Compile-time error: implicit super() cannot call A(int); B must explicitly pass an int." },
    { title: "Constructor chaining order", code: "class A { A() { System.out.print(\"A\"); } }\nclass B extends A { B() { System.out.print(\"B\"); } }\nnew B();", answer: "A", explanation: "It prints AB because superclass construction runs before the subclass constructor body." },
    { title: "Field hiding", code: "class A { String name = \"A\"; }\nclass B extends A { String name = \"B\"; }\nA value = new B(); System.out.print(value.name);", answer: "A", explanation: "It prints A; field access uses the declared reference type, not dynamic dispatch." },
    { title: "Static method hiding", code: "class A { static String kind() { return \"A\"; } }\nclass B extends A { static String kind() { return \"B\"; } }\nA value = new B(); System.out.print(value.kind());", answer: "A", explanation: "It prints A; static method selection uses the qualifying reference type and is not overridden." },
    { title: "Weaker access in override", code: "class A { public void run() {} }\nclass B extends A { protected void run() {} }", answer: "B", explanation: "Compile-time error: an override cannot reduce the parent's public visibility." },
    { title: "Incompatible return type", code: "class A { Number value() { return 1; } }\nclass B extends A { String value() { return \"x\"; } }", answer: "B", explanation: "Compile-time error: String is not a covariant subtype of Number." },
    { title: "Broader checked exception", code: "class A { void read() throws java.io.IOException {} }\nclass B extends A { void read() throws Exception {} }", answer: "B", explanation: "Compile-time error: the override cannot broaden the checked exception contract to Exception." },
    { title: "Override final method", code: "class A { final void run() {} }\nclass B extends A { void run() {} }", answer: "B", explanation: "Compile-time error: a final method cannot be overridden." },
    { title: "Private method is not overridden", code: "class A { private void show() { System.out.print(\"A\"); } void call() { show(); } }\nclass B extends A { void show() { System.out.print(\"B\"); } }\nnew B().call();", answer: "A", explanation: "It prints A; A.show() is private and not an override target." },
    { title: "Constructor is not overridden", code: "class A { A() { System.out.print(\"A\"); } }\nclass B extends A { B() { System.out.print(\"B\"); } }\nnew B();", answer: "A", explanation: "It prints AB: constructors chain, they do not override." },
    { title: "Multiple class inheritance", code: "class A {}\nclass B {}\nclass C extends A, B {}", answer: "B", explanation: "Compile-time error: a class may extend only one class." },
    { title: "Implement multiple interfaces", code: "interface A { void a(); }\ninterface B { void b(); }\nclass C implements A, B { public void a() {} public void b() {} }", answer: "A", explanation: "It compiles; Java supports implementing multiple interfaces." },
    { title: "Conflicting defaults", code: "interface A { default void go() {} }\ninterface B { default void go() {} }\nclass C implements A, B {}", answer: "B", explanation: "Compile-time error: C must override go() to resolve the conflict." },
    { title: "Resolve default conflict", code: "interface A { default String name() { return \"A\"; } }\ninterface B { default String name() { return \"B\"; } }\nclass C implements A, B { public String name() { return A.super.name() + B.super.name(); } }", answer: "A", explanation: "It compiles: C explicitly resolves both defaults using qualified super calls." },
    { title: "Polymorphic loop", code: "class A { String name() { return \"A\"; } }\nclass B extends A { String name() { return \"B\"; } }\nA[] values = {new B(), new A()};\nfor (A value : values) System.out.print(value.name());", answer: "A", explanation: "It prints BA; each element dispatches by its runtime class." },
    { title: "Invalid downcast at runtime", code: "class Animal {}\nclass Dog extends Animal {}\nclass Cat extends Animal {}\nAnimal a = new Cat(); Dog d = (Dog) a;", answer: "C", explanation: "The cast compiles because Dog is an Animal subtype, but throws ClassCastException at runtime for a Cat object." },
    { title: "Subclass-only method through parent reference", code: "class Animal { void sound() {} }\nclass Dog extends Animal { void fetch() {} }\nAnimal a = new Dog(); a.fetch();", answer: "B", explanation: "Compile-time error: fetch is not declared by the Animal reference type." },
    { title: "Superclass no-arg constructor exists", code: "class A { A() { System.out.print(\"A\"); } }\nclass B extends A { B() { System.out.print(\"B\"); } }\nnew B();", answer: "A", explanation: "It compiles and prints AB; the compiler supplies super() as the first constructor invocation." },
  ];

  const debugging = [
    { title: "Subclass names a private field", code: "class Animal { private String name; }\nclass Dog extends Animal { void show() { System.out.println(name); } }", issue: "A subclass cannot directly access a private superclass field.", fix: "Keep it private and expose a validated protected/public accessor or behavior." },
    { title: "Parent has no no-argument constructor", code: "class Person { Person(String name) {} }\nclass Employee extends Person { Employee() {} }", issue: "The implicit super() has no matching accessible parent constructor.", fix: "Call super(name) explicitly as the first statement, or define a suitable no-argument parent constructor." },
    { title: "Override signature mismatch", code: "class Animal { void sound() {} }\nclass Dog extends Animal { @Override void sounds() {} }", issue: "The child method is named sounds, so it does not override sound; @Override exposes the mistake.", fix: "Use the exact method name and compatible parameter list." },
    { title: "Reduced visibility", code: "class Parent { public void save() {} }\nclass Child extends Parent { protected void save() {} }", issue: "The override reduces access from public to protected.", fix: "Keep the override public or choose a compatible wider access level." },
    { title: "Return type is not covariant", code: "class Parent { Number value() { return 1; } }\nclass Child extends Parent { String value() { return \"1\"; } }", issue: "String is not a subtype of Number, so it is not a compatible return type.", fix: "Return Number or a Number subtype, or use a different method name." },
    { title: "Override widens checked exception", code: "class Parent { void load() throws java.io.IOException {} }\nclass Child extends Parent { void load() throws Exception {} }", issue: "The child broadens the checked exception declared by the parent contract.", fix: "Declare the same or narrower checked exception types." },
    { title: "Static method incorrectly called overriding", code: "class A { static void show() {} }\nclass B extends A { static void show() {} }", issue: "These methods hide; they do not participate in runtime overriding.", fix: "Use instance methods for dynamic dispatch, or qualify static calls by the declaring type." },
    { title: "Override final method", code: "class Base { final void validate() {} }\nclass Child extends Base { void validate() {} }", issue: "A final method cannot be overridden.", fix: "Remove the override or redesign the base contract if the behavior must be customizable." },
    { title: "Marking a constructor @Override", code: "class Parent { Parent() {} }\nclass Child extends Parent { @Override Child() {} }", issue: "Constructors are not inherited or overridden.", fix: "Remove @Override; use super(...) to chain to the parent constructor." },
    { title: "super call is not first", code: "class Parent { Parent(String n) {} }\nclass Child extends Parent { Child() { System.out.println(\"start\"); super(\"x\"); } }", issue: "In Java 17, explicit super(...) must be the first statement in the constructor body.", fix: "Move super(\"x\") to the first constructor statement." },
    { title: "False IS-A relation", code: "class Engine {}\nclass Car extends Engine {}", issue: "A car is not an engine; this hierarchy confuses ownership with subtype.", fix: "Give Car an Engine field and delegate operations." },
    { title: "Inheritance used only for reuse", code: "class Report extends StringFormatter {}", issue: "A Report is not necessarily a StringFormatter; this exposes unrelated operations and coupling.", fix: "Compose a formatter or extract a focused formatting utility." },
    { title: "Calling a private parent method as an override", code: "class Parent { private void run() {} }\nclass Child extends Parent { @Override void run() {} }", issue: "Parent's private method is not inherited as an override target; @Override therefore fails.", fix: "Use an accessible parent method if overriding is intended, or remove @Override for an independent method." },
    { title: "Protected mutable state leaks invariants", code: "class Account { protected long balance; }\nclass SavingsAccount extends Account { void reset() { balance = -1; } }", issue: "Subclasses can alter balance without parent validation.", fix: "Make the field private and expose validated operations." },
    { title: "Extending two classes", code: "class C extends A, B {}", issue: "Java classes cannot extend multiple classes.", fix: "Use one superclass and implement multiple interfaces, or compose collaborators." },
    { title: "Unresolved default conflict", code: "interface A { default void run() {} }\ninterface B { default void run() {} }\nclass Worker implements A, B {}", issue: "Two unrelated interface defaults conflict.", fix: "Override run() in Worker and select or combine behavior explicitly." },
    { title: "Field hiding mistaken for polymorphism", code: "class Parent { String label = \"parent\"; }\nclass Child extends Parent { String label = \"child\"; }\nParent value = new Child(); // value.label is \"parent\"", issue: "Fields are hidden, not dynamically dispatched like overridden methods.", fix: "Use an overridden accessor method when runtime-varying behavior is intended; avoid same-named fields." },
    { title: "Child-only method through parent type", code: "Animal animal = new Dog();\nanimal.fetch();", issue: "The compile-time reference type Animal does not declare fetch().", fix: "Move the operation to the shared contract if all animals support it, or use a narrower type/capability interface." },
    { title: "Cross-package protected receiver", code: "package pets;\nclass Dog extends Animal { void inspect(Animal other) { other.protectedField = 1; } }", issue: "Across packages, protected access has a receiver-type restriction; an arbitrary Animal receiver is not permitted.", fix: "Access through this/a Dog-typed reference or expose a carefully designed operation." },
    { title: "Subtype violates parent promise", code: "class Bird { void fly() {} }\nclass Penguin extends Bird { void fly() { throw new UnsupportedOperationException(); } }", issue: "Penguin cannot honor the inherited Bird.fly contract; callers expecting flyable birds break.", fix: "Redesign the base contract around common behavior and use a Flyable capability for birds that can fly." },
  ];

  const scenarios = [
    { title: "Banking", summary: "Accounts, transactions, savings products, and changing policy.", use: "Use an Account contract for genuine account subtypes; compose transaction and interest policies.", avoid: "Do not subclass only to reuse a database helper or bypass balance validation.", prompt: "Should SavingsAccount extend Account?", answer: "Yes, if it preserves Account invariants and documented operations." },
    { title: "Vehicle system", summary: "Cars, bikes, trucks, engines, and capabilities.", use: "Use a shallow Vehicle family for true common behavior and interfaces for towing/electric capabilities.", avoid: "A Car is not an Engine; do not make behavior combinations into deep subclasses.", prompt: "How should a Car use an Engine?", answer: "Composition: Car has an Engine." },
    { title: "Hospital system", summary: "Patients, records, clinicians, care plans, and scheduling.", use: "Use interfaces for capabilities such as schedulable or auditable; compose records and policies.", avoid: "Do not create a superclass merely because two tables share one column.", prompt: "Is Patient a MedicalRecord?", answer: "No; a patient has associated records, so model the relationship explicitly." },
    { title: "Employee management", summary: "Employee roles, teams, compensation policies, and reporting.", use: "Use an abstract Employee only for stable shared identity and substitutable behavior.", avoid: "Avoid a subtype for every permission or changing job assignment.", prompt: "Should a current job title determine a permanent subclass?", answer: "Usually no; model changing roles/permissions as composition or data." },
    { title: "E-commerce", summary: "Products, subscriptions, shipping, digital delivery, and discounts.", use: "Use Product subtypes for stable lifecycle differences; model ship/discount as focused capabilities/policies.", avoid: "Do not force all products to implement shipping or use a subclass per promo combination.", prompt: "How do you model shippable products?", answer: "A Shippable capability or composed shipping policy." },
    { title: "School management", summary: "People, students, teachers, courses, and enrollment.", use: "Share identity only when it has a meaningful stable contract; compose courses and enrollments.", avoid: "Do not make Teacher inherit from Student just because both are people.", prompt: "What relation fits a Student and Course?", answer: "An enrollment association/composition, not inheritance." },
  ];

  const slides = [
    { title: "Why Inheritance Exists", explain: "Share stable behavior across a real family of substitutable types.", code: "class Dog extends Animal { }", diagram: "common contract → specialized children", real: "Employee roles share validated identity fields.", tip: "Inheritance is not merely a code-copying tool." },
    { title: "Parent and Child", explain: "A child inherits accessible parent members, specializes behavior, and remains usable as the parent.", code: "Animal pet = new Dog();", diagram: "reference type Animal → object type Dog", real: "Code processes all animals through one contract.", tip: "Constructors are not inherited." },
    { title: "IS-A Relationship", explain: "The subtype must honor the promises made by its parent.", code: "Dog IS-A Animal", diagram: "substitution + behavior contract", real: "SavingsAccount is an Account only if it preserves Account rules.", tip: "Ask whether every child can safely replace the parent." },
    { title: "Inheritance Types", explain: "Java supports single, multilevel, and hierarchical class inheritance.", code: "Animal → Dog → Labrador", diagram: "one parent chain · multiple sibling children", real: "A shallow vehicle family.", tip: "One class can implement multiple interfaces." },
    { title: "Constructor Chaining", explain: "Superclass construction runs before subclass construction.", code: "Employee(String n) { super(n); }", diagram: "Object → Parent → Child", real: "Initialize person identity before employee fields.", tip: "In Java 17, explicit super(...) is first." },
    { title: "super Keyword", explain: "Use super for a parent constructor or accessible parent field/method.", code: "super.display();", diagram: "child override → delegate to parent behavior", real: "Add role details after a shared summary.", tip: "super is not a separate parent object." },
    { title: "Method Overriding", explain: "A subclass provides a compatible implementation of an inherited instance method.", code: "@Override void sound() { ... }", diagram: "same signature → specialized implementation", real: "Different accounts calculate allowed features differently.", tip: "Static methods hide; constructors do not override." },
    { title: "Runtime Polymorphism", explain: "Runtime object type selects the overridden instance method body.", code: "Animal a = new Dog(); a.sound();", diagram: "reference contract → runtime implementation", real: "Process mixed employee roles through Employee APIs.", tip: "Fields do not use dynamic dispatch." },
    { title: "Composition vs Inheritance", explain: "Use inheritance for IS-A and composition for HAS-A or replaceable collaborators.", code: "Car has an Engine", diagram: "subtype arrow vs delegated collaborator", real: "Inject an engine or policy into an owner.", tip: "If IS-A is doubtful, start with composition." },
    { title: "Enterprise Best Practices", explain: "Keep contracts shallow, encapsulated, substitutable, and aligned with domain variation.", code: "private state + small stable API", diagram: "decision tree: subtype? → extend; else compose", real: "JPA audit base for truly shared mapping.", tip: "Prefer flexibility and clarity over a deep class tree." },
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
  const quizIds = new Set(quizzes.map((quiz) => quiz.id));
  quizState.completed = [...new Set(quizState.completed.filter((id) => quizIds.has(id)))];
  decisionState.completed = [...new Set(decisionState.completed.filter(
    (index) => Number.isInteger(index) && index >= 0 && index < decisions.length,
  ))];

  function updateScore() {
    const score = quizState.completed.length;
    const xp = score * 10 + decisionState.completed.length * 5;
    const text = `${score} / ${quizzes.length}`;
    document.getElementById("inheritance-quiz-score").textContent = text;
    document.getElementById("quiz-summary-score").textContent = `${text} correct`;
    document.getElementById("quiz-summary-xp").textContent = `${xp} XP`;
    document.getElementById("inheritance-xp").textContent = `${xp} XP`;
    const progress = document.getElementById("inheritance-quiz-progress");
    progress.value = score;
    progress.setAttribute("aria-valuetext", `${score} of ${quizzes.length} checkpoints correct`);
    document.getElementById("inheritance-decision-count").textContent =
      `${decisionState.completed.length} / ${decisions.length} design challenges`;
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

  function buildQuiz(quiz, index) {
    const form = node("form", "quiz-question");
    const fieldset = document.createElement("fieldset");
    fieldset.append(node("legend", "", `${index + 1}. ${quiz.prompt}`));
    fieldset.append(radioChoices(quiz.choices, quiz.id));
    const button = node("button", "", "Check answer");
    button.type = "submit";
    const feedback = node("p", "quiz-feedback", "Choose one answer.");
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    fieldset.append(button, feedback);
    form.append(fieldset);
    const complete = () => {
      form.classList.add("is-correct");
      form.querySelectorAll("input").forEach((input) => {
        input.disabled = true;
        input.checked = input.value === quiz.answer;
      });
      button.disabled = true;
      button.textContent = "Completed";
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
      details.append(node("summary", "", "Explore the hierarchy choice"));
      const answer = node("div", "scenario-recommendation");
      answer.append(
        node("p", "", `Good use: ${scenario.use}`),
        node("p", "", `Avoid: ${scenario.avoid}`),
        node("p", "", `Design question: ${scenario.prompt}`),
        node("p", "", `Answer: ${scenario.answer}`),
      );
      details.append(answer);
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
      const choices = radioChoices([
        "A · Compiles; expected result",
        "B · Compile-time error",
        "C · Runtime exception",
        "D · Compiles, but behavior differs from a common assumption",
      ], `prediction-${index}`);
      choices.querySelectorAll("input").forEach((input) => { input.value = input.value[0]; });
      const button = node("button", "", "Check prediction");
      button.type = "submit";
      const feedback = node("p", "challenge-feedback", "Choose A, B, C, or D.");
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      form.append(choices, button, feedback);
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
      form.append(radioChoices(challenge.choices, `design-${index}`));
      const button = node("button", "", "Check relationship");
      button.type = "submit";
      const feedback = node("p", "challenge-feedback", "Choose inheritance, composition, or interface.");
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      form.append(button, feedback);
      const complete = () => {
        form.classList.add("is-correct");
        form.querySelectorAll("input").forEach((input) => {
          input.disabled = true;
          input.checked = input.value === challenge.answer;
        });
        button.disabled = true;
        button.textContent = "Completed";
        feedback.textContent = `Good design. ${challenge.reason}`;
      };
      if (decisionState.completed.includes(index)) complete();
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const selected = form.querySelector("input:checked");
        if (!selected) {
          feedback.textContent = "Choose a relationship before checking.";
          return;
        }
        if (selected.value !== challenge.answer) {
          form.classList.add("is-incorrect");
          feedback.textContent = `Reconsider the relationship. ${challenge.reason}`;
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
      solution.append(node("p", "", `Issue: ${challenge.issue}`), node("p", "", `Fix: ${challenge.fix}`));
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

  const createButton = document.getElementById("creation-run");
  let createTimers = [];
  createButton.addEventListener("click", () => {
    createTimers.forEach((timer) => window.clearTimeout(timer));
    createTimers = [];
    const steps = [...document.querySelectorAll("#creation-steps li")];
    steps.forEach((step) => step.classList.remove("is-active"));
    createButton.setAttribute("aria-pressed", "true");
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 180 : 700;
    steps.forEach((step, index) => {
      createTimers.push(window.setTimeout(() => {
        step.classList.add("is-active");
        document.getElementById("creation-status").textContent = step.textContent;
        if (index === steps.length - 1) createButton.setAttribute("aria-pressed", "false");
      }, index * delay));
    });
  });

  const constructorButton = document.getElementById("constructor-run");
  let constructorTimers = [];
  constructorButton.addEventListener("click", () => {
    constructorTimers.forEach((timer) => window.clearTimeout(timer));
    constructorTimers = [];
    const steps = [...document.querySelectorAll("[data-constructor-step]")];
    steps.forEach((step) => step.classList.remove("is-active"));
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 180 : 650;
    steps.forEach((step, index) => {
      constructorTimers.push(window.setTimeout(() => {
        step.classList.add("is-active");
        document.getElementById("constructor-status").textContent = `Constructor step ${index + 1}: ${step.textContent}.`;
      }, index * delay));
    });
  });

  const dispatchChoices = document.getElementById("animal-choice");
  const dispatchResult = document.getElementById("dispatch-result");
  const dispatchStatus = document.getElementById("dispatch-status");
  const animalSounds = { Dog: "bark", Cat: "meow", Cow: "moo" };
  document.getElementById("dispatch-run").addEventListener("click", () => {
    const animal = dispatchChoices.value;
    dispatchResult.textContent = `${animal}.sound() → ${animalSounds[animal]}`;
    dispatchStatus.textContent = `The declared reference is Animal; runtime class ${animal} selects its sound() implementation.`;
    dispatchResult.classList.remove("is-arriving");
    void dispatchResult.offsetWidth;
    dispatchResult.classList.add("is-arriving");
  });

  const diamondLab = document.querySelector(".diamond-lab");
  const diamondButton = document.getElementById("diamond-run");
  diamondButton.addEventListener("click", () => {
    const running = diamondButton.getAttribute("aria-pressed") !== "true";
    diamondButton.setAttribute("aria-pressed", String(running));
    diamondLab.classList.toggle("is-animating", running);
    diamondButton.textContent = running ? "Stop ambiguity animation" : "Animate the ambiguous paths";
    document.getElementById("diamond-status").textContent = running
      ? "Both parent paths offer a candidate method; Java avoids this class ambiguity by allowing one superclass."
      : "Interfaces allow multiple capabilities; conflicting defaults must be resolved explicitly.";
  });

  const tabs = [...document.querySelectorAll(".super-tabs [role='tab']")];
  function activateSuperTab(tab) {
    tabs.forEach((item) => {
      const active = item === tab;
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute("aria-controls")).hidden = !active;
    });
    tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateSuperTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      activateSuperTab(tabs[(index + direction + tabs.length) % tabs.length]);
    });
  });
  tabs.forEach((tab, index) => { tab.tabIndex = index === 0 ? 0 : -1; });

  const slidesContainer = document.getElementById("inheritance-slides");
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
    panel.append(node("p", "slide-example", `Real-world example: ${slide.real}`));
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
    if (!readingProgress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    readingProgress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  }
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();
})();
