(() => {
  const quizKey = "java-polymorphism-quizzes-v1";
  const decisionKey = "java-polymorphism-decisions-v1";
  const predictionKey = "java-polymorphism-predictions-v1";
  const quizDone = new Set();
  const decisionDone = new Set();
  const predictionDone = new Set();
  let slideIndex = 0;
  let storageAvailable = true;

  const quizzes = [
    { id: "poly-q1", group: "foundation", prompt: "What does polymorphism mean in object-oriented design?", choices: ["One shared type or operation can have multiple forms", "Every method must be static", "A class has exactly one field", "All objects share the same implementation"], answer: "One shared type or operation can have multiple forms", explanation: "Clients use a common operation while compile-time overloads or runtime implementations vary." },
    { id: "poly-q2", group: "foundation", prompt: "Which method selection is normally based on the runtime object's class?", choices: ["Overloaded method selection", "Overridden instance-method dispatch", "Field access", "Constructor selection"], answer: "Overridden instance-method dispatch", explanation: "Dynamic dispatch selects the overriding instance method for the actual object." },
    { id: "poly-q3", group: "foundation", prompt: "Why is a focused contract useful to a client?", choices: ["It allows implementations to vary behind stable behavior", "It guarantees zero runtime cost", "It removes the need to validate input", "It makes all fields public"], answer: "It allows implementations to vary behind stable behavior", explanation: "A client depends on a capability rather than a specific provider implementation." },
    { id: "poly-q4", group: "foundation", prompt: "Does polymorphism require a class hierarchy?", choices: ["Yes, always", "No; interface implementations and overloads also provide polymorphic forms", "Only in Java 17", "Only when using Spring"], answer: "No; interface implementations and overloads also provide polymorphic forms", explanation: "Interfaces can model shared capabilities without requiring a shared class parent." },
    { id: "poly-q5", group: "types", prompt: "Which is compile-time polymorphism commonly taught in Java?", choices: ["Method overloading", "Dynamic dispatch", "Field hiding", "Garbage collection"], answer: "Method overloading", explanation: "The compiler resolves a call among applicable overloads from compile-time types and arguments." },
    { id: "poly-q6", group: "types", prompt: "Which is runtime polymorphism?", choices: ["Method overriding", "Changing only a return type", "Variable shadowing", "Constructor overloading only"], answer: "Method overriding", explanation: "An overridden instance method is dynamically dispatched according to the object's runtime class." },
    { id: "poly-q7", group: "overloading", prompt: "How can two methods with the same name be overloaded?", choices: ["Give them different parameter lists", "Change only their return types", "Change their method bodies only", "Change their access modifiers only"], answer: "Give them different parameter lists", explanation: "The signature distinction for overloading comes from parameter types, order, or count." },
    { id: "poly-q8", group: "overloading", prompt: "Can methods be overloaded by changing only the return type?", choices: ["Yes", "No", "Only when one is private", "Only in interfaces"], answer: "No", explanation: "The call's argument list cannot distinguish declarations that have identical parameter lists." },
    { id: "poly-q9", group: "overloading", prompt: "Which types mainly determine overload resolution?", choices: ["Compile-time types of arguments", "Runtime type of every argument only", "Return type expected by a caller in all cases", "Import order"], answer: "Compile-time types of arguments", explanation: "Java resolves overloads at compile time using declared expression types and applicability rules." },
    { id: "poly-q10", group: "overriding", prompt: "What does @Override help the compiler check?", choices: ["That a method really overrides an inherited method", "That a method is overloaded", "That a field is private", "That a constructor is inherited"], answer: "That a method really overrides an inherited method", explanation: "It catches signature mistakes that would otherwise create a new method instead of overriding." },
    { id: "poly-q11", group: "overriding", prompt: "In `Animal a = new Dog()`, which type controls whether `a.fetch()` is available at compile time?", choices: ["Animal, the declared reference type", "Dog, the runtime class", "The class of the calling method", "The JVM implementation"], answer: "Animal, the declared reference type", explanation: "Compile-time member access is checked through the declared reference type." },
    { id: "poly-q12", group: "overriding", prompt: "Which type selects the body for an overridden instance method?", choices: ["The runtime object's class", "The reference variable's name", "The source file name", "The method's return type"], answer: "The runtime object's class", explanation: "Dynamic dispatch uses the actual object's class." },
    { id: "poly-q13", group: "casting", prompt: "What is upcasting?", choices: ["Treating a subtype object as a supertype reference", "Converting any object to any class", "Creating a superclass object", "Calling an overloaded method"], answer: "Treating a subtype object as a supertype reference", explanation: "A subtype can be used where its supertype is expected without an explicit cast." },
    { id: "poly-q14", group: "casting", prompt: "What can happen when an incompatible explicit downcast is executed?", choices: ["ClassCastException", "Automatic object conversion", "Method overloading", "No effect"], answer: "ClassCastException", explanation: "The cast compiles only if types are cast-convertible, but fails at runtime if the object is not compatible." },
    { id: "poly-q15", group: "casting", prompt: "What does pattern matching `if (x instanceof Dog d)` provide when true?", choices: ["A checked Dog variable scoped to the true branch", "An unconditional object conversion", "A compile-time-only type name", "A new Dog object"], answer: "A checked Dog variable scoped to the true branch", explanation: "The test verifies the runtime type before binding the pattern variable." },
    { id: "poly-q16", group: "interfaces", prompt: "What enables a checkout service to work with UPI and card providers through one variable?", choices: ["A shared Payment contract", "A public provider field on every order", "A cast chain in every method", "Static methods only"], answer: "A shared Payment contract", explanation: "The service calls the interface operation; implementations provide provider-specific behavior." },
    { id: "poly-q17", group: "interfaces", prompt: "Can a Java class implement more than one interface?", choices: ["Yes", "No", "Only if it is abstract", "Only before Java 8"], answer: "Yes", explanation: "A class may implement multiple interfaces and therefore offer multiple capabilities." },
    { id: "poly-q18", group: "design", prompt: "What does dependency injection contribute to polymorphic design?", choices: ["Supplies a chosen implementation behind a dependency contract", "Automatically makes every method virtual", "Removes the need for a useful interface", "Guarantees business correctness"], answer: "Supplies a chosen implementation behind a dependency contract", explanation: "DI assembles objects; polymorphism lets callers use supplied implementations through shared types." },
    { id: "poly-q19", group: "design", prompt: "What is the Strategy pattern commonly used for?", choices: ["Interchangeable algorithms behind a common contract", "Storing all objects in one class", "Replacing every conditional with inheritance", "Making constructors virtual"], answer: "Interchangeable algorithms behind a common contract", explanation: "A context delegates to a selected strategy implementation." },
    { id: "poly-q20", group: "design", prompt: "Should every concrete class automatically have a same-named interface?", choices: ["Yes", "No; add contracts where they represent a useful boundary or variation", "Only in Spring", "Only for public classes"], answer: "No; add contracts where they represent a useful boundary or variation", explanation: "Speculative interfaces can add ceremony without improving changeability or ownership." },
    { id: "poly-q21", group: "comparison", prompt: "Is field access dynamically dispatched like an overridden instance method?", choices: ["Yes", "No; fields are hidden and selected by the reference type", "Only for protected fields", "Only for records"], answer: "No; fields are hidden and selected by the reference type", explanation: "Runtime dispatch applies to overridden instance methods, not fields." },
    { id: "poly-q22", group: "comparison", prompt: "Are static methods overridden dynamically?", choices: ["Yes", "No; static methods may be hidden", "Only in abstract classes", "Only in interfaces"], answer: "No; static methods may be hidden", explanation: "Static method selection is associated with the qualifying type, not the runtime object." },
    { id: "poly-q23", group: "jvm", prompt: "Does the Java specification require JVMs to use a literal vtable data structure?", choices: ["Yes", "No; that is an implementation model, not a required structure", "Only for classes", "Only for interfaces"], answer: "No; that is an implementation model, not a required structure", explanation: "JVM implementations may use different techniques to realize required dispatch semantics." },
    { id: "poly-q24", group: "modern", prompt: "What can a sealed hierarchy communicate to a compiler and reader?", choices: ["A controlled set of permitted subtypes", "That all methods are static", "That downcasting is always safe", "That objects use no heap"], answer: "A controlled set of permitted subtypes", explanation: "Sealed types constrain extension and can enable exhaustive reasoning in supported language constructs." },
    { id: "poly-q25", group: "best-practices", prompt: "When is composition often preferable to inheritance?", choices: ["When the relationship is HAS-A or behaviors vary independently", "Whenever a class has a method", "Only when using Spring", "Never"], answer: "When the relationship is HAS-A or behaviors vary independently", explanation: "Composition avoids forcing unrelated behavior into a brittle type hierarchy." }
  ];

  const scenarios = [
    { title: "Payment gateway", problem: "Checkout accepts UPI, card, PayPal, and wallet.", benefit: "A payment contract lets checkout call charge once while adapters handle provider protocols, errors, and credentials." },
    { title: "Notification system", problem: "A product sends email, SMS, push, and WhatsApp messages.", benefit: "A sender capability lets the application route to channel implementations without channel-specific logic throughout the use case." },
    { title: "Authentication service", problem: "Users sign in with Google, Microsoft, GitHub, or LDAP.", benefit: "Provider adapters implement a stable identity-provider contract; trust and callback validation stay explicit." },
    { title: "Shipping system", problem: "Orders request quotes or dispatch through different carriers.", benefit: "Carrier implementations share quote/ship behavior while translating provider-specific APIs." },
    { title: "Hospital alerts", problem: "A critical event must notify staff through configured channels.", benefit: "Alert delivery strategies vary independently; a policy selects channels while recipients stay decoupled from providers." },
    { title: "Banking transactions", problem: "Several account types calculate fees and transaction policies differently.", benefit: "A valid account behavior contract supports runtime variation without scattering type checks through transaction workflows." }
  ];

  const predictions = [
    { title: "Overridden instance method", code: "class Animal { String sound() { return \"animal\"; } }\nclass Dog extends Animal { @Override String sound() { return \"dog\"; } }\nAnimal a = new Dog(); System.out.println(a.sound());", answer: "A", explanation: "It prints dog; runtime object type selects the Dog override." },
    { title: "Overload uses declared argument type", code: "class Animal {} class Dog extends Animal {}\nstatic String kind(Animal a) { return \"animal\"; }\nstatic String kind(Dog d) { return \"dog\"; }\nAnimal a = new Dog(); System.out.println(kind(a));", answer: "B", explanation: "It prints animal; overload selection uses the expression's compile-time type Animal." },
    { title: "Primitive overload resolution", code: "static String pick(long n) { return \"long\"; }\nstatic String pick(double n) { return \"double\"; }\nSystem.out.println(pick(4));", answer: "A", explanation: "It prints long; widening int to long is more specific than widening int to double." },
    { title: "Field hiding", code: "class A { String name = \"parent\"; }\nclass B extends A { String name = \"child\"; }\nA value = new B(); System.out.println(value.name);", answer: "B", explanation: "It prints parent; field access uses the declared reference type and is not dynamically dispatched." },
    { title: "Static method hiding", code: "class A { static String kind() { return \"parent\"; } }\nclass B extends A { static String kind() { return \"child\"; } }\nA value = new B(); System.out.println(value.kind());", answer: "B", explanation: "It prints parent; static method selection uses the qualifying reference type." },
    { title: "Subtype implementation", code: "interface Shape { String draw(); }\nclass Circle implements Shape { public String draw() { return \"circle\"; } }\nShape shape = new Circle(); System.out.println(shape.draw());", answer: "A", explanation: "It prints circle; the Circle implementation supplies the interface operation." },
    { title: "Safe downcast", code: "class Animal {} class Dog extends Animal { String fetch() { return \"ball\"; } }\nAnimal a = new Dog(); Dog d = (Dog) a; System.out.println(d.fetch());", answer: "A", explanation: "It prints ball because the runtime object is a Dog." },
    { title: "Unsafe downcast", code: "class Animal {} class Dog extends Animal {} class Cat extends Animal {}\nAnimal a = new Cat(); Dog d = (Dog) a;", answer: "C", explanation: "The cast compiles, but throws ClassCastException at runtime because a refers to a Cat." },
    { title: "Subclass-only method through parent type", code: "class Animal { void sound() {} } class Dog extends Animal { void fetch() {} }\nAnimal a = new Dog(); a.fetch();", answer: "C", explanation: "Compile-time error: fetch is not declared on the Animal reference type." },
    { title: "Pattern-matched cast", code: "class Animal {} class Dog extends Animal { String fetch() { return \"ok\"; } }\nAnimal a = new Dog();\nif (a instanceof Dog d) System.out.println(d.fetch());", answer: "A", explanation: "It prints ok. The instanceof test binds d as a Dog only when the runtime check succeeds." },
    { title: "Overload by parameter count", code: "static String show(int n) { return \"one\"; }\nstatic String show(int a, int b) { return \"two\"; }\nSystem.out.println(show(1, 2));", answer: "A", explanation: "It prints two; two arguments select the two-parameter overload." },
    { title: "Ambiguous null overload", code: "static void send(String s) {}\nstatic void send(Integer i) {}\nsend(null);", answer: "C", explanation: "Compile-time error: String and Integer are unrelated reference types, so neither overload is more specific." },
    { title: "Runtime method in an array", code: "class A { String name() { return \"A\"; } }\nclass B extends A { @Override String name() { return \"B\"; } }\nA[] values = { new A(), new B() };\nSystem.out.println(values[0].name() + values[1].name());", answer: "A", explanation: "It prints AB; each overridden method dispatches according to that element's runtime object." },
    { title: "No implementation for abstract method", code: "abstract class Shape { abstract int sides(); }\nclass Triangle extends Shape { int sides() { return 3; } }\nSystem.out.println(new Triangle().sides());", answer: "A", explanation: "It prints 3; Triangle implements the abstract method." },
    { title: "Default interface method", code: "interface Label { default String text() { return \"item\"; } }\nclass Product implements Label {}\nSystem.out.println(new Product().text());", answer: "B", explanation: "It prints item; Product inherits the default implementation." },
    { title: "Interface static method", code: "interface Tools { static int twice(int n) { return n * 2; } }\nSystem.out.println(Tools.twice(3));", answer: "A", explanation: "It prints 6; the static interface method is called through its declaring interface." },
    { title: "Covariant return override", code: "class Animal {}\nclass Dog extends Animal {}\nclass Shelter { Animal adopt() { return new Animal(); } }\nclass DogShelter extends Shelter { @Override Dog adopt() { return new Dog(); } }\nSystem.out.println(new DogShelter().adopt().getClass().getSimpleName());", answer: "A", explanation: "It prints Dog; Java permits an overriding method to return a subtype." },
    { title: "Override checked at compile time", code: "class Animal { void sound() {} }\nclass Dog extends Animal { @Override void sounds() {} }", answer: "C", explanation: "Compile-time error: @Override detects that sounds() does not override sound()." },
    { title: "List interface implementation", code: "java.util.List<String> values = new java.util.ArrayList<>();\nvalues.add(\"java\"); System.out.println(values.get(0));", answer: "A", explanation: "It prints java; the variable uses the List contract with an ArrayList object." },
    { title: "Private method is not overridden", code: "class A { private String label() { return \"A\"; } String display() { return label(); } }\nclass B extends A { String label() { return \"B\"; } }\nSystem.out.println(new B().display());", answer: "B", explanation: "It prints A; A.label is private and is not overridden by B.label." }
  ];

  const decisions = [
    { prompt: "Several payment vendors expose one charge capability and checkout must switch between them. Which design?", answer: "Interface", reason: "A focused Payment interface represents the client-facing capability; implementations can vary." },
    { prompt: "A savings account is a kind of account and must honor all Account guarantees. Which relationship fits?", answer: "Inheritance", reason: "Inheritance is appropriate when the subtype is behaviorally substitutable for the parent." },
    { prompt: "A car needs a replaceable navigation device, which is not a kind of car. Which design?", answer: "Composition", reason: "The car has a navigation collaborator; composition models HAS-A and allows independent replacement." },
    { prompt: "Two unrelated classes can be exported to PDF using the same operation. Which contract?", answer: "Interface", reason: "An Exportable capability can be implemented without forcing a shared class hierarchy." },
    { prompt: "A family of related report types shares substantial validated state and template behavior. Which might fit?", answer: "Inheritance", reason: "A common abstract superclass can make sense when the types form a genuine, stable family." },
    { prompt: "Tax rules vary by region and can change independently of order behavior. Which approach?", answer: "Composition", reason: "Inject a TaxStrategy so policy varies independently without multiplying order subclasses." },
    { prompt: "A client needs one `send` operation for email and SMS adapters. Which design?", answer: "Interface", reason: "A sender contract lets the caller use different channel implementations polymorphically." },
    { prompt: "A subclass overrides a parent method but violates callers' documented expectations. Keep the subtype?", answer: "Composition", reason: "If substitutability fails, redesign the hierarchy; use composition or a narrower capability." },
    { prompt: "A `Dog` extends `Animal`, and callers should use `Animal.sound()` while Dog supplies its behavior. Which feature?", answer: "Inheritance", reason: "Overriding in a subtype enables runtime polymorphism through the parent contract." },
    { prompt: "A checkout constructor receives a Payment implementation from its application configuration. Which assembly technique?", answer: "Composition", reason: "The service is composed with a collaborator; dependency injection supplies that dependency." },
    { prompt: "Unrelated credit, debit, and wallet providers implement a shared charging contract. Which type?", answer: "Interface", reason: "Interfaces express common capability without requiring one shared implementation base." },
    { prompt: "A superclass exists only to reuse two helper methods, but the child is not conceptually a subtype. Which direction?", answer: "Composition", reason: "Extract a collaborator or utility boundary instead of creating a false IS-A relationship." },
    { prompt: "A controlled result hierarchy has exactly Success and Failure variants in Java 17. Which type design can constrain extension?", answer: "Inheritance", reason: "A sealed interface or class can explicitly permit a closed set of implementations." },
    { prompt: "A framework should process any implementation that provides `authenticate`. Which boundary?", answer: "Interface", reason: "A focused interface gives the caller a stable authentication capability." },
    { prompt: "A logistics service varies carrier integrations independently and each needs its own API adapter. Which pattern?", answer: "Composition", reason: "Compose a carrier strategy/adapter behind an interface rather than extending a service per carrier." },
    { prompt: "A subtype only reuses state but needs to disable most parent operations. Which choice?", answer: "Composition", reason: "The inheritance contract likely is not substitutable; composition avoids inheriting unsuitable behavior." },
    { prompt: "A single request object needs one of many delivery algorithms selected at runtime. Which pattern?", answer: "Composition", reason: "Inject or select a Strategy collaborator and delegate to it." },
    { prompt: "A codebase has a long `if(type == ...)` chain for known payment implementations. Which first improvement?", answer: "Interface", reason: "Move provider-specific behavior behind a Payment contract and dispatch through the implementation." },
    { prompt: "A generic method accepts an Animal and invokes sound; Dog and Cat provide their own sound implementation. Which mechanism?", answer: "Inheritance", reason: "Overriding through a valid subtype hierarchy enables runtime dispatch." },
    { prompt: "A deployment chooses between a real email provider and an in-memory test sender without editing business logic. Which design?", answer: "Interface", reason: "Both implementations can satisfy the same sender port, selected by configuration." }
  ];

  const debugging = [
    { title: "Unsafe downcast", code: "Animal a = new Animal();\nDog dog = (Dog) a;", issue: "The object is an Animal, not a Dog; the cast throws ClassCastException.", fix: "Use `instanceof Dog dog` before narrowing, or redesign the API to avoid a cast." },
    { title: "Child-only method through parent type", code: "Animal a = new Dog();\na.fetch();", issue: "The declared reference type Animal does not declare fetch().", fix: "Call shared operations through Animal, use a focused capability interface, or check the runtime type when type-specific behavior is needed." },
    { title: "Overload changed only return type", code: "int value() { return 1; }\ndouble value() { return 1.0; }", issue: "The parameter lists are identical; return type alone cannot distinguish overloads.", fix: "Use distinct parameter lists or a distinct method name." },
    { title: "Override signature typo", code: "class Dog extends Animal { void sounds() {} }", issue: "sounds() does not override Animal.sound(), so calls through Animal still use the parent method.", fix: "Match the inherited method signature and add @Override." },
    { title: "Static method mistaken for override", code: "class Child extends Parent { static void show() {} }", issue: "Static methods are hidden rather than dynamically overridden.", fix: "Use an instance method if runtime polymorphism is required." },
    { title: "Field mistaken for dynamic dispatch", code: "Parent p = new Child();\nSystem.out.println(p.name);", issue: "Field access is based on the declared reference type.", fix: "Use an overridden accessor method when behavior should vary by runtime type." },
    { title: "Implementation weakens visibility", code: "interface Sender { void send(); }\nclass EmailSender implements Sender { void send() {} }", issue: "Interface methods are public; an implementation cannot use weaker visibility.", fix: "Declare `public void send()`." },
    { title: "Over-broad parent contract", code: "class Penguin extends Bird { void fly() { throw new UnsupportedOperationException(); } }", issue: "Penguin cannot fulfill the inherited fly behavior expected by Bird clients.", fix: "Model flying as a separate capability interface and keep Bird's contract valid." },
    { title: "Client casts to each provider", code: "if (p instanceof Upi) ... else if (p instanceof Card) ...", issue: "Provider-specific branching leaks into the client and makes new providers require client edits.", fix: "Put the operation on a shared Payment interface and dispatch polymorphically." },
    { title: "Null overload ambiguity", code: "void send(String s) {}\nvoid send(Integer i) {}\nsend(null);", issue: "String and Integer are unrelated; neither overload is more specific.", fix: "Use an explicitly typed argument/cast or redesign overloads to avoid ambiguity." },
    { title: "Wrong declared overload type", code: "Animal animal = new Dog();\nprocess(Dog dog) { }\nprocess(animal);", issue: "Overload selection uses the compile-time Animal type, so a Dog-only overload is not applicable.", fix: "Prefer one shared contract operation; avoid expecting runtime type to choose overloads." },
    { title: "Forgot @Override", code: "class Dog extends Animal { void sound(int volume) {} }", issue: "This creates an overload instead of overriding `sound()`.", fix: "Add @Override and match the inherited signature so the compiler catches the mismatch." },
    { title: "Downcast without a check", code: "Dog d = (Dog) animal;", issue: "The actual object may be a Cat or plain Animal and fail at runtime.", fix: "Check with `instanceof` and pattern binding, or keep the operation on the shared type." },
    { title: "Interface static method through object", code: "Tools tools = null;\ntools.twice(3);", issue: "Static interface methods are called through the interface name, not inherited as instance methods.", fix: "Call `Tools.twice(3)`." },
    { title: "Conflicting defaults", code: "interface A { default void go() {} }\ninterface B { default void go() {} }\nclass C implements A, B {}", issue: "C inherits unrelated default methods with the same signature.", fix: "Override go() in C and select or combine `A.super.go()` / `B.super.go()`." },
    { title: "Incompatible return type", code: "class Parent { Number size() { return 1; } }\nclass Child extends Parent { String size() { return \"1\"; } }", issue: "String is not a covariant subtype of Number.", fix: "Return Number or a Number subtype, or use a distinct operation name." },
    { title: "Reduced override access", code: "class Parent { public void run() {} }\nclass Child extends Parent { protected void run() {} }", issue: "The override reduces accessibility and violates the inherited contract.", fix: "Keep it public or use an access level at least as wide as the parent method." },
    { title: "Inheritance for a HAS-A relationship", code: "class Checkout extends PaymentGateway {}", issue: "A checkout is not a kind of payment gateway; the relationship couples the wrong types.", fix: "Give Checkout a PaymentGateway collaborator and delegate through composition." },
    { title: "Assuming vtable is mandated", code: "// Java requires every object to have a vtable", issue: "A vtable is an explanatory implementation model, not a required Java object-layout guarantee.", fix: "Describe required dispatch behavior and distinguish it from JVM implementation choices." },
    { title: "Factory leaks concrete type", code: "MySqlRepository createRepository() { return new MySqlRepository(); }", issue: "Clients remain coupled to the concrete persistence implementation.", fix: "Return an application-owned repository contract when substitution is a real architectural need." }
  ];

  const slides = [
    { title: "Why Polymorphism Exists", explain: "Provider-specific branches make clients grow as implementations multiply.", code: "checkout.pay(order, payment);", diagram: "client → shared capability → several providers", real: "A shop can add a wallet without rewriting every checkout caller.", tip: "Talk about changeability, not just method syntax." },
    { title: "One Interface, Many Forms", explain: "A shared contract offers one operation with implementation-specific behavior.", code: "Payment p = new UpiPayment();", diagram: "Payment ← UPI · Card · Wallet", real: "A universal payment capability.", tip: "State the declared type and runtime type separately." },
    { title: "Compile-Time Polymorphism", explain: "Overload resolution chooses among same-named methods from argument forms.", code: "add(int, int) · add(double, double)", diagram: "argument types → applicable overload", real: "A calculator accepts integers or decimal values.", tip: "Return type alone never overloads a method." },
    { title: "Method Overloading", explain: "Overloads differ in parameter count, types, or order.", code: "format(int n) · format(String s)", diagram: "compiler resolves declaration", real: "API convenience for related input forms.", tip: "Use overloads that remain clear and unambiguous." },
    { title: "Runtime Polymorphism", explain: "An overridden instance method uses the implementation belonging to the actual object.", code: "Animal a = new Dog(); a.sound();", diagram: "Animal reference → Dog object → Dog.sound", real: "Process mixed notifications through one sender API.", tip: "Declared type governs available members." },
    { title: "Method Overriding", explain: "A subtype specializes an inherited instance method while preserving its contract.", code: "@Override void sound() { ... }", diagram: "parent contract → child implementation", real: "Card and wallet providers charge differently.", tip: "Add @Override; static methods are hidden." },
    { title: "Dynamic Method Dispatch", explain: "The runtime object's class determines which overridden implementation executes.", code: "a.sound(); // Dog.sound()", diagram: "reference → runtime class lookup → body", real: "One service operation handles different strategy objects.", tip: "Vtables are one common implementation model, not a guarantee." },
    { title: "Upcasting & Downcasting", explain: "Upcasting widens a subtype to a supertype. Narrow only after a runtime type check.", code: "if (a instanceof Dog d) d.fetch();", diagram: "Dog → Animal; check before narrowing", real: "Use a capability check when an operation is subtype-specific.", tip: "An explicit cast can fail with ClassCastException." },
    { title: "Spring Boot Usage", explain: "Spring may supply a chosen implementation for a service's interface dependency.", code: "CheckoutService(Payment payment)", diagram: "configuration → bean → service contract", real: "Swap a real gateway for a test double.", tip: "DI assembles objects; it does not invent a useful abstraction." },
    { title: "Best Practices", explain: "Use focused contracts, valid subtypes, composition, and minimal casting.", code: "interface Payment { Receipt charge(...); }", diagram: "real variation? → contract; else compose", real: "Add a provider adapter behind one port.", tip: "Avoid speculative interfaces and type-check chains." }
  ];

  const interviews = [
    { q: "What is polymorphism?", a: "Polymorphism allows one operation or shared type to represent multiple forms. Java commonly demonstrates compile-time overload resolution and runtime dispatch of overridden instance methods.", follow: "Which type controls member access in `Animal a = new Dog()`?", trap: "Do not say the runtime type chooses an overloaded method call." },
    { q: "What are the types of polymorphism in Java?", a: "Introductory Java distinguishes compile-time polymorphism through overloading and runtime polymorphism through overriding and dynamic dispatch.", follow: "When does each selection happen?", trap: "Static methods and fields are not dynamically overridden." },
    { q: "Overloading vs overriding?", a: "Overloading uses the same method name with different parameter lists and is resolved at compile time. Overriding supplies a compatible inherited instance method implementation selected at runtime.", follow: "Can return type alone overload a method?", trap: "Overloading is not runtime dispatch." },
    { q: "What is dynamic method dispatch?", a: "When an overridden instance method is invoked through a reference, Java selects the implementation for the runtime object's class, subject to the method contract and access checks.", follow: "Do fields use the same rule?", trap: "Do not claim that every method call is dynamically dispatched." },
    { q: "What is upcasting?", a: "Assigning a subtype object to a supertype reference. It is an implicit widening conversion and exposes the members available through the supertype.", follow: "Does the object's runtime class change?", trap: "The object remains its original subtype." },
    { q: "What is downcasting and how do you do it safely?", a: "An explicit narrowing reference conversion to a subtype. Check the runtime type with `instanceof` and pattern matching before relying on subtype-specific behavior.", follow: "What exception can an invalid cast throw?", trap: "A cast does not transform an object." },
    { q: "What does @Override do?", a: "It asks the compiler to verify that the declaration overrides an inherited method, catching signature mistakes.", follow: "Can a static method be overridden?", trap: "Static methods can be hidden, not dynamically overridden." },
    { q: "Explain polymorphism in Spring Boot.", a: "A service can depend on a focused interface while Spring configuration supplies a matching bean. Runtime calls use the injected implementation; tests may supply a fake.", follow: "Should every service have an interface?", trap: "DI does not automatically justify an interface-per-class pattern." },
    { q: "How does Strategy use polymorphism?", a: "Each algorithm implements a common strategy contract. A context delegates to a selected strategy, allowing behavior to vary without embedding every algorithm in conditionals.", follow: "Where should strategy selection live?", trap: "A strategy should be cohesive and have meaningful variation." },
    { q: "Does the JVM require a vtable for dynamic dispatch?", a: "No. A vtable is a common conceptual and implementation technique, but Java specifies behavior rather than requiring a particular object layout or dispatch table.", follow: "Can JIT optimize virtual calls?", trap: "Do not treat an implementation model as a language guarantee." },
    { q: "When is composition preferable to inheritance?", a: "When a type has collaborators, behaviors vary independently, or the subtype cannot honor the parent's contract.", follow: "How can composition still support polymorphism?", trap: "Inheritance is not automatically better reuse." },
    { q: "How do sealed types relate to polymorphism?", a: "Sealed classes/interfaces keep polymorphism but constrain which direct subclasses or implementors are permitted, enabling a controlled hierarchy.", follow: "Are type-pattern switch expressions standard in Java 17?", trap: "In Java 17, type-pattern switch was preview; mention the required preview status." }
  ];

  function makeExample(name, body) {
    return `public class ${name} {\n${body.trim().split("\n").map(line => `    ${line}`).join("\n")}\n}`;
  }

  const examples = [
    { title: "Basic Polymorphism", name: "BasicPolymorphismExample", code: makeExample("BasicPolymorphismExample", `static class Animal { String sound() { return "animal"; } }
static final class Dog extends Animal { @Override String sound() { return "dog"; } }
public static void main(String[] args) {
    Animal animal = new Dog();
    System.out.println(animal.sound());
}`) },
    { title: "Method Overloading", name: "MethodOverloadingExample", code: makeExample("MethodOverloadingExample", `static String show(int value) { return "int"; }
static String show(String value) { return "String"; }
public static void main(String[] args) {
    System.out.println(show(7) + " / " + show("seven"));
}`) },
    { title: "Calculator Example", name: "CalculatorExample", code: makeExample("CalculatorExample", `static final class Calculator {
    int add(int a, int b) { return a + b; }
    double add(double a, double b) { return a + b; }
    int add(int a, int b, int c) { return a + b + c; }
}
public static void main(String[] args) {
    Calculator calc = new Calculator();
    System.out.println(calc.add(2, 3) + ", " + calc.add(1.5, 2.5) + ", " + calc.add(1, 2, 3));
}`) },
    { title: "Employee Example", name: "EmployeePolymorphismExample", code: makeExample("EmployeePolymorphismExample", `static class Employee { long pay() { return 0; } }
static final class SalariedEmployee extends Employee { @Override long pay() { return 5000; } }
static final class Contractor extends Employee { @Override long pay() { return 2400; } }
public static void main(String[] args) {
    Employee[] team = {new SalariedEmployee(), new Contractor()};
    for (Employee employee : team) System.out.println(employee.pay());
}`) },
    { title: "Banking Example", name: "BankingPolymorphismExample", code: makeExample("BankingPolymorphismExample", `static class Account { long fee() { return 0; } }
static final class Savings extends Account { @Override long fee() { return 100; } }
static final class Business extends Account { @Override long fee() { return 500; } }
public static void main(String[] args) {
    Account account = new Business();
    System.out.println("fee cents: " + account.fee());
}`) },
    { title: "Method Overriding", name: "MethodOverridingExample", code: makeExample("MethodOverridingExample", `static class Message { String deliver() { return "generic"; } }
static final class Email extends Message { @Override String deliver() { return "email"; } }
public static void main(String[] args) {
    Message message = new Email();
    System.out.println(message.deliver());
}`) },
    { title: "Animal Example", name: "AnimalPolymorphismExample", code: makeExample("AnimalPolymorphismExample", `static class Animal { String sound() { return "sound"; } }
static final class Cat extends Animal { @Override String sound() { return "meow"; } }
static final class Cow extends Animal { @Override String sound() { return "moo"; } }
public static void main(String[] args) {
    Animal[] animals = {new Cat(), new Cow()};
    for (Animal animal : animals) System.out.println(animal.sound());
}`) },
    { title: "Vehicle Example", name: "VehiclePolymorphismExample", code: makeExample("VehiclePolymorphismExample", `static class Vehicle { int wheels() { return 0; } }
static final class Bike extends Vehicle { @Override int wheels() { return 2; } }
static final class Car extends Vehicle { @Override int wheels() { return 4; } }
public static void main(String[] args) {
    Vehicle vehicle = new Car();
    System.out.println(vehicle.wheels());
}`) },
    { title: "Runtime Polymorphism", name: "RuntimePolymorphismExample", code: makeExample("RuntimePolymorphismExample", `static class Shape { double area() { return 0; } }
static final class Square extends Shape {
    private final double side;
    Square(double side) { this.side = side; }
    @Override double area() { return side * side; }
}
public static void main(String[] args) {
    Shape shape = new Square(4);
    System.out.println(shape.area());
}`) },
    { title: "Upcasting", name: "UpcastingExample", code: makeExample("UpcastingExample", `static class Animal { String kind() { return "animal"; } }
static final class Dog extends Animal { @Override String kind() { return "dog"; } }
public static void main(String[] args) {
    Animal animal = new Dog();
    System.out.println(animal.kind());
}`) },
    { title: "Downcasting", name: "DowncastingExample", code: makeExample("DowncastingExample", `static class Animal {}
static final class Dog extends Animal { String fetch() { return "fetching"; } }
public static void main(String[] args) {
    Animal animal = new Dog();
    if (animal instanceof Dog dog) System.out.println(dog.fetch());
}`) },
    { title: "instanceof Example", name: "InstanceofExample", code: makeExample("InstanceofExample", `static class Animal {}
static final class Cat extends Animal { void purr() { System.out.println("purr"); } }
public static void main(String[] args) {
    Animal animal = new Cat();
    if (animal instanceof Cat cat) cat.purr();
}`) },
    { title: "Interface Polymorphism", name: "InterfacePolymorphismExample", code: makeExample("InterfacePolymorphismExample", `interface Greeter { String greet(); }
static final class FriendlyGreeter implements Greeter { public String greet() { return "hello"; } }
public static void main(String[] args) {
    Greeter greeter = new FriendlyGreeter();
    System.out.println(greeter.greet());
}`) },
    { title: "Payment Interface", name: "PaymentInterfaceExample", code: makeExample("PaymentInterfaceExample", `interface Payment { String pay(long cents); }
static final class Upi implements Payment { public String pay(long cents) { return "UPI " + cents; } }
public static void main(String[] args) {
    Payment payment = new Upi();
    System.out.println(payment.pay(1250));
}`) },
    { title: "Notification Interface", name: "NotificationInterfaceExample", code: makeExample("NotificationInterfaceExample", `interface Notifier { String send(String message); }
static final class Sms implements Notifier { public String send(String message) { return "SMS: " + message; } }
static final class Email implements Notifier { public String send(String message) { return "Email: " + message; } }
public static void main(String[] args) {
    Notifier notifier = new Sms();
    System.out.println(notifier.send("ready"));
}`) },
    { title: "Authentication Interface", name: "AuthenticationInterfaceExample", code: makeExample("AuthenticationInterfaceExample", `interface Authenticator { boolean authenticate(String user); }
static final class DirectoryAuth implements Authenticator {
    public boolean authenticate(String user) { return user.equals("demo"); }
}
public static void main(String[] args) {
    Authenticator auth = new DirectoryAuth();
    System.out.println(auth.authenticate("demo"));
}`) },
    { title: "Abstract Class Example", name: "AbstractClassPolymorphismExample", code: makeExample("AbstractClassPolymorphismExample", `static abstract class Report { abstract String render(); }
static final class TextReport extends Report { @Override String render() { return "plain text"; } }
public static void main(String[] args) {
    Report report = new TextReport();
    System.out.println(report.render());
}`) },
    { title: "Strategy Pattern", name: "StrategyPatternExample", code: makeExample("StrategyPatternExample", `interface Discount { int apply(int cents); }
static final class NoDiscount implements Discount { public int apply(int cents) { return cents; } }
static final class TenPercent implements Discount { public int apply(int cents) { return cents * 90 / 100; } }
public static void main(String[] args) {
    Discount policy = new TenPercent();
    System.out.println(policy.apply(1000));
}`) },
    { title: "Factory Pattern", name: "FactoryPatternExample", code: makeExample("FactoryPatternExample", `interface Sender { String send(); }
static final class EmailSender implements Sender { public String send() { return "email"; } }
static final class SenderFactory {
    static Sender create(String kind) {
        if (kind.equals("email")) return new EmailSender();
        throw new IllegalArgumentException("unknown sender");
    }
}
public static void main(String[] args) {
    System.out.println(SenderFactory.create("email").send());
}`) },
    { title: "Service Layer Example", name: "ServiceLayerPolymorphismExample", code: makeExample("ServiceLayerPolymorphismExample", `interface PricePolicy { int price(int baseCents); }
static final class StandardPrice implements PricePolicy { public int price(int baseCents) { return baseCents; } }
static final class CheckoutService {
    private final PricePolicy policy;
    CheckoutService(PricePolicy policy) { this.policy = policy; }
    int total(int baseCents) { return policy.price(baseCents); }
}
public static void main(String[] args) {
    System.out.println(new CheckoutService(new StandardPrice()).total(500));
}`) },
    { title: "Repository Example", name: "RepositoryPolymorphismExample", code: makeExample("RepositoryPolymorphismExample", `interface MessageRepository { String find(String id); }
static final class InMemoryRepository implements MessageRepository {
    public String find(String id) { return "message-" + id; }
}
public static void main(String[] args) {
    MessageRepository repository = new InMemoryRepository();
    System.out.println(repository.find("7"));
}`) },
    { title: "Spring Boot Service Example", name: "SpringBootServicePolymorphismExample", code: makeExample("SpringBootServicePolymorphismExample", `interface GreetingService { String greeting(); }
static final class DefaultGreetingService implements GreetingService {
    public String greeting() { return "Welcome"; }
}
static final class GreetingController {
    private final GreetingService service;
    GreetingController(GreetingService service) { this.service = service; }
    String get() { return service.greeting(); }
}
public static void main(String[] args) {
    GreetingController controller = new GreetingController(new DefaultGreetingService());
    System.out.println(controller.get());
}`) },
    { title: "Multiple Implementations Example", name: "MultipleImplementationsExample", code: makeExample("MultipleImplementationsExample", `interface Formatter { String format(String value); }
static final class Upper implements Formatter { public String format(String value) { return value.toUpperCase(); } }
static final class Bracket implements Formatter { public String format(String value) { return "[" + value + "]"; } }
public static void main(String[] args) {
    Formatter[] formatters = {new Upper(), new Bracket()};
    for (Formatter formatter : formatters) System.out.println(formatter.format("java"));
}`) },
    { title: "Dynamic Dispatch Example", name: "DynamicDispatchExample", code: makeExample("DynamicDispatchExample", `static class Parent { String label() { return "parent"; } }
static final class Child extends Parent { @Override String label() { return "child"; } }
public static void main(String[] args) {
    Parent reference = new Child();
    System.out.println(reference.label());
}`) },
    { title: "Collection Polymorphism", name: "CollectionPolymorphismExample", code: makeExample("CollectionPolymorphismExample", `static interface Task { String run(); }
static final class BuildTask implements Task { public String run() { return "build"; } }
static final class TestTask implements Task { public String run() { return "test"; } }
public static void main(String[] args) {
    java.util.List<Task> tasks = java.util.List.of(new BuildTask(), new TestTask());
    for (Task task : tasks) System.out.println(task.run());
}`) },
    { title: "List Interface Example", name: "ListInterfaceExample", code: makeExample("ListInterfaceExample", `public static void main(String[] args) {
    java.util.List<String> values = new java.util.ArrayList<>();
    values.add("one");
    values.add("two");
    System.out.println(values);
}`) },
    { title: "Modern Java Example", name: "ModernJavaPolymorphismExample", code: makeExample("ModernJavaPolymorphismExample", `interface Identified { String id(); }
record User(String id, String name) implements Identified {}
public static void main(String[] args) {
    Identified user = new User("u-1", "Ari");
    System.out.println(user.id());
}`) },
    { title: "Sealed Classes Example", name: "SealedClassesPolymorphismExample", code: makeExample("SealedClassesPolymorphismExample", `sealed interface Result permits Success, Failure {}
record Success(String value) implements Result {}
record Failure(String reason) implements Result {}
public static void main(String[] args) {
    Result result = new Success("done");
    System.out.println(result instanceof Success success ? success.value() : "failed");
}`) },
    { title: "Enterprise Architecture Example", name: "EnterpriseArchitecturePolymorphismExample", code: makeExample("EnterpriseArchitecturePolymorphismExample", `interface EventHandler { String handle(String event); }
static final class OrderHandler implements EventHandler { public String handle(String event) { return "order:" + event; } }
static final class AuditHandler implements EventHandler { public String handle(String event) { return "audit:" + event; } }
public static void main(String[] args) {
    java.util.List<EventHandler> handlers = java.util.List.of(new OrderHandler(), new AuditHandler());
    for (EventHandler handler : handlers) System.out.println(handler.handle("created"));
}`) },
    { title: "Complete Payment Gateway Project", name: "CompletePaymentGatewayExample", code: makeExample("CompletePaymentGatewayExample", `interface PaymentProvider { String charge(long cents); }
static final class Upi implements PaymentProvider { public String charge(long cents) { return "UPI:" + cents; } }
static final class Card implements PaymentProvider { public String charge(long cents) { return "CARD:" + cents; } }
static final class Checkout {
    private final PaymentProvider provider;
    Checkout(PaymentProvider provider) { this.provider = java.util.Objects.requireNonNull(provider); }
    String pay(long cents) {
        if (cents <= 0) throw new IllegalArgumentException("cents");
        return provider.charge(cents);
    }
}
public static void main(String[] args) {
    Checkout checkout = new Checkout(new Upi());
    System.out.println(checkout.pay(2500));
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
  const quizList = document.getElementById("quiz-list");

  function updateScore(message) {
    const score = quizDone.size;
    document.getElementById("polymorphism-quiz-score").textContent = `${score} / ${quizzes.length}`;
    document.getElementById("polymorphism-quiz-progress").value = score;
    document.getElementById("polymorphism-xp").textContent = `${score * 10 + decisionDone.size * 5 + predictionDone.size * 3} XP`;
    document.getElementById("polymorphism-decision-count").textContent = `${decisionDone.size} / ${decisions.length} design challenges`;
    const status = document.getElementById("polymorphism-quiz-announcement");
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
      const detailsId = `poly-scenario-${index + 1}`;
      card.innerHTML = `<h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.problem)}</p><button class="reveal-button scenario-reveal" type="button" aria-expanded="false" aria-controls="${detailsId}">Explore polymorphism</button><div class="scenario-details" id="${detailsId}" hidden><p><strong>Extensibility:</strong> ${escapeHtml(item.benefit)}</p></div>`;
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
    ["A", "Compiles; subtype implementation runs"],
    ["B", "Compiles; parent or declared-type behavior runs"],
    ["C", "Compile-time or runtime type error"]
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

  const decisionChoices = ["Polymorphism", "Inheritance", "Interface", "Composition"];

  function renderDecisions() {
    const list = document.getElementById("decision-list");
    decisions.forEach((item, index) => {
      const done = decisionDone.has(String(index));
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. Design decision</h3><p>${escapeHtml(item.prompt)}</p><div class="decision-options">${decisionChoices.map(choice => `<button type="button" data-decision="${index}" data-answer="${choice}" ${done ? "disabled" : ""}>${escapeHtml(choice)}</button>`).join("")}</div><p class="interactive-feedback" data-decision-feedback="${index}" role="status" aria-live="polite">${done ? `Completed. ${escapeHtml(item.reason)}` : "Choose an approach to reveal the reasoning."}</p>`;
      list.append(card);
    });
  }

  function renderDebugging() {
    const list = document.getElementById("debug-list");
    debugging.forEach((item, index) => {
      const detailsId = `poly-debug-${index + 1}`;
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
      const diagramNodes = slide.diagram.split(/\s*(?:→|←|·)\s*/).filter(Boolean);
      const diagram = diagramNodes.map((node, nodeIndex) => `${nodeIndex ? '<span class="slide-diagram-arrow" aria-hidden="true">→</span>' : ""}<span class="slide-diagram-node">${escapeHtml(node)}</span>`).join("");
      article.className = `slide${index === 0 ? " active" : ""}`;
      article.id = `polymorphism-slide-${index + 1}`;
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
        ? (revealButton.classList.contains("debug-reveal") ? "Reveal issue and fix" : "Explore polymorphism")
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
        feedback.textContent = `Not quite. Review the reference type and runtime object, then try again. ${item.explanation}`;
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
      feedback.textContent = `${correct ? "Good choice." : `Recommended approach: ${item.answer}.`} ${item.reason}`;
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
      document.getElementById("comparison-result").textContent = compareButton.dataset.compare === "overload"
        ? "The compiler selects between overloaded declarations using compile-time argument types."
        : "For an overridden instance method, the runtime object's class selects the implementation.";
    }
  });

  document.getElementById("overload-run").addEventListener("click", () => {
    const messages = {
      ints: "format(12) selects format(int): the compile-time argument type is int.",
      text: "format(\"hello\") selects format(String): the compile-time argument type is String.",
      count: "format(12, 4) selects format(int, int): the argument count and types identify this overload."
    };
    document.getElementById("overload-result").textContent = messages[document.getElementById("overload-call").value];
  });

  document.getElementById("cast-run").addEventListener("click", () => {
    const type = document.getElementById("runtime-animal").value;
    const result = document.getElementById("cast-result");
    result.textContent = type === "Dog"
      ? "Safe: the runtime object is a Dog, so `instanceof Dog dog` binds the narrowed variable."
      : `Not a Dog: a direct cast to Dog would fail for a runtime ${type} object. Keep the shared Animal contract or handle this type explicitly.`;
  });

  document.getElementById("list-run").addEventListener("click", () => {
    const implementation = document.getElementById("list-implementation").value;
    document.getElementById("list-result").textContent = `Declared contract: List<String> · runtime implementation: ${implementation} · same List operations remain available.`;
  });

  const animalSounds = { Dog: "bark", Cat: "meow", Cow: "moo" };
  document.getElementById("dispatch-run").addEventListener("click", () => {
    const animal = document.getElementById("dispatch-object").value;
    const target = document.getElementById("dispatch-target");
    target.textContent = `${animal}.sound()`;
    target.classList.remove("is-arriving");
    void target.offsetWidth;
    target.classList.add("is-arriving");
    document.getElementById("dispatch-result").textContent = `Animal reference invokes sound(); runtime class ${animal} supplies ${animalSounds[animal]}().`;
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
    document.getElementById("polymorphism-quiz-announcement").textContent = "Browser storage is unavailable; your progress will remain only for this visit.";
  }
})();
