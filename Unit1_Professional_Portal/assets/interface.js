(() => {
  const quizKey = "java-interface-quizzes-v1";
  const decisionKey = "java-interface-decisions-v1";
  const predictionKey = "java-interface-predictions-v1";
  const quizDone = new Set();
  const decisionDone = new Set();
  const predictionDone = new Set();
  let slideIndex = 0;
  let storageAvailable = true;

  const quizzes = [
    { id: "interface-q1", group: "foundation", prompt: "What does a Java interface primarily define?", choices: ["A contract or capability", "A constructor", "An object with mutable fields", "A database table"], answer: "A contract or capability", explanation: "Interfaces define reference types and caller-facing contracts that classes can implement." },
    { id: "interface-q2", group: "foundation", prompt: "Why might checkout depend on a Payment interface?", choices: ["To hide provider details and allow implementations to vary", "To eliminate runtime objects", "To require one payment vendor", "To make all methods static"], answer: "To hide provider details and allow implementations to vary", explanation: "The service uses a stable capability rather than constructing each concrete payment provider." },
    { id: "interface-q3", group: "foundation", prompt: "Can a Java interface be instantiated directly with `new`?", choices: ["Yes", "No", "Only if it has constants", "Only from a package"], answer: "No", explanation: "An interface has no constructor and cannot be instantiated directly." },
    { id: "interface-q4", group: "foundation", prompt: "How many interfaces can one class implement?", choices: ["One", "Two", "Any number", "None"], answer: "Any number", explanation: "Java permits a class to implement multiple interfaces." },
    { id: "interface-q5", group: "rules", prompt: "What are interface fields implicitly?", choices: ["public static final", "private final instance fields", "protected mutable fields", "package-private static fields"], answer: "public static final", explanation: "Interface variables are constants shared by the interface type." },
    { id: "interface-q6", group: "rules", prompt: "Can an interface declare a constructor?", choices: ["Yes", "No", "Only private", "Only default"], answer: "No", explanation: "Interfaces are not instantiated and have no constructors." },
    { id: "interface-q7", group: "rules", prompt: "What access must a concrete implementation provide for a public interface method?", choices: ["public", "private", "protected", "package-private"], answer: "public", explanation: "An implementing method cannot reduce the accessibility of the public interface contract." },
    { id: "interface-q8", group: "methods", prompt: "Which Java version introduced default interface methods?", choices: ["Java 5", "Java 8", "Java 9", "Java 17"], answer: "Java 8", explanation: "Java 8 added default and static interface methods, enabling compatible interface evolution." },
    { id: "interface-q9", group: "methods", prompt: "How is a static interface method called?", choices: ["Through the declaring interface name", "Through any implementing object only", "Only from a constructor", "It cannot be called"], answer: "Through the declaring interface name", explanation: "Static interface methods belong to the declaring interface and are not inherited as instance methods." },
    { id: "interface-q10", group: "methods", prompt: "Which Java version added private interface methods?", choices: ["Java 8", "Java 9", "Java 11", "Java 17"], answer: "Java 9", explanation: "Private methods factor shared implementation inside an interface." },
    { id: "interface-q11", group: "methods", prompt: "When may an interface declare a default method?", choices: ["To provide compatible inherited behavior", "To store per-object mutable state", "To create a constructor", "To override Object methods as static"], answer: "To provide compatible inherited behavior", explanation: "Default methods can evolve interfaces while preserving behavior for existing implementers." },
    { id: "interface-q12", group: "inheritance", prompt: "Can an interface extend more than one interface?", choices: ["Yes", "No", "Only if sealed", "Only in Java 17"], answer: "Yes", explanation: "An interface may extend multiple interfaces and combine their contracts." },
    { id: "interface-q13", group: "inheritance", prompt: "What if unrelated interfaces provide conflicting default methods?", choices: ["The implementing class must resolve the conflict", "The JVM chooses randomly", "The first imported interface wins", "The class silently becomes abstract"], answer: "The implementing class must resolve the conflict", explanation: "The class must override and explicitly choose or combine the inherited defaults." },
    { id: "interface-q14", group: "functional", prompt: "What defines a functional interface?", choices: ["Exactly one abstract method", "Exactly one method total", "No methods", "One constructor"], answer: "Exactly one abstract method", explanation: "It may also have default, static, and private methods; the SAM enables lambda targeting." },
    { id: "interface-q15", group: "functional", prompt: "What does the target type provide to a lambda expression?", choices: ["The functional method's signature", "A new thread automatically", "A class constructor", "A mutable field"], answer: "The functional method's signature", explanation: "The compiler uses the target functional-interface type to type-check the lambda." },
    { id: "interface-q16", group: "functional", prompt: "Which standard type is a functional interface?", choices: ["Predicate<T>", "ArrayList<T>", "StringBuilder", "HashMap<K,V>"], answer: "Predicate<T>", explanation: "Predicate<T> has one abstract test(T) method and represents a boolean-valued test." },
    { id: "interface-q17", group: "functional", prompt: "What does a marker interface traditionally communicate?", choices: ["A type-level property or capability", "A required constructor", "A default database", "A private helper method"], answer: "A type-level property or capability", explanation: "Marker interfaces such as Serializable carry type-level meaning to APIs or frameworks." },
    { id: "interface-q18", group: "comparison", prompt: "Which can declare constructors and per-instance fields?", choices: ["Abstract class", "Interface", "Both equally", "Neither"], answer: "Abstract class", explanation: "An abstract class can hold instance state and constructors; an interface cannot." },
    { id: "interface-q19", group: "comparison", prompt: "Which is typically the better contract for unrelated types sharing one capability?", choices: ["Interface", "A single concrete superclass", "A mutable global object", "A public field"], answer: "Interface", explanation: "A capability interface avoids forcing unrelated classes into one class hierarchy." },
    { id: "interface-q20", group: "design", prompt: "What does dependency injection do in an interface-based design?", choices: ["Supplies a chosen implementation to a consumer", "Automatically makes methods static", "Creates an interface for every class", "Enforces user authorization"], answer: "Supplies a chosen implementation to a consumer", explanation: "DI assembles objects; polymorphism lets the consumer use the dependency through its contract." },
    { id: "interface-q21", group: "best-practices", prompt: "Should every Spring service automatically have a same-named interface?", choices: ["Yes, always", "No; add one when it serves a boundary, variation, or seam", "Only for private classes", "Only when using records"], answer: "No; add one when it serves a boundary, variation, or seam", explanation: "Avoid interface-per-class ceremony without a client or architectural benefit." },
    { id: "interface-q22", group: "patterns", prompt: "Which pattern packages interchangeable algorithms behind a shared contract?", choices: ["Strategy", "Singleton only", "Builder", "Prototype"], answer: "Strategy", explanation: "A context delegates to one selected strategy implementation." },
    { id: "interface-q23", group: "modern", prompt: "Can a Java record implement an interface?", choices: ["Yes", "No", "Only when abstract", "Only before Java 17"], answer: "Yes", explanation: "Records are classes and can implement interfaces." },
    { id: "interface-q24", group: "modern", prompt: "What does a sealed interface restrict?", choices: ["Which direct types may extend or implement it", "Which methods can be called", "Which JVM may run it", "Whether it can be generic"], answer: "Which direct types may extend or implement it", explanation: "Sealed types declare a controlled permitted subtype set." },
    { id: "interface-q25", group: "jvm", prompt: "Does the Java specification require an interface table or vtable implementation?", choices: ["Yes, for every object", "No; those are implementation models", "Only for records", "Only for abstract classes"], answer: "No; those are implementation models", explanation: "Java specifies behavior, not a particular JVM object layout or dispatch data structure." }
  ];

  const scenarios = [
    { title: "Payment gateway", problem: "Checkout can use UPI, card, PayPal, or wallet providers.", benefit: "A Payment contract keeps checkout independent of vendor protocols and enables provider selection at a boundary." },
    { title: "Authentication system", problem: "Users authenticate with Google, Microsoft, GitHub, or LDAP.", benefit: "Provider adapters implement a stable identity-provider port while callback validation and authorization remain explicit." },
    { title: "Notification service", problem: "An application sends email, SMS, push, and WhatsApp messages.", benefit: "A sender capability lets a use case change delivery channel without channel-specific branches everywhere." },
    { title: "Cloud storage", problem: "Files may be kept in local storage, S3-compatible storage, or another cloud.", benefit: "A storage port can isolate volatile infrastructure when storage substitution is a real architectural need." },
    { title: "Shipping provider", problem: "An order can request quotes and tracking from several carriers.", benefit: "Carrier adapters map provider-specific APIs into an application-owned shipping contract." },
    { title: "Banking platform", problem: "Multiple ledgers or notification backends serve one account workflow.", benefit: "Focused ports let policy code depend on capabilities while implementations handle integrations." }
  ];

  const predictions = [
    { title: "Payment implementation", code: "interface Payment { void pay(); }\nclass UPI implements Payment { public void pay() { System.out.print(\"UPI\"); } }\nPayment p = new UPI(); p.pay();", answer: "A", explanation: "It compiles and prints UPI; the UPI object implements the interface method." },
    { title: "Interface default method", code: "interface Label { default String text() { return \"default\"; } }\nclass Product implements Label {}\nSystem.out.print(new Product().text());", answer: "B", explanation: "It prints default; Product inherits the default implementation." },
    { title: "Interface constant mutation", code: "interface Limits { int MAX = 10; }\nclass Demo { void change() { Limits.MAX = 20; } }", answer: "C", explanation: "Compile-time error: interface fields are implicitly final." },
    { title: "Class method wins over default", code: "class Base { public String name() { return \"base\"; } }\ninterface Named { default String name() { return \"interface\"; } }\nclass Child extends Base implements Named {}\nSystem.out.print(new Child().name());", answer: "A", explanation: "It prints base; an inherited class method takes precedence over an interface default." },
    { title: "Static interface helper", code: "interface Tools { static int twice(int n) { return n * 2; } }\nSystem.out.print(Tools.twice(4));", answer: "B", explanation: "It prints 8; static interface methods are called through the declaring interface." },
    { title: "Static method through instance", code: "interface Tools { static int twice(int n) { return n * 2; } }\nTools tools = null; tools.twice(2);", answer: "C", explanation: "Compile-time error: interface static methods are not inherited instance methods; call Tools.twice(2)." },
    { title: "Private interface helper", code: "interface Greeting { private String word() { return \"hi\"; } default String greet() { return word(); } }\nclass Hello implements Greeting {}\nSystem.out.print(new Hello().greet());", answer: "B", explanation: "It prints hi; the default method can invoke its private interface helper." },
    { title: "External private interface call", code: "interface Check { private boolean ok() { return true; } }\nclass Demo implements Check { boolean test() { return ok(); } }", answer: "C", explanation: "Compile-time error: private interface methods are not inherited or accessible to implementers." },
    { title: "Resolve default conflict", code: "interface A { default String value() { return \"A\"; } }\ninterface B { default String value() { return \"B\"; } }\nclass C implements A, B { public String value() { return A.super.value() + B.super.value(); } }\nSystem.out.print(new C().value());", answer: "A", explanation: "It prints AB; C explicitly resolves both defaults using qualified super calls." },
    { title: "Unresolved default conflict", code: "interface A { default void go() {} }\ninterface B { default void go() {} }\nclass C implements A, B {}", answer: "C", explanation: "Compile-time error: C must override go() to resolve the conflict." },
    { title: "Functional interface lambda", code: "@FunctionalInterface interface Op { int apply(int x); }\nOp twice = x -> x * 2;\nSystem.out.print(twice.apply(5));", answer: "A", explanation: "It prints 10; the lambda implements the single abstract method." },
    { title: "Predicate test", code: "java.util.function.Predicate<String> nonEmpty = s -> !s.isEmpty();\nSystem.out.print(nonEmpty.test(\"java\"));", answer: "A", explanation: "It prints true; Predicate.test returns a boolean." },
    { title: "Functional interface with default method", code: "@FunctionalInterface interface Task { void run(); default String kind() { return \"task\"; } }\nTask t = () -> {};\nt.run(); System.out.print(t.kind());", answer: "B", explanation: "It prints task; default methods do not add another abstract method to the SAM." },
    { title: "Two abstract methods", code: "@FunctionalInterface interface Invalid { void one(); void two(); }", answer: "C", explanation: "Compile-time error: the interface has two abstract methods and is not functional." },
    { title: "Interface inheritance", code: "interface A { String first(); }\ninterface B extends A { String second(); }\nclass C implements B { public String first(){return \"1\";} public String second(){return \"2\";} }\nSystem.out.print(new C().first() + new C().second());", answer: "A", explanation: "It prints 12; C implements both inherited and newly declared abstract methods." },
    { title: "Multiple interfaces", code: "interface Camera { String photo(); }\ninterface Music { String play(); }\nclass Phone implements Camera, Music { public String photo(){return \"P\";} public String play(){return \"M\";} }\nSystem.out.print(new Phone().photo() + new Phone().play());", answer: "A", explanation: "It prints PM; Phone implements both independent contracts." },
    { title: "Interface polymorphism", code: "interface Sender { String send(); }\nclass Email implements Sender { public String send(){return \"email\";} }\nSender sender = new Email(); System.out.print(sender.send());", answer: "A", explanation: "It prints email; runtime implementation supplies the overridden interface method." },
    { title: "Marker interface type check", code: "class Note implements java.io.Serializable {}\nSystem.out.print(new Note() instanceof java.io.Serializable);", answer: "A", explanation: "It prints true; Note implements the marker interface." },
    { title: "Record implements interface", code: "interface HasId { String id(); }\nrecord User(String id) implements HasId {}\nSystem.out.print(new User(\"u1\").id());", answer: "A", explanation: "It prints u1; the record accessor satisfies the interface method." },
    { title: "Sealed interface implementation", code: "sealed interface Outcome permits Success, Failure {}\nrecord Success(String value) implements Outcome {}\nrecord Failure(String reason) implements Outcome {}\nOutcome result = new Success(\"ok\");\nSystem.out.print(result instanceof Success);", answer: "A", explanation: "It prints true; Success is explicitly permitted and implements Outcome." }
  ];

  const decisions = [
    { prompt: "UPI, card, and wallet providers offer the same charge capability with different APIs. Choose an abstraction.", answer: "Interface", reason: "A small PaymentProvider contract supports unrelated, interchangeable implementations." },
    { prompt: "A related family of reports shares validated state, constructor logic, and a template algorithm. Choose a base design.", answer: "Abstract class", reason: "An abstract class can share state, construction, and implementation within a genuine family." },
    { prompt: "A response value contains an immutable ID and display label with no changing lifecycle. Choose a Java 17 type.", answer: "Record", reason: "A record succinctly models immutable data and generates accessors and value methods." },
    { prompt: "A single internal helper has one implementation, no client boundary, and no known variation. Choose the simplest design.", answer: "Concrete class", reason: "A concrete class avoids a speculative interface with no current client benefit." },
    { prompt: "Unrelated email and SMS senders need one send capability. Which contract?", answer: "Interface", reason: "A capability interface allows unrelated implementations to satisfy the same client contract." },
    { prompt: "A base class must initialize shared protected state and provide a partially implemented workflow. Which type?", answer: "Abstract class", reason: "Abstract classes support constructors, instance fields, concrete methods, and abstract hooks." },
    { prompt: "A small immutable point has x and y values and value equality is useful. Which type?", answer: "Record", reason: "A record fits a transparent immutable data carrier." },
    { prompt: "A utility has no varying implementation and is used only inside one module. Which first choice?", answer: "Concrete class", reason: "Do not add an abstraction without a useful contract, variation point, or test seam." },
    { prompt: "A service should accept any storage adapter with load/save behavior. Which type?", answer: "Interface", reason: "An application-owned repository or storage port decouples use cases from persistence adapters." },
    { prompt: "Several classes share meaningful instance state and invariant logic as one stable subtype family. Which type?", answer: "Abstract class", reason: "An abstract base can centralize shared state and behavior when the family relationship is valid." },
    { prompt: "A request object is an immutable tuple of validated fields with no identity lifecycle. Which type?", answer: "Record", reason: "A record can model concise input data; validate in its compact constructor or at the boundary." },
    { prompt: "One service implementation has no plausible substitute or architectural boundary today. What should you create?", answer: "Concrete class", reason: "Keep it concrete until a contract earns its maintenance cost." },
    { prompt: "A plugin ecosystem needs third-party implementations to fulfill a documented capability. Which type?", answer: "Interface", reason: "Interfaces are suitable extension contracts when semantics and compatibility are well-defined." },
    { prompt: "A family of file processors needs shared template steps and overridable hooks. Which type?", answer: "Abstract class", reason: "A template-method base can own common workflow and extension points." },
    { prompt: "A money value stores cents and currency and should be immutable with value semantics. Which Java type?", answer: "Record", reason: "A record is a good value type when components and invariants are well-defined." },
    { prompt: "A platform has a notification client and replaceable SMS/email/push adapters. Which design boundary?", answer: "Interface", reason: "A focused notification contract lets the client delegate to interchangeable channels." },
    { prompt: "A type needs mutable internal lifecycle state, validation methods, and object identity. Which type?", answer: "Concrete class", reason: "A regular class is appropriate for an entity or stateful object with behavior and lifecycle." },
    { prompt: "A shared contract includes 30 unrelated methods for clients that need only one each. What should replace it?", answer: "Interface", reason: "Split the fat interface into small client-specific capabilities following Interface Segregation." },
    { prompt: "A parent type has methods a child cannot honor without throwing UnsupportedOperationException. Keep extending it?", answer: "Concrete class", reason: "Redesign the subtype contract; use a focused interface or composition rather than invalid inheritance." },
    { prompt: "A sealed hierarchy models exactly Success and Failure values, each carrying data. Which combination fits?", answer: "Record", reason: "Use a sealed interface for the closed contract and records for immutable variants." }
  ];

  const debugging = [
    { title: "Private abstract interface method", code: "interface Payment { private void pay(); }", issue: "A private interface method cannot be an abstract implementation obligation for implementers.", fix: "Declare `void pay();` as a public abstract contract method, or provide a private helper with a body." },
    { title: "Missing public implementation", code: "interface Payment { void pay(); }\nclass Upi implements Payment { void pay() {} }", issue: "The implementation weakens the public interface method to package-private.", fix: "Declare `public void pay()`." },
    { title: "Instantiate an interface", code: "Payment payment = new Payment();", issue: "Interfaces cannot be instantiated directly.", fix: "Instantiate an implementing class and assign it to the Payment reference." },
    { title: "Add a constructor to interface", code: "interface Payment { Payment() {} }", issue: "Interfaces do not declare constructors.", fix: "Initialize implementation state in an implementing class constructor." },
    { title: "Mutate an interface constant", code: "interface Limits { int MAX = 3; }\nLimits.MAX = 4;", issue: "MAX is implicitly public static final and cannot be reassigned.", fix: "Use external configuration for values that must vary at runtime." },
    { title: "Default conflict unresolved", code: "interface A { default void run() {} }\ninterface B { default void run() {} }\nclass Worker implements A, B {}", issue: "The class inherits two unrelated defaults with the same signature.", fix: "Override run() in Worker and explicitly choose or combine behavior." },
    { title: "Interface static method called as instance", code: "interface Tools { static int twice(int n) { return n * 2; } }\nnew Tools() {}.twice(2);", issue: "Static interface methods belong to the declaring interface and are not inherited instance methods.", fix: "Call `Tools.twice(2)`." },
    { title: "Private helper called by implementer", code: "interface Check { private boolean valid() { return true; } }\nclass Impl implements Check { boolean test() { return valid(); } }", issue: "Private interface methods are not inherited or visible to implementing classes.", fix: "Call the helper only from a default/static method inside the interface, or declare an appropriate contract method." },
    { title: "Fat interface", code: "interface Manager { void charge(); void ship(); void email(); void print(); }", issue: "Clients and implementers depend on unrelated operations.", fix: "Split capabilities into focused interfaces and compose them where needed." },
    { title: "One-to-one interface ceremony", code: "interface TaxHelper { int tax(int cents); }\nfinal class TaxHelperImpl implements TaxHelper { ... }", issue: "A contract with one implementation and no client boundary or variation may add needless indirection.", fix: "Keep a concrete class until an interface serves a real consumer, seam, or extension point." },
    { title: "Default method conflict hidden by assumption", code: "interface A { default String name(){return \"a\";} }\ninterface B { default String name(){return \"b\";} }\nclass C implements A, B {}", issue: "Java does not choose an unrelated default arbitrarily.", fix: "Implement name() in C and explicitly select or combine `A.super.name()` and `B.super.name()`." },
    { title: "Wrong annotation", code: "@FunctionalInterface interface Job { void run(); void stop(); }", issue: "The interface has two abstract methods, so it is not functional.", fix: "Remove one abstract method or remove @FunctionalInterface if a SAM is not intended." },
    { title: "Invalid functional interface", code: "@FunctionalInterface interface Job { void run(); void stop(); }", issue: "A functional interface must have exactly one abstract method.", fix: "Split capabilities or make one method a default method when semantics permit." },
    { title: "Abstract class chosen for unrelated roles", code: "class EmailSender extends DatabaseConnection {}", issue: "Email sending is not a subtype of a database connection.", fix: "Implement a sender capability and compose/inject repository dependencies." },
    { title: "Leaky vendor contract", code: "interface Payment { VendorSdkReceipt charge(VendorSdkRequest request); }", issue: "The interface still couples every client to vendor-specific SDK types.", fix: "Translate to application-owned command/result types inside an adapter." },
    { title: "Class forgot one interface method", code: "interface Camera { void photo(); void video(); }\nclass BasicCamera implements Camera { public void photo() {} }", issue: "A concrete class has not implemented video().", fix: "Implement it or declare BasicCamera abstract; reconsider whether the interface is too broad." },
    { title: "Record cannot extend a class", code: "class Base {}\nrecord Point(int x) extends Base {}", issue: "Records are implicitly final and extend java.lang.Record; they cannot extend another class.", fix: "Use composition or implement an interface; use a regular class if class inheritance is required." },
    { title: "Marker mistaken for behavior contract", code: "interface Cloneable { Object copy(); }", issue: "This is no longer a marker interface because it declares an abstract operation; the example also risks conflicting with java.lang.Cloneable semantics.", fix: "Use a purpose-named copy contract such as `Copyable<T>` or use copy constructors/factories." },
    { title: "Conflicting inherited abstract signatures", code: "interface A { Number value(); }\ninterface B { String value(); }\ninterface C extends A, B {}", issue: "One method cannot satisfy unrelated return types Number and String.", fix: "Redesign the parent contracts so inherited signatures are compatible." },
    { title: "Protected interface method", code: "interface Service { protected void execute(); }", issue: "Interface methods cannot use protected visibility in this declaration.", fix: "Use a public contract method, or a private helper with a body for internal reuse." }
  ];

  const slides = [
    { title: "Why Interfaces Exist", explain: "Concrete provider branches couple clients to implementation details.", code: "Payment payment = provider;", diagram: "client → contract → interchangeable providers", real: "Add a payment provider without rewriting checkout.", tip: "Name the boundary and client benefit." },
    { title: "What Is a Contract?", explain: "A capability interface says what clients may ask without specifying provider internals.", code: "interface Payment { Receipt pay(...); }", diagram: "caller → stable capability → implementation", real: "A shipping client calls quote without knowing the carrier SDK.", tip: "Contracts include semantics and failure behavior, not only signatures." },
    { title: "Implementing Interfaces", explain: "A concrete class fulfills abstract operations with public implementations.", code: "final class Upi implements Payment { ... }", diagram: "Payment method → UpiPayment body", real: "A UPI adapter speaks the provider protocol.", tip: "Use @Override to let the compiler check the contract." },
    { title: "Multiple Inheritance", explain: "A class can combine unrelated capabilities by implementing multiple interfaces.", code: "class Phone implements Camera, MusicPlayer", diagram: "Camera + MusicPlayer → Smartphone", real: "A phone offers photo and audio behavior.", tip: "Resolve conflicting defaults explicitly." },
    { title: "Functional Interfaces", explain: "One abstract method makes a contract targetable by a lambda.", code: "Predicate<String> nonEmpty = s -> !s.isEmpty();", diagram: "SAM type → lambda behavior → invocation", real: "Filter names with a predicate.", tip: "@FunctionalInterface asks the compiler to enforce SAM intent." },
    { title: "Lambda Expressions", explain: "A lambda gives behavior compatible with the target functional-interface method.", code: "Runnable r = () -> work();", diagram: "target type → lambda → run()", real: "Pass a small callback to a scheduler.", tip: "Lambdas do not create an interface definition automatically." },
    { title: "Dependency Injection", explain: "The composition root supplies a collaborator behind the consumer's contract.", code: "CheckoutService(Payment payment)", diagram: "configuration → implementation → service port", real: "Inject a test fake or a real provider adapter.", tip: "DI is assembly; the contract still needs design." },
    { title: "Spring Boot Interfaces", explain: "Spring creates and injects beans that satisfy requested dependency types.", code: "EmployeeService service", diagram: "controller → service contract → bean", real: "Repositories often expose an interface backed by a generated proxy.", tip: "Avoid interface-per-service without a meaningful boundary." },
    { title: "Enterprise Applications", explain: "Ports isolate business use cases from volatile external systems.", code: "PaymentPort → GatewayAdapter", diagram: "use case → port ← adapters", real: "Swap a shipping provider without rewriting order rules.", tip: "Application-owned contracts reduce vendor leakage." },
    { title: "Best Practices", explain: "Keep interfaces cohesive, client-oriented, and aligned with actual extension needs.", code: "small contract + clear semantics", diagram: "real boundary? → interface; else simpler class", real: "Separate payment, shipping, and notification capabilities.", tip: "Favor the smallest abstraction that supports the client." }
  ];

  const interviews = [
    { q: "What is an interface?", a: "An interface is a Java reference type that defines a contract or capability. Classes implement it so clients can depend on behavior rather than a particular implementation.", follow: "Can an interface have implemented methods?", trap: "It is not itself an object or a constructor-bearing class." },
    { q: "Why use interfaces?", a: "They support decoupling, substitutable implementations, test seams, and clear capability boundaries where these benefits matter.", follow: "How does a fake implementation help a test?", trap: "Do not claim an interface automatically improves every design." },
    { q: "Interface vs class?", a: "An interface defines a contract and has no constructors or per-instance fields. A class can be instantiated, own state, and implement multiple interfaces while extending one class.", follow: "Can an interface be instantiated?", trap: "An interface reference can point to an implementing object." },
    { q: "Interface vs abstract class?", a: "Interfaces model capabilities and allow multiple implementation; abstract classes can share constructors, instance state, and implementation within one class hierarchy.", follow: "When would an abstract base be useful?", trap: "Do not pick a base class only for code reuse." },
    { q: "What is a functional interface?", a: "An interface with exactly one abstract method (SAM); it can be implemented with a lambda or method reference. It may also have default, static, and private methods.", follow: "What does @FunctionalInterface do?", trap: "It does not mean the interface may contain only one method total." },
    { q: "What is a marker interface?", a: "An interface with no abstract methods that communicates a type-level property to consumers or frameworks; Serializable and Cloneable are familiar examples.", follow: "When might an annotation be preferable?", trap: "Cloneable does not itself define a public copy operation." },
    { q: "How does Java support multiple inheritance with interfaces?", a: "A class can implement multiple interfaces and combine their capability contracts. Conflicting inherited defaults require an explicit override.", follow: "Can interfaces themselves extend multiple interfaces?", trap: "Java classes still have only one direct superclass." },
    { q: "What are default methods?", a: "Interface instance methods with an implementation, introduced in Java 8 to support interface evolution and shared behavior.", follow: "How are conflicting defaults resolved?", trap: "Static interface methods are not default methods." },
    { q: "How do interfaces help dependency injection?", a: "A consumer can request a contract; a composition root or container supplies a selected implementation, enabling substitution and focused tests.", follow: "Should every Spring service expose an interface?", trap: "Dependency injection does not justify an abstraction by itself." },
    { q: "What is a sealed interface?", a: "An interface that restricts which direct classes or interfaces may extend/implement it, using a permits clause and rules for permitted subtype modifiers.", follow: "Can a record implement a sealed interface?", trap: "In Java 17, pattern switch was preview; be precise about feature version." },
    { q: "What is the JVM's interface method resolution model?", a: "The runtime invokes the implementation compatible with the receiver object's class. JVMs may use tables, inline caches, or other strategies; the Java specification does not mandate a vtable.", follow: "Can JIT inline interface calls?", trap: "Do not describe one HotSpot mechanism as a Java language guarantee." },
    { q: "What is Interface Segregation Principle?", a: "Clients should not be forced to depend on methods they do not use; split broad contracts into cohesive, client-oriented interfaces.", follow: "What does a fat interface cause?", trap: "More interfaces is not automatically better; aim for useful contracts." }
  ];

  function makeExample(name, body) {
    return `public class ${name} {\n${body.trim().split("\n").map(line => `    ${line}`).join("\n")}\n}`;
  }

  const examples = [
    { title: "Basic Interface Example", name: "BasicInterfaceExample", code: makeExample("BasicInterfaceExample", `interface Greeter { String greet(); }
static final class Friendly implements Greeter { public String greet() { return "Hello"; } }
public static void main(String[] args) {
    Greeter greeter = new Friendly();
    System.out.println(greeter.greet());
}`) },
    { title: "Payment Interface", name: "PaymentInterfaceDemo", code: makeExample("PaymentInterfaceDemo", `interface Payment { String pay(long cents); }
public static void main(String[] args) {
    Payment payment = cents -> "paid " + cents;
    System.out.println(payment.pay(500));
}`) },
    { title: "UPI Implementation", name: "UpiImplementationExample", code: makeExample("UpiImplementationExample", `interface Payment { String pay(long cents); }
static final class Upi implements Payment { public String pay(long cents) { return "UPI " + cents; } }
public static void main(String[] args) {
    Payment payment = new Upi();
    System.out.println(payment.pay(1000));
}`) },
    { title: "Card Implementation", name: "CardImplementationExample", code: makeExample("CardImplementationExample", `interface Payment { String pay(long cents); }
static final class Card implements Payment { public String pay(long cents) { return "CARD " + cents; } }
public static void main(String[] args) {
    System.out.println(new Card().pay(1250));
}`) },
    { title: "Wallet Implementation", name: "WalletImplementationExample", code: makeExample("WalletImplementationExample", `interface Payment { String pay(long cents); }
static final class Wallet implements Payment { public String pay(long cents) { return "WALLET " + cents; } }
public static void main(String[] args) {
    Payment payment = new Wallet();
    System.out.println(payment.pay(875));
}`) },
    { title: "Notification Interface", name: "NotificationInterfaceDemo", code: makeExample("NotificationInterfaceDemo", `interface Notifier { String send(String message); }
static final class Email implements Notifier { public String send(String message) { return "email:" + message; } }
public static void main(String[] args) {
    Notifier notifier = new Email();
    System.out.println(notifier.send("ready"));
}`) },
    { title: "Email Notification", name: "EmailNotificationExample", code: makeExample("EmailNotificationExample", `interface Notifier { String send(String text); }
static final class EmailNotifier implements Notifier { public String send(String text) { return "email sent: " + text; } }
public static void main(String[] args) {
    System.out.println(new EmailNotifier().send("welcome"));
}`) },
    { title: "SMS Notification", name: "SmsNotificationExample", code: makeExample("SmsNotificationExample", `interface Notifier { String send(String text); }
static final class SmsNotifier implements Notifier { public String send(String text) { return "sms sent: " + text; } }
public static void main(String[] args) {
    Notifier notifier = new SmsNotifier();
    System.out.println(notifier.send("code"));
}`) },
    { title: "Push Notification", name: "PushNotificationExample", code: makeExample("PushNotificationExample", `interface Notifier { String send(String text); }
static final class PushNotifier implements Notifier { public String send(String text) { return "push sent: " + text; } }
public static void main(String[] args) {
    System.out.println(new PushNotifier().send("update"));
}`) },
    { title: "Interface Variables", name: "InterfaceVariablesExample", code: makeExample("InterfaceVariablesExample", `interface Limits { int MAX_SIZE = 64; }
public static void main(String[] args) {
    System.out.println(Limits.MAX_SIZE);
}`) },
    { title: "Interface Inheritance", name: "InterfaceInheritanceExample", code: makeExample("InterfaceInheritanceExample", `interface Readable { String read(); }
interface Document extends Readable { String title(); }
static final class Report implements Document {
    public String read() { return "content"; }
    public String title() { return "annual"; }
}
public static void main(String[] args) {
    Document document = new Report();
    System.out.println(document.title() + ": " + document.read());
}`) },
    { title: "Multiple Interface Implementation", name: "MultipleInterfaceImplementationExample", code: makeExample("MultipleInterfaceImplementationExample", `interface Camera { String photo(); }
interface MusicPlayer { String play(); }
static final class Phone implements Camera, MusicPlayer {
    public String photo() { return "photo"; }
    public String play() { return "music"; }
}
public static void main(String[] args) {
    Phone phone = new Phone();
    System.out.println(phone.photo() + " + " + phone.play());
}`) },
    { title: "Functional Interface", name: "FunctionalInterfaceExample", code: makeExample("FunctionalInterfaceExample", `@FunctionalInterface
interface Converter { int convert(String text); }
public static void main(String[] args) {
    Converter converter = Integer::parseInt;
    System.out.println(converter.convert("42"));
}`) },
    { title: "Runnable Example", name: "RunnableInterfaceExample", code: makeExample("RunnableInterfaceExample", `public static void main(String[] args) {
    Runnable task = () -> System.out.println("task ran");
    task.run();
}`) },
    { title: "Predicate Example", name: "PredicateInterfaceExample", code: makeExample("PredicateInterfaceExample", `public static void main(String[] args) {
    java.util.function.Predicate<Integer> positive = value -> value > 0;
    System.out.println(positive.test(7));
}`) },
    { title: "Consumer Example", name: "ConsumerInterfaceExample", code: makeExample("ConsumerInterfaceExample", `public static void main(String[] args) {
    java.util.function.Consumer<String> printer = System.out::println;
    printer.accept("hello");
}`) },
    { title: "Supplier Example", name: "SupplierInterfaceExample", code: makeExample("SupplierInterfaceExample", `public static void main(String[] args) {
    java.util.function.Supplier<String> greeting = () -> "welcome";
    System.out.println(greeting.get());
}`) },
    { title: "Function Example", name: "FunctionInterfaceExample", code: makeExample("FunctionInterfaceExample", `public static void main(String[] args) {
    java.util.function.Function<String, Integer> length = String::length;
    System.out.println(length.apply("interface"));
}`) },
    { title: "Lambda Example", name: "LambdaInterfaceExample", code: makeExample("LambdaInterfaceExample", `@FunctionalInterface
interface Operation { int apply(int left, int right); }
public static void main(String[] args) {
    Operation multiply = (left, right) -> left * right;
    System.out.println(multiply.apply(6, 7));
}`) },
    { title: "Marker Interface Example", name: "MarkerInterfaceExample", code: makeExample("MarkerInterfaceExample", `interface Auditable {}
static final class Invoice implements Auditable {}
public static void main(String[] args) {
    Object invoice = new Invoice();
    System.out.println(invoice instanceof Auditable);
}`) },
    { title: "Serializable Example", name: "SerializableInterfaceExample", code: makeExample("SerializableInterfaceExample", `static final class Note implements java.io.Serializable {
    private static final long serialVersionUID = 1L;
    private final String text;
    Note(String text) { this.text = text; }
}
public static void main(String[] args) throws Exception {
    java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
    try (java.io.ObjectOutputStream out = new java.io.ObjectOutputStream(bytes)) {
        out.writeObject(new Note("hello"));
    }
    System.out.println(bytes.size() > 0);
}`) },
    { title: "Cloneable Example", name: "CloneableInterfaceExample", code: makeExample("CloneableInterfaceExample", `static final class Item implements Cloneable {
    private final String name;
    Item(String name) { this.name = name; }
    @Override public Item clone() {
        try { return (Item) super.clone(); }
        catch (CloneNotSupportedException error) { throw new AssertionError(error); }
    }
}
public static void main(String[] args) {
    Item original = new Item("pen");
    System.out.println(original != original.clone());
}`) },
    { title: "Abstract Class Comparison", name: "AbstractClassComparisonExample", code: makeExample("AbstractClassComparisonExample", `static abstract class Shape {
    private final String color;
    Shape(String color) { this.color = color; }
    String color() { return color; }
    abstract int sides();
}
static final class Triangle extends Shape {
    Triangle(String color) { super(color); }
    int sides() { return 3; }
}
public static void main(String[] args) {
    Shape shape = new Triangle("blue");
    System.out.println(shape.color() + " " + shape.sides());
}`) },
    { title: "Strategy Pattern", name: "StrategyPatternInterfaceExample", code: makeExample("StrategyPatternInterfaceExample", `interface Discount { int apply(int cents); }
static final class TenPercent implements Discount { public int apply(int cents) { return cents * 90 / 100; } }
static final class Checkout {
    private final Discount discount;
    Checkout(Discount discount) { this.discount = discount; }
    int total(int cents) { return discount.apply(cents); }
}
public static void main(String[] args) {
    System.out.println(new Checkout(new TenPercent()).total(1000));
}`) },
    { title: "Factory Pattern", name: "FactoryPatternInterfaceExample", code: makeExample("FactoryPatternInterfaceExample", `interface Sender { String send(); }
static final class Email implements Sender { public String send() { return "email"; } }
static final class SenderFactory {
    static Sender create(String key) {
        if (key.equals("email")) return new Email();
        throw new IllegalArgumentException(key);
    }
}
public static void main(String[] args) {
    Sender sender = SenderFactory.create("email");
    System.out.println(sender.send());
}`) },
    { title: "Command Pattern", name: "CommandPatternInterfaceExample", code: makeExample("CommandPatternInterfaceExample", `interface Command { void execute(); }
static final class PrintCommand implements Command {
    private final String text;
    PrintCommand(String text) { this.text = text; }
    public void execute() { System.out.println(text); }
}
public static void main(String[] args) {
    Command command = new PrintCommand("executed");
    command.execute();
}`) },
    { title: "Observer Pattern", name: "ObserverPatternInterfaceExample", code: makeExample("ObserverPatternInterfaceExample", `interface Listener { void onEvent(String event); }
static final class EventBus {
    private final java.util.List<Listener> listeners = new java.util.ArrayList<>();
    void add(Listener listener) { listeners.add(listener); }
    void publish(String event) { for (Listener listener : listeners) listener.onEvent(event); }
}
public static void main(String[] args) {
    EventBus bus = new EventBus();
    bus.add(System.out::println);
    bus.publish("created");
}`) },
    { title: "Spring Service Example", name: "SpringServiceInterfaceExample", code: makeExample("SpringServiceInterfaceExample", `interface EmployeeService { String findName(int id); }
static final class DefaultEmployeeService implements EmployeeService {
    public String findName(int id) { return "employee-" + id; }
}
static final class EmployeeController {
    private final EmployeeService service;
    EmployeeController(EmployeeService service) { this.service = service; }
    String get(int id) { return service.findName(id); }
}
public static void main(String[] args) {
    EmployeeController controller = new EmployeeController(new DefaultEmployeeService());
    System.out.println(controller.get(8));
}`) },
    { title: "Repository Example", name: "RepositoryInterfaceExample", code: makeExample("RepositoryInterfaceExample", `interface EmployeeRepository { String findById(int id); }
static final class InMemoryEmployees implements EmployeeRepository {
    public String findById(int id) { return "employee-" + id; }
}
public static void main(String[] args) {
    EmployeeRepository repository = new InMemoryEmployees();
    System.out.println(repository.findById(2));
}`) },
    { title: "UserDetailsService Example (standalone analogue)", name: "UserDetailsServiceAnalogueExample", code: makeExample("UserDetailsServiceAnalogueExample", `interface UserDetailsService {
    String loadUsername(String username);
}
static final class DirectoryUserDetailsService implements UserDetailsService {
    public String loadUsername(String username) { return "loaded:" + username; }
}
public static void main(String[] args) {
    UserDetailsService service = new DirectoryUserDetailsService();
    System.out.println(service.loadUsername("ada"));
}`) },
    { title: "Record + Interface Example", name: "RecordInterfaceExample", code: makeExample("RecordInterfaceExample", `interface Person { String name(); }
record Employee(String name, String department) implements Person {}
public static void main(String[] args) {
    Person person = new Employee("Rae", "Design");
    System.out.println(person.name());
}`) },
    { title: "Sealed Interface Example", name: "SealedInterfaceExample", code: makeExample("SealedInterfaceExample", `sealed interface Result permits Success, Failure {}
record Success(String value) implements Result {}
record Failure(String message) implements Result {}
public static void main(String[] args) {
    Result result = new Success("done");
    System.out.println(result instanceof Success success ? success.value() : "failed");
}`) },
    { title: "Enterprise Architecture Example", name: "EnterpriseInterfaceArchitectureExample", code: makeExample("EnterpriseInterfaceArchitectureExample", `interface PaymentPort { String charge(long cents); }
static final class FakeGateway implements PaymentPort { public String charge(long cents) { return "receipt-" + cents; } }
static final class OrderService {
    private final PaymentPort payments;
    OrderService(PaymentPort payments) { this.payments = payments; }
    String placeOrder(long cents) { return payments.charge(cents); }
}
public static void main(String[] args) {
    OrderService service = new OrderService(new FakeGateway());
    System.out.println(service.placeOrder(3000));
}`) },
    { title: "Dependency Injection Example", name: "DependencyInjectionInterfaceExample", code: makeExample("DependencyInjectionInterfaceExample", `interface Clock { String now(); }
static final class FixedClock implements Clock { public String now() { return "2026-01-01"; } }
static final class AuditService {
    private final Clock clock;
    AuditService(Clock clock) { this.clock = clock; }
    String timestamp() { return clock.now(); }
}
public static void main(String[] args) {
    System.out.println(new AuditService(new FixedClock()).timestamp());
}`) },
    { title: "Complete Payment Platform Project", name: "CompletePaymentPlatformExample", code: makeExample("CompletePaymentPlatformExample", `interface PaymentProvider { String charge(long cents); }
static final class Upi implements PaymentProvider { public String charge(long cents) { return "UPI:" + cents; } }
static final class Card implements PaymentProvider { public String charge(long cents) { return "CARD:" + cents; } }
static final class Wallet implements PaymentProvider { public String charge(long cents) { return "WALLET:" + cents; } }
static final class CheckoutService {
    private final PaymentProvider provider;
    CheckoutService(PaymentProvider provider) { this.provider = java.util.Objects.requireNonNull(provider); }
    String checkout(long cents) {
        if (cents <= 0) throw new IllegalArgumentException("cents");
        return provider.charge(cents);
    }
}
public static void main(String[] args) {
    java.util.Map<String, PaymentProvider> providers = java.util.Map.of(
        "upi", new Upi(), "card", new Card(), "wallet", new Wallet()
    );
    CheckoutService checkout = new CheckoutService(providers.get("upi"));
    System.out.println(checkout.checkout(2500));
}`) }
  ];

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function readSet(key, target) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) saved.filter(value => typeof value === "string").forEach(value => target.add(value));
    } catch (error) {
      storageAvailable = false;
      console.warn(`Could not restore ${key}:`, error);
    }
  }

  function writeSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify([...value]));
    } catch (error) {
      storageAvailable = false;
      console.warn(`Could not save ${key}:`, error);
    }
  }

  readSet(quizKey, quizDone);
  readSet(decisionKey, decisionDone);
  readSet(predictionKey, predictionDone);

  const quizSlots = new Map([...document.querySelectorAll(".quiz-slot")].map(slot => [slot.dataset.quizGroup, slot]));

  function updateScore(message) {
    const score = quizDone.size;
    document.getElementById("interface-quiz-score").textContent = `${score} / ${quizzes.length}`;
    document.getElementById("interface-quiz-progress").value = score;
    document.getElementById("interface-xp").textContent = `${score * 10 + decisionDone.size * 5 + predictionDone.size * 3} XP`;
    document.getElementById("interface-decision-count").textContent = `${decisionDone.size} / ${decisions.length} design challenges`;
    const status = document.getElementById("interface-quiz-announcement");
    if (message) status.textContent = message;
    else if (!storageAvailable) status.textContent = "Progress is tracked for this visit, but browser storage is unavailable.";
    else if (score === quizzes.length) status.textContent = "All checkpoints complete! Your progress is saved on this device.";
  }

  function renderQuizzes() {
    quizzes.forEach((quiz, index) => {
      const slot = quizSlots.get(quiz.group);
      if (!slot) return;
      const card = document.createElement("article");
      card.className = "quiz-question";
      card.dataset.quizId = quiz.id;
      const heading = document.createElement("h3");
      heading.textContent = `${index + 1}. ${quiz.prompt}`;
      const fieldset = document.createElement("fieldset");
      const legend = document.createElement("legend");
      legend.textContent = quiz.prompt;
      fieldset.append(legend);
      quiz.choices.forEach(choice => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "choice-button";
        button.dataset.choice = choice;
        button.textContent = choice;
        button.disabled = quizDone.has(quiz.id);
        fieldset.append(button);
      });
      const feedback = document.createElement("p");
      feedback.className = "interactive-feedback";
      feedback.setAttribute("aria-live", "polite");
      feedback.textContent = quizDone.has(quiz.id) ? `Correct. ${quiz.explanation}` : "Choose an answer.";
      if (quizDone.has(quiz.id)) {
        card.classList.add("is-correct");
        feedback.classList.add("is-correct");
      }
      card.append(heading, fieldset, feedback);
      slot.append(card);
    });
    updateScore();
  }

  function renderScenarios() {
    const grid = document.getElementById("scenario-grid");
    scenarios.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "scenario-card";
      const detailsId = `interface-scenario-${index + 1}`;
      card.innerHTML = `<h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.problem)}</p><button class="reveal-button scenario-reveal" type="button" aria-expanded="false" aria-controls="${detailsId}">Explore interface benefit</button><div class="scenario-details" id="${detailsId}" hidden><p><strong>Why a contract:</strong> ${escapeHtml(item.benefit)}</p></div>`;
      grid.append(card);
    });
  }

  function renderExamples() {
    const list = document.getElementById("example-list");
    examples.forEach((example, index) => {
      const card = document.createElement("article");
      card.className = "example-card";
      card.innerHTML = `<div class="example-toolbar"><h3>${index + 1}. ${escapeHtml(example.title)}</h3><span class="example-label">Runnable · Java 17</span></div><button class="copy-code" type="button" data-copy-example="${index}">Copy code</button><pre data-runnable="${index + 1}"><code class="language-java">${escapeHtml(example.code)}</code></pre>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  const predictionChoices = [
    ["A", "Implementation or class method runs"],
    ["B", "Interface default or declared constant is used"],
    ["C", "Compile-time or runtime error"]
  ];

  function renderPredictions() {
    const list = document.getElementById("prediction-list");
    predictions.forEach((item, index) => {
      const done = predictionDone.has(String(index));
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><p>Predict the behavior:</p><div class="prediction-options">${predictionChoices.map(([key, label]) => `<button type="button" data-prediction="${index}" data-answer="${key}" ${done ? "disabled" : ""}>${key}. ${escapeHtml(label)}</button>`).join("")}</div><p class="interactive-feedback ${done ? "is-correct" : ""}" data-feedback="${index}" role="status" aria-live="polite">${done ? `Solved. ${escapeHtml(item.explanation)}` : "Choose a prediction."}</p>`;
      if (done) card.classList.add("is-correct");
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  const decisionChoices = ["Interface", "Abstract class", "Concrete class", "Record"];

  function renderDecisions() {
    const list = document.getElementById("decision-list");
    decisions.forEach((item, index) => {
      const done = decisionDone.has(String(index));
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. Design decision</h3><p>${escapeHtml(item.prompt)}</p><div class="decision-options">${decisionChoices.map(choice => `<button type="button" data-decision="${index}" data-answer="${choice}" ${done ? "disabled" : ""}>${escapeHtml(choice)}</button>`).join("")}</div><p class="interactive-feedback" data-decision-feedback="${index}" role="status" aria-live="polite">${done ? `Completed. ${escapeHtml(item.reason)}` : "Choose a design to reveal the reasoning."}</p>`;
      list.append(card);
    });
  }

  function renderDebugging() {
    const list = document.getElementById("debug-list");
    debugging.forEach((item, index) => {
      const detailsId = `interface-debug-${index + 1}`;
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><button class="reveal-button debug-reveal" type="button" aria-expanded="false" aria-controls="${detailsId}">Reveal issue and fix</button><div class="scenario-details" id="${detailsId}" hidden><p><strong>Issue:</strong> ${escapeHtml(item.issue)}</p><p><strong>Fix:</strong> ${escapeHtml(item.fix)}</p></div>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderSlides() {
    const container = document.getElementById("slide-container");
    const dots = document.getElementById("slide-dots");
    slides.forEach((slide, index) => {
      const article = document.createElement("article");
      const nodes = slide.diagram.split(/\s*(?:→|←|·)\s*/).filter(Boolean);
      const diagram = nodes.map((node, nodeIndex) => `${nodeIndex ? '<span class="slide-diagram-arrow" aria-hidden="true">→</span>' : ""}<span class="slide-diagram-node">${escapeHtml(node)}</span>`).join("");
      article.className = `slide${index === 0 ? " active" : ""}`;
      article.id = `interface-slide-${index + 1}`;
      article.setAttribute("role", "group");
      article.setAttribute("aria-roledescription", "slide");
      article.setAttribute("aria-label", `Slide ${index + 1} of ${slides.length}`);
      article.hidden = index !== 0;
      article.innerHTML = `<span class="slide-number">SLIDE ${String(index + 1).padStart(2, "0")} / ${slides.length}</span><h3>${escapeHtml(slide.title)}</h3><p>${escapeHtml(slide.explain)}</p><pre class="slide-code"><code>${escapeHtml(slide.code)}</code></pre><p><strong>Diagram:</strong></p><div class="slide-diagram" role="img" aria-label="${escapeHtml(slide.diagram)}">${diagram}</div><p><strong>Real world:</strong> ${escapeHtml(slide.real)}</p><p class="slide-interview"><strong>Interview tip:</strong> ${escapeHtml(slide.tip)}</p>`;
      container.append(article);
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Go to slide ${index + 1}: ${slide.title}`);
      dot.setAttribute("aria-current", index === 0 ? "true" : "false");
      dot.addEventListener("click", () => showSlide(index));
      dots.append(dot);
    });
    if (window.Prism) window.Prism.highlightAllUnder(container);
  }

  function showSlide(index) {
    slideIndex = (index + slides.length) % slides.length;
    [...document.querySelectorAll("#slide-container .slide")].forEach((slide, i) => {
      slide.hidden = i !== slideIndex;
      slide.classList.toggle("active", i === slideIndex);
    });
    [...document.querySelectorAll("#slide-dots button")].forEach((dot, i) => {
      dot.setAttribute("aria-current", i === slideIndex ? "true" : "false");
    });
    document.getElementById("slide-counter").textContent = `Slide ${slideIndex + 1} of ${slides.length}`;
  }

  function renderInterviews() {
    const list = document.getElementById("interview-list");
    interviews.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "interview-card";
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.q)}</h3><p><strong>Model answer:</strong> ${escapeHtml(item.a)}</p><div class="interview-extra" hidden><p><strong>Follow-up:</strong> ${escapeHtml(item.follow)}</p><p><strong>Interviewer trap:</strong> ${escapeHtml(item.trap)}</p></div>`;
      list.append(card);
    });
  }

  renderQuizzes();
  renderScenarios();
  renderExamples();
  renderPredictions();
  renderDecisions();
  renderDebugging();
  renderSlides();
  renderInterviews();

  document.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const quizButton = target.closest("[data-choice]");
    if (quizButton) {
      const card = quizButton.closest(".quiz-question");
      const quiz = quizzes.find(item => item.id === card?.dataset.quizId);
      if (!quiz || quizDone.has(quiz.id)) return;
      const feedback = card.querySelector(".interactive-feedback");
      if (quizButton.dataset.choice === quiz.answer) {
        quizDone.add(quiz.id);
        writeSet(quizKey, quizDone);
        card.classList.remove("is-incorrect");
        card.classList.add("is-correct");
        feedback.className = "interactive-feedback is-correct";
        feedback.textContent = `Correct! ${quiz.explanation}`;
        card.querySelectorAll("[data-choice]").forEach(button => { button.disabled = true; });
        updateScore(`Correct checkpoint ${quizDone.size} of ${quizzes.length}. ${quiz.explanation}`);
      } else {
        card.classList.remove("is-correct");
        card.classList.add("is-incorrect");
        feedback.className = "interactive-feedback is-incorrect";
        feedback.textContent = `Not quite. Try again. ${quiz.explanation}`;
        updateScore("Not quite—try another answer. Incorrect answers do not reduce your score.");
      }
      return;
    }

    const revealButton = target.closest(".scenario-reveal, .debug-reveal");
    if (revealButton) {
      const panel = document.getElementById(revealButton.getAttribute("aria-controls"));
      const expanded = revealButton.getAttribute("aria-expanded") === "true";
      revealButton.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
      revealButton.textContent = expanded
        ? (revealButton.classList.contains("debug-reveal") ? "Reveal issue and fix" : "Explore interface benefit")
        : (revealButton.classList.contains("debug-reveal") ? "Hide issue and fix" : "Hide details");
      return;
    }

    const predictionButton = target.closest("[data-prediction]");
    if (predictionButton) {
      const index = Number(predictionButton.dataset.prediction);
      const item = predictions[index];
      const feedback = document.querySelector(`[data-feedback="${index}"]`);
      const card = predictionButton.closest(".interactive-card");
      if (!item || predictionDone.has(String(index))) return;
      if (predictionButton.dataset.answer === item.answer) {
        predictionDone.add(String(index));
        writeSet(predictionKey, predictionDone);
        feedback.textContent = `Correct! ${item.explanation}`;
        feedback.classList.add("is-correct");
        card.classList.add("is-correct");
        card.querySelectorAll("[data-prediction]").forEach(button => { button.disabled = true; });
        updateScore(`Prediction ${predictionDone.size} of ${predictions.length} solved. ${item.explanation}`);
      } else {
        feedback.textContent = `Not quite. Review the interface rule, then try again. ${item.explanation}`;
        feedback.classList.add("is-incorrect");
        updateScore("Not quite—review the explanation and retry.");
      }
      return;
    }

    const decisionButton = target.closest("[data-decision]");
    if (decisionButton) {
      const index = Number(decisionButton.dataset.decision);
      const item = decisions[index];
      if (!item) return;
      decisionDone.add(String(index));
      writeSet(decisionKey, decisionDone);
      const correct = decisionButton.dataset.answer === item.answer;
      const feedback = document.querySelector(`[data-decision-feedback="${index}"]`);
      feedback.textContent = `${correct ? "Good choice." : `Recommended choice: ${item.answer}.`} ${item.reason}`;
      feedback.classList.toggle("is-correct", correct);
      feedback.classList.toggle("is-incorrect", !correct);
      decisionButton.closest(".interactive-card").querySelectorAll("[data-decision]").forEach(button => { button.disabled = true; });
      updateScore(`${decisionDone.size} of ${decisions.length} design decisions attempted.`);
      return;
    }

    const copyButton = target.closest("[data-copy-example]");
    if (copyButton) {
      const example = examples[Number(copyButton.dataset.copyExample)];
      if (!example) return;
      if (!navigator.clipboard?.writeText) {
        copyButton.textContent = "Copy unavailable";
        return;
      }
      navigator.clipboard.writeText(example.code).then(() => {
        copyButton.textContent = "Copied";
        copyButton.classList.add("is-copied");
        window.setTimeout(() => {
          copyButton.textContent = "Copy code";
          copyButton.classList.remove("is-copied");
        }, 1400);
      }).catch(error => {
        copyButton.textContent = "Copy unavailable";
        console.error("Could not copy Java example:", error);
      });
      return;
    }

    const compareButton = target.closest("[data-compare]");
    if (compareButton) {
      document.querySelectorAll(".compare-choice").forEach(button => button.setAttribute("aria-pressed", String(button === compareButton)));
      document.getElementById("comparison-result").textContent = compareButton.dataset.compare === "interface"
        ? "Use a Payment interface when multiple providers share a capability without sharing implementation state."
        : "Use an abstract class when related types need shared construction, instance state, or template behavior.";
    }
  });

  document.getElementById("method-run").addEventListener("click", () => {
    const messages = {
      default: "Default instance methods are inherited by implementing classes and can be overridden. An implementing object's class method may take precedence.",
      static: "Call static interface methods through the declaring interface name, for example PaymentRules.valid(10).",
      private: "Private interface helpers can be called by default/static methods declared in that interface; implementers do not inherit them."
    };
    document.getElementById("method-result").textContent = messages[document.getElementById("method-kind").value];
  });

  document.getElementById("lambda-run").addEventListener("click", () => {
    const messages = {
      predicate: "Predicate<Integer> takes an Integer and returns boolean: `value -> value > 0` returns true for 5.",
      function: "Function<String, String> maps one input to an output: String::toUpperCase maps `java` to `JAVA`.",
      consumer: "Consumer<String> accepts a value and returns no result: it can print or record the supplied message.",
      supplier: "Supplier<String> takes no argument and returns a value: `() -> \"ready\"` supplies the text."
    };
    document.getElementById("lambda-result").textContent = messages[document.getElementById("lambda-operation").value];
  });

  document.getElementById("provider-run").addEventListener("click", () => {
    const provider = document.getElementById("provider-choice").value;
    const target = document.getElementById("provider-target");
    target.textContent = `${provider}.pay()`;
    target.classList.remove("is-arriving");
    void target.offsetWidth;
    target.classList.add("is-arriving");
    document.getElementById("provider-result").textContent = `Payment reference invokes pay(); the injected ${provider} implementation supplies the behavior.`;
  });

  document.getElementById("pattern-run").addEventListener("click", () => {
    const messages = {
      strategy: "Strategy: define a small algorithm contract and inject the selected pricing strategy into its context.",
      factory: "Factory: centralize provider construction and return the shared interface to callers.",
      adapter: "Adapter: translate a vendor-specific API into an application-owned interface at the infrastructure boundary.",
      observer: "Observer: publish an event to listener implementations that subscribe through a shared contract."
    };
    document.getElementById("pattern-result").textContent = messages[document.getElementById("pattern-choice").value];
  });

  document.getElementById("project-reveal").addEventListener("click", event => {
    const button = event.currentTarget;
    const panel = document.getElementById("project-solution");
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    panel.hidden = expanded;
    button.textContent = expanded ? "Reveal reference implementation" : "Hide reference implementation";
    if (!expanded && window.Prism) window.Prism.highlightAllUnder(panel);
  });

  document.getElementById("slide-prev").addEventListener("click", () => showSlide(slideIndex - 1));
  document.getElementById("slide-next").addEventListener("click", () => showSlide(slideIndex + 1));
  document.getElementById("interview-mode").addEventListener("change", event => {
    document.querySelectorAll(".interview-extra").forEach(detail => { detail.hidden = !event.currentTarget.checked; });
  });

  const progressBar = document.getElementById("reading-progress");
  function updateReadingProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0}%`;
  }
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();

  if (!storageAvailable) {
    document.getElementById("interface-quiz-announcement").textContent = "Browser storage is unavailable; your progress will remain only for this visit.";
  }
})();
