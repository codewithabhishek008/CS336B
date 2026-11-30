(() => {
  const quizKey = "java-encapsulation-quizzes-v1";
  const decisionKey = "java-encapsulation-decisions-v1";
  const predictionKey = "java-encapsulation-predictions-v1";
  const quizDone = new Set();
  const decisionDone = new Set();
  const predictionDone = new Set();
  let slideIndex = 0;
  let storageAvailable = true;

  const quizzes = [
    { id: "enc-q1", group: "foundation", prompt: "What is the central purpose of encapsulation?", choices: ["Protect state behind a deliberate API", "Make every field public", "Hide all methods", "Replace inheritance"], answer: "Protect state behind a deliberate API", explanation: "Encapsulation lets an object own its state and expose controlled operations." },
    { id: "enc-q2", group: "foundation", prompt: "Which design best preserves an account invariant?", choices: ["Public balance field", "Private balance with validated deposit and withdraw methods", "A setter with no checks", "A static mutable balance"], answer: "Private balance with validated deposit and withdraw methods", explanation: "The owning object validates each meaningful state transition." },
    { id: "enc-q3", group: "foundation", prompt: "Does encapsulation require a getter and setter for every field?", choices: ["Yes, always", "No; expose only useful, safe operations", "Only for private fields", "Only when using Spring"], answer: "No; expose only useful, safe operations", explanation: "Mechanical accessors can reveal representation and permit invalid updates." },
    { id: "enc-q4", group: "foundation", prompt: "What does a private field primarily prevent?", choices: ["Direct access from unrelated classes", "Every runtime security threat", "Heap allocation", "Method invocation"], answer: "Direct access from unrelated classes", explanation: "Java visibility controls access in code; it is not encryption or authorization." },
    { id: "enc-q5", group: "hiding", prompt: "Where can a private instance field be accessed directly?", choices: ["Only in its declaring class and its nested code", "Anywhere in the same package", "Any subclass", "Any class using reflection normally"], answer: "Only in its declaring class and its nested code", explanation: "Private access is restricted to the declaring top-level class and its nested members under Java access rules." },
    { id: "enc-q6", group: "hiding", prompt: "What is a safer way to expose an account balance?", choices: ["Public mutable field", "Read-only query plus validated transaction methods", "Return a reference to internal state", "Use a public setter"], answer: "Read-only query plus validated transaction methods", explanation: "Queries can reveal intended information while operations control valid changes." },
    { id: "enc-q7", group: "hiding", prompt: "What does data hiding mean?", choices: ["Restricting direct access to representation details", "Encrypting every field automatically", "Removing methods", "Using only abstract classes"], answer: "Restricting direct access to representation details", explanation: "Visibility modifiers hide representation from code that should not depend on it." },
    { id: "enc-q8", group: "hiding", prompt: "Can a private field be used to implement authentication by itself?", choices: ["Yes", "No; it is a language access rule, not user authorization", "Only for passwords", "Only in Spring"], answer: "No; it is a language access rule, not user authorization", explanation: "Authentication and authorization must be implemented at appropriate application boundaries." },
    { id: "enc-q9", group: "validation", prompt: "When should an object validate a new value?", choices: ["Before mutating its state", "After returning success", "Only in the UI", "Never"], answer: "Before mutating its state", explanation: "Validate first so rejected input does not leave a partially changed object." },
    { id: "enc-q10", group: "validation", prompt: "Which API best communicates an account action?", choices: ["setBalance(value)", "deposit(amount)", "changeField(value)", "write(amount)"], answer: "deposit(amount)", explanation: "A domain operation communicates intent and can apply transaction rules." },
    { id: "enc-q11", group: "validation", prompt: "A setter receives a negative age. What should the class do?", choices: ["Accept silently", "Reject or handle according to its documented contract", "Set age to 0 without explanation", "Expose the field publicly"], answer: "Reject or handle according to its documented contract", explanation: "Validation should preserve a clear invariant and make invalid input outcomes explicit." },
    { id: "enc-q12", group: "validation", prompt: "What is an invariant?", choices: ["A condition that must remain true for a valid object", "A public field", "A getter naming convention", "A JVM memory segment"], answer: "A condition that must remain true for a valid object", explanation: "For example, inventory quantity may never be negative." },
    { id: "enc-q13", group: "security", prompt: "Does a private password field make a system secure?", choices: ["Yes, completely", "No; do not expose secrets and also use proper hashing, authorization, and transport controls", "Only if it has a getter", "Only in Java 17"], answer: "No; do not expose secrets and also use proper hashing, authorization, and transport controls", explanation: "Encapsulation supports safe design but is only one part of security." },
    { id: "enc-q14", group: "security", prompt: "Should an account balance setter decide whether the logged-in user owns the account?", choices: ["Yes, a field setter should handle all authorization", "Authorization belongs at an appropriate application boundary; domain rules still protect transitions", "No authorization is needed", "Use protected visibility"], answer: "Authorization belongs at an appropriate application boundary; domain rules still protect transitions", explanation: "Access control and business authorization are separate concerns that must be designed together." },
    { id: "enc-q15", group: "security", prompt: "Why should a password hash not have a public getter?", choices: ["It is sensitive implementation data callers do not need", "It is a primitive", "Java forbids getters for strings", "It makes objects immutable"], answer: "It is sensitive implementation data callers do not need", explanation: "Expose verification behavior, not stored credential material." },
    { id: "enc-q16", group: "concepts", prompt: "Encapsulation primarily focuses on…", choices: ["Protecting state and controlling access", "Defining only essential behavior contracts", "Selecting a runtime subtype", "Extending multiple classes"], answer: "Protecting state and controlling access", explanation: "Abstraction focuses on essential contracts; encapsulation controls state and implementation access." },
    { id: "enc-q17", group: "concepts", prompt: "Abstraction primarily asks…", choices: ["Which representation fields are private?", "What essential behavior should callers depend on?", "How do I access a private field?", "Where is an object allocated?"], answer: "What essential behavior should callers depend on?", explanation: "Abstraction exposes a useful contract while hiding incidental complexity." },
    { id: "enc-q18", group: "concepts", prompt: "What is the relationship between data hiding and encapsulation?", choices: ["Data hiding is one technique that supports encapsulation", "They are exact synonyms in every context", "Data hiding replaces class design", "They are unrelated"], answer: "Data hiding is one technique that supports encapsulation", explanation: "Visibility restriction helps protect the encapsulated boundary but is not the whole design principle." },
    { id: "enc-q19", group: "immutable", prompt: "Which combination is common for an immutable Java class?", choices: ["Private final fields, validated construction, no mutators", "Public fields and setters", "Protected mutable fields", "Static mutable fields"], answer: "Private final fields, validated construction, no mutators", explanation: "Build valid state once and provide safe read operations." },
    { id: "enc-q20", group: "immutable", prompt: "Are Java records deeply immutable automatically?", choices: ["Yes", "No; component references can point to mutable objects", "Only in Java 17", "Only when they implement Serializable"], answer: "No; component references can point to mutable objects", explanation: "Records are shallowly immutable; defensively copy mutable components when needed." },
    { id: "enc-q21", group: "immutable", prompt: "How can a class safely expose an internal mutable list?", choices: ["Return the list directly", "Return an immutable copy or expose safe operations", "Make the reference public final", "Use a setter"], answer: "Return an immutable copy or expose safe operations", explanation: "Returning the owned list directly lets callers bypass the class's rules." },
    { id: "enc-q22", group: "enterprise", prompt: "Where should core business invariants be enforced?", choices: ["Only in a web form", "In the domain operation that owns the state, with boundary validation as appropriate", "Only in CSS", "Only in a database name"], answer: "In the domain operation that owns the state, with boundary validation as appropriate", explanation: "Boundary validation improves feedback, while the domain object protects its invariant wherever it is used." },
    { id: "enc-q23", group: "enterprise", prompt: "What is a typical request DTO's role?", choices: ["Carry input across a boundary for validation and mapping", "Replace all domain behavior", "Expose every entity field", "Store authorization policy"], answer: "Carry input across a boundary for validation and mapping", explanation: "DTOs help define what external clients can submit or receive." },
    { id: "enc-q24", group: "jvm", prompt: "Does private mean a field lives in a separate secure memory region?", choices: ["Yes", "No; it is an access rule, not a special memory partition", "Only for objects", "Only when final"], answer: "No; it is an access rule, not a special memory partition", explanation: "Object layout is JVM-implementation-dependent; language visibility governs access." },
    { id: "enc-q25", group: "jvm", prompt: "Should getters and setters be avoided due to presumed method-call overhead?", choices: ["Yes, always", "No; use a sound API and measure performance if it matters", "Only in records", "Only in enterprise apps"], answer: "No; use a sound API and measure performance if it matters", explanation: "JIT compilers may inline small methods, and maintainable encapsulation is usually more important." }
  ];

  const scenarios = [
    { title: "Banking · ATM", problem: "A customer requests a cash withdrawal.", hidden: "Balance, overdraft policy, daily limits, and transaction history.", api: "withdraw(amount) returns a clear outcome after the owning account and service enforce their rules." },
    { title: "Hospital · Patient record", problem: "A clinician records a new measurement.", hidden: "Patient identity, audit metadata, and valid clinical state transitions.", api: "recordObservation(value, actor) validates the operation; authorization and audit happen at the service boundary." },
    { title: "Mobile phone", problem: "A person turns the volume up.", hidden: "Audio driver, hardware mixer, and device-specific details.", api: "increaseVolume() communicates intent while the device enforces a valid range." },
    { title: "E-commerce · Inventory", problem: "An order reserves two items.", hidden: "Available quantity and reservations in progress.", api: "reserve(quantity) checks availability and changes stock atomically in the application workflow." },
    { title: "Student management", problem: "An instructor records a mark.", hidden: "Assessment rules, allowed range, and grade calculation.", api: "recordMark(value) validates the score; grade() derives the result without caller-managed fields." },
    { title: "Payroll · Salary", problem: "An approved compensation change is applied.", hidden: "Salary amount, currency, effective date, and audit details.", api: "applyApprovedAdjustment(change) validates a business transition; a separate policy governs who may approve it." }
  ];

  const predictions = [
    { title: "Private field from another class", code: "class Employee { private int salary = 50000; }\nclass Test { int read(Employee e) { return e.salary; } }", answer: "B", explanation: "Compile-time error: Test cannot directly access Employee.salary." },
    { title: "Read through a public getter", code: "class Box { private int size = 4; int size() { return size; } }\nSystem.out.println(new Box().size());", answer: "A", explanation: "Compiles and prints 4; the public/package-visible method mediates the read." },
    { title: "Negative age rejected", code: "class Person { private int age; void setAge(int n) { if (n < 0) throw new IllegalArgumentException(); age = n; } }\nnew Person().setAge(-1);", answer: "C", explanation: "Compiles, then throws IllegalArgumentException at runtime." },
    { title: "Public mutable field", code: "class Counter { public int value; }\nCounter c = new Counter(); c.value = -10;", answer: "A", explanation: "Compiles; public visibility permits the assignment, even if the value violates the intended rule." },
    { title: "Private helper invoked internally", code: "class Token { private String value() { return \"x\"; } String display() { return value(); } }\nSystem.out.println(new Token().display());", answer: "A", explanation: "Compiles and prints x because the call to the private method is inside Token." },
    { title: "External call to private method", code: "class Token { private void clear() {} }\nnew Token().clear();", answer: "B", explanation: "Compile-time error: the caller cannot access the private method." },
    { title: "Setter with valid input", code: "class Stock { private int count; void setCount(int n) { if (n < 0) throw new IllegalArgumentException(); count = n; } }\nnew Stock().setCount(3);", answer: "A", explanation: "Compiles and completes normally; 3 satisfies the rule." },
    { title: "Setter rejects bad input", code: "class Stock { void setCount(int n) { if (n < 0) throw new IllegalArgumentException(); } }\nnew Stock().setCount(-2);", answer: "C", explanation: "The code compiles; the call throws IllegalArgumentException at runtime." },
    { title: "Assignment from a getter", code: "class User { private final String name = \"Ari\"; String name() { return name; } }\nString x = new User().name();", answer: "A", explanation: "Compiles and assigns the returned String value to x." },
    { title: "Returning internal list", code: "class Team { private final java.util.List<String> names = new java.util.ArrayList<>(); java.util.List<String> names() { return names; } }\nteam.names().clear();", answer: "A", explanation: "Compiles and clears the internal list; this is a mutable-reference leak." },
    { title: "List.copyOf result", code: "var names = java.util.List.copyOf(java.util.List.of(\"Ari\"));\nnames.add(\"Bo\");", answer: "C", explanation: "Compiles, then throws UnsupportedOperationException because the returned list is unmodifiable." },
    { title: "Private superclass field in child", code: "class Base { private int value; }\nclass Child extends Base { int read() { return value; } }", answer: "B", explanation: "Compile-time error: a subclass cannot directly access a private superclass field." },
    { title: "Access parent state through method", code: "class Base { private int value = 5; protected int value() { return value; } }\nclass Child extends Base { int read() { return value(); } }", answer: "A", explanation: "Compiles; the child uses the accessible parent method." },
    { title: "Constructor validates initial state", code: "class Age { private final int value; Age(int n) { if (n < 0) throw new IllegalArgumentException(); value = n; } }\nnew Age(20);", answer: "A", explanation: "Compiles and constructs a valid Age instance." },
    { title: "Constructor rejects invalid state", code: "class Age { Age(int n) { if (n < 0) throw new IllegalArgumentException(); } }\nnew Age(-1);", answer: "C", explanation: "The program compiles, but object construction throws IllegalArgumentException." },
    { title: "Record accessor", code: "record User(String name) {}\nSystem.out.println(new User(\"Mina\").name());", answer: "A", explanation: "Compiles and prints Mina; records provide an accessor named after each component." },
    { title: "Record with mutable component", code: "record Team(java.util.List<String> names) {}\nvar t = new Team(new java.util.ArrayList<>()); t.names().add(\"Ari\");", answer: "A", explanation: "Compiles; records are shallowly immutable, so the list can still be mutated." },
    { title: "No setter on immutable type", code: "final class Id { private final int value = 1; int value() { return value; } }\nnew Id().setValue(2);", answer: "B", explanation: "Compile-time error: Id does not declare setValue." },
    { title: "Getter does not authorize user", code: "class Account { private long balance; long balance() { return balance; } }\n// caller identity is not checked here", answer: "A", explanation: "This snippet compiles; a getter alone does not establish application authorization." },
    { title: "Private field initialized safely", code: "class Profile { private final String name; Profile(String n) { name = java.util.Objects.requireNonNull(n); } }\nnew Profile(\"Lee\");", answer: "A", explanation: "Compiles and constructs an object with a non-null name." }
  ];

  const decisions = [
    { prompt: "A bank account balance must not be changed without transaction rules. Expose a public mutable field?", answer: "No", reason: "Keep it private and expose balance queries plus validated deposit/withdraw operations." },
    { prompt: "A password hash is stored for verification. Add a public getter for it?", answer: "No", reason: "Callers need verification behavior, not credential material. Never expose the stored hash casually." },
    { prompt: "An entity has a stable ID after creation. Should the domain API offer an ID setter?", answer: "No", reason: "If identity is immutable, establish it at construction and expose a read-only query." },
    { prompt: "A list is owned by a class and callers should inspect its current contents. Return the mutable list directly?", answer: "No", reason: "Return an immutable copy/view or provide safe operations so callers cannot bypass invariants." },
    { prompt: "A setter receives a negative inventory count. Silently accept the value?", answer: "No", reason: "Reject invalid input or apply an explicit documented policy before changing state." },
    { prompt: "A class's internal representation may change soon. Should clients read its fields directly?", answer: "No", reason: "Expose stable operations so clients depend on behavior rather than field layout." },
    { prompt: "A `setBalance` method allows arbitrary replacement and bypasses transaction history. Keep it as public API?", answer: "No", reason: "Replace it with meaningful, validated domain operations that preserve audit and balance rules." },
    { prompt: "A request DTO is populated by a web framework. Should its external input be validated at the boundary?", answer: "Yes", reason: "Validate untrusted input at the boundary and enforce core invariants again in the domain." },
    { prompt: "A small immutable value object needs two required values. Prefer valid construction and no mutators?", answer: "Yes", reason: "Constructor validation and final state prevent invalid intermediate object states." },
    { prompt: "A record contains a mutable ArrayList. Does the record declaration alone protect list contents?", answer: "No", reason: "Records are shallowly immutable; copy mutable components in the canonical constructor and avoid leaking them." },
    { prompt: "A patient record operation must be audited and authorized. Is `private` on its fields enough?", answer: "No", reason: "Visibility helps manage code access; authorization and audit are application-level controls." },
    { prompt: "Several derived values must always agree. Should any caller update them independently?", answer: "No", reason: "Let the object own an operation that updates the related state consistently." },
    { prompt: "A read-only API should reveal a person's display name but not their credential hash. Can the API expose one and omit the other?", answer: "Yes", reason: "Expose only data the client needs; avoid a universal getter-per-field contract." },
    { prompt: "A setter accepts an email address. Is normalization and format validation at the API boundary useful?", answer: "Yes", reason: "Normalize and validate before mutation, while deciding where the authoritative business rule belongs." },
    { prompt: "A protected field is being added only to save a subclass from calling a method. Is that a good reason?", answer: "No", reason: "Protected state broadens coupling; prefer a narrow parent operation that preserves its invariants." },
    { prompt: "An order's status can only move through allowed transitions. Should callers assign the status field directly?", answer: "No", reason: "Expose transition operations such as approve or cancel that check the current state." },
    { prompt: "Should every field automatically receive a public setter just because a framework supports JavaBeans?", answer: "No", reason: "Framework conventions are not a reason to expose mutations the domain does not allow." },
    { prompt: "A class returns `List.copyOf(internalItems)` when clients need a snapshot. Is this safer than returning the mutable backing list?", answer: "Yes", reason: "The unmodifiable copy does not let the caller mutate the class's collection." },
    { prompt: "A DTO should omit internal audit columns and security flags from API responses. Is that a useful encapsulation boundary?", answer: "Yes", reason: "Response models define intentional data exposure rather than serializing internal entities wholesale." },
    { prompt: "Can private fields replace service-layer authorization checks for a payroll operation?", answer: "No", reason: "Private access protects implementation state; authorization must verify the actor and action at the application boundary." }
  ];

  const debugging = [
    { title: "Public salary field", code: "class Employee { public long salaryCents; }", issue: "Any caller can assign a negative salary or bypass payroll rules.", fix: "Make the field private and expose validated compensation operations and appropriate read methods." },
    { title: "Unchecked setter", code: "void setAge(int age) { this.age = age; }", issue: "Negative values can violate the age invariant.", fix: "Validate the range before assigning; reject invalid input explicitly." },
    { title: "Balance can be overwritten", code: "public void setBalance(long cents) { balance = cents; }", issue: "The generic setter bypasses deposit, withdrawal, limit, and audit rules.", fix: "Remove it from the domain API; provide meaningful transaction methods." },
    { title: "Private field accessed externally", code: "class Account { private long balance; }\naccount.balance = 12;", issue: "The external code cannot access the private field and will not compile.", fix: "Call an appropriate Account method; do not make the field public just to silence the compiler." },
    { title: "Leaking a mutable list", code: "List<String> roles() { return roles; }", issue: "Callers can mutate the internal roles list without validation.", fix: "Return `List.copyOf(roles)` or expose controlled role operations." },
    { title: "Mutating a final reference's contents", code: "private final List<String> tags = new ArrayList<>();\npublic List<String> tags() { return tags; }", issue: "Final prevents reassignment of the reference, not mutation of the list.", fix: "Return an immutable copy or view and keep mutation inside the owner." },
    { title: "Public password getter", code: "public String getPasswordHash() { return passwordHash; }", issue: "The API exposes sensitive credential material that callers do not need.", fix: "Remove the getter and expose a narrowly scoped verification operation." },
    { title: "Constructor accepts invalid state", code: "Account(long balance) { this.balance = balance; }", issue: "A negative opening balance may create an invalid account.", fix: "Validate constructor arguments before assigning fields." },
    { title: "Partial update before validation", code: "this.minimum = min;\nif (min > max) throw new IllegalArgumentException();", issue: "Invalid input mutates the object before rejection.", fix: "Check all related constraints first, then update fields together." },
    { title: "String array escapes", code: "public String[] codes() { return codes; }", issue: "The caller can replace elements in the class's backing array.", fix: "Return `codes.clone()` and clone input arrays on construction." },
    { title: "Date object escapes", code: "public Date createdAt() { return createdAt; }", issue: "Date is mutable, so a caller can alter the object's stored date.", fix: "Use an immutable time type such as Instant or return a defensive copy." },
    { title: "Setter does not normalize", code: "void setName(String name) { this.name = name; }", issue: "Null/blank or inconsistent whitespace may leak into object state.", fix: "Apply the actual domain rules (for example require non-null and trim) before assigning." },
    { title: "Authorization confused with private", code: "private long salary;\n// assuming private means only HR can read it", issue: "Private only restricts direct Java access; it does not determine which logged-in user may call an API.", fix: "Enforce authorization in the application/service boundary and expose only purpose-appropriate data." },
    { title: "Setter bypasses status transitions", code: "public void setStatus(Status status) { this.status = status; }", issue: "Any state transition is allowed, including invalid transitions such as SHIPPED → DRAFT.", fix: "Expose transition operations that verify the current state and permitted next state." },
    { title: "Overexposed entity", code: "return repository.findById(id).orElseThrow(); // serialize entity directly", issue: "Internal entity fields and persistence details may be exposed as API accidentally.", fix: "Map to a response DTO that explicitly lists intended output." },
    { title: "Record wraps mutable list", code: "record Team(List<String> members) {}", issue: "The record component reference is final, but its list may still be changed by callers.", fix: "Use a compact constructor to assign `members = List.copyOf(members)` when a snapshot is intended." },
    { title: "Protected field weakens invariant", code: "protected long balanceCents;", issue: "Every subclass can change the balance without the parent enforcing its rules.", fix: "Make the field private and expose carefully designed protected/public operations." },
    { title: "Getter returns mutable internal object", code: "public Settings getSettings() { return settings; }", issue: "The returned mutable object lets callers change state indirectly.", fix: "Make Settings immutable, return a defensive copy, or expose narrow operations." },
    { title: "Validation only in UI", code: "// form rejects quantity < 0\ninventory.setQuantity(request.quantity());", issue: "Other callers can bypass the UI and violate the invariant.", fix: "Validate at the domain operation too; boundary validation is complementary." },
    { title: "Null silently converted to a fake value", code: "public void setName(String name) { this.name = name == null ? \"\" : name; }", issue: "A silent fallback may hide invalid input and violate the actual domain contract.", fix: "Reject or explicitly model optional names according to requirements; avoid success-shaped defaults." }
  ];

  const slides = [
    { title: "Why Encapsulation Exists", explain: "Uncontrolled writes make invalid state easy to create. An owner should control its state transitions.", code: "private long balanceCents;", diagram: "Caller → Account API → validated state", real: "Prevent an arbitrary caller from setting a bank balance.", tip: "Define the invariant before choosing accessors." },
    { title: "Data Hiding", explain: "Hide representation details that clients do not need to touch.", code: "private String passwordHash;", diagram: "private representation behind a class boundary", real: "Expose verifyPassword, not a password-hash getter.", tip: "Private is not encryption or authorization." },
    { title: "Private Fields", explain: "Private fields make the class the direct owner of its representation.", code: "private int stock;", diagram: "Caller ─X→ field; Caller → reserve()", real: "Inventory owns available quantity.", tip: "Keep fields private by default." },
    { title: "Getters", explain: "A getter is a deliberate read API, not an obligation to reveal every field.", code: "public long balanceCents() { return balanceCents; }", diagram: "read-only query → value", real: "Show a customer a permitted account summary.", tip: "Do not return secrets or mutable internals." },
    { title: "Setters", explain: "A setter can validate input, but domain operations often communicate business intent more clearly.", code: "deposit(cents) · withdraw(cents)", diagram: "operation → check → transition", real: "A deposit differs from arbitrary balance replacement.", tip: "Use setters when replacement semantics are actually valid." },
    { title: "Validation Logic", explain: "Validate first; mutate only after all related rules pass.", code: "if (amount <= 0) throw new IllegalArgumentException();", diagram: "input → rule gate → update or reject", real: "Reject a withdrawal that exceeds available funds.", tip: "Never partially mutate before rejecting." },
    { title: "Security Benefits", explain: "Encapsulation reduces accidental misuse, but access control and secret protection require additional security controls.", code: "account.withdraw(amount);", diagram: "identity + authorization + domain rule", real: "Verify actor permissions before a payroll change.", tip: "Private fields do not enforce user roles." },
    { title: "Encapsulation vs Abstraction", explain: "Encapsulation manages internal state and access. Abstraction defines the useful behavior contract.", code: "private state + public contract", diagram: "protect representation ≠ define essentials", real: "A payment interface abstracts providers; each provider encapsulates its state.", tip: "Separate the two concepts in interview answers." },
    { title: "Spring Boot Usage", explain: "DTOs define boundary data; services coordinate policy; domain objects preserve their invariants.", code: "Request → validate → service → domain", diagram: "web input → use case → controlled model", real: "Do not serialize persistence entities by default.", tip: "Boundary validation complements domain validation." },
    { title: "Best Practices", explain: "Use private state, deliberate operations, safe collection exposure, and immutable values where they fit.", code: "private final fields + validated construction", diagram: "invariant → API → safe state", real: "Use immutable configuration to avoid accidental runtime changes.", tip: "Do not generate setters without a reason." }
  ];

  const interviews = [
    { q: "What is encapsulation?", a: "Encapsulation groups state and its behavior behind a controlled API so the object can protect its invariants and callers need not depend on its representation.", follow: "How is it commonly implemented in Java?", trap: "Do not define it merely as adding getters and setters to every field." },
    { q: "Why is encapsulation needed?", a: "It limits coupling to representation, centralizes validation, protects valid state transitions, and makes implementation changes safer.", follow: "Give an invariant that a BankAccount should own.", trap: "Do not claim `private` alone secures a banking application." },
    { q: "How is encapsulation implemented in Java?", a: "Use access modifiers—often private fields—plus public or protected methods that represent intentional reads and valid state changes.", follow: "When might a class have no setter?", trap: "Encapsulation is a design principle, not one keyword." },
    { q: "Encapsulation vs abstraction?", a: "Encapsulation controls access to state and implementation; abstraction presents essential behavior while hiding incidental detail.", follow: "Give one Java construct often used to express an abstraction.", trap: "They are related, but not synonyms." },
    { q: "Why use private fields?", a: "They prevent unrelated code from depending on or changing representation directly, letting the owning class enforce rules.", follow: "Can a subclass access a private superclass field directly?", trap: "Private does not imply a separate secure memory location." },
    { q: "Why use getters and setters?", a: "Use getters for intentional read access and setters when replacement is a valid, validated operation. Prefer domain methods when they better express business intent.", follow: "Should every field have both?", trap: "A setter can still expose unsafe mutation." },
    { q: "How does encapsulation work in Spring Boot?", a: "DTOs define request/response data, controllers validate boundary input, services coordinate use cases and authorization, and domain methods protect core invariants.", follow: "Why not return a JPA entity directly from every controller?", trap: "Framework binding does not remove the need for domain invariants." },
    { q: "How are records related to encapsulation?", a: "Records are concise data carriers with private final component fields and public accessors, but are only shallowly immutable. Mutable components may need defensive copies.", follow: "How would you protect a List component?", trap: "A final reference does not make the referenced object immutable." },
    { q: "How do you expose a collection safely?", a: "Keep the backing collection private and return an immutable snapshot/view or expose operations that preserve invariants. Defensively copy mutable input too.", follow: "What does `List.copyOf` provide?", trap: "An unmodifiable wrapper over a mutable alias may not be a snapshot." },
    { q: "How does encapsulation benefit enterprise architecture?", a: "It stabilizes boundaries between clients and models, centralizes business rules, reduces coupling, and supports safer refactoring and testing.", follow: "Where should authorization live?", trap: "Visibility rules do not replace authentication or authorization." }
  ];

  function makeExample(name, body) {
    return `public class ${name} {\n${body.trim().split("\n").map(line => `    ${line}`).join("\n")}\n}`;
  }

  const examples = [
    { title: "Basic Encapsulation Example", name: "BasicEncapsulationExample", code: makeExample("BasicEncapsulationExample", `static final class Counter {
    private int value;
    void increment() { value++; }
    int value() { return value; }
}
public static void main(String[] args) {
    Counter counter = new Counter();
    counter.increment();
    System.out.println(counter.value());
}`) },
    { title: "Employee Class", name: "EmployeeClassExample", code: makeExample("EmployeeClassExample", `static final class Employee {
    private final String name;
    Employee(String name) { this.name = java.util.Objects.requireNonNull(name); }
    String name() { return name; }
}
public static void main(String[] args) {
    System.out.println(new Employee("Mina").name());
}`) },
    { title: "Student Class", name: "StudentClassExample", code: makeExample("StudentClassExample", `static final class Student {
    private int mark;
    void setMark(int mark) {
        if (mark < 0 || mark > 100) throw new IllegalArgumentException("mark");
        this.mark = mark;
    }
    int mark() { return mark; }
}
public static void main(String[] args) {
    Student student = new Student();
    student.setMark(92);
    System.out.println(student.mark());
}`) },
    { title: "Bank Account", name: "BankAccountExample", code: makeExample("BankAccountExample", `static final class Account {
    private long cents;
    void deposit(long amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount");
        cents = Math.addExact(cents, amount);
    }
    long balanceCents() { return cents; }
}
public static void main(String[] args) {
    Account account = new Account();
    account.deposit(2500);
    System.out.println(account.balanceCents());
}`) },
    { title: "Private Fields", name: "PrivateFieldsExample", code: makeExample("PrivateFieldsExample", `static final class User {
    private final String username;
    User(String username) { this.username = username; }
    String username() { return username; }
}
public static void main(String[] args) {
    System.out.println(new User("ada").username());
}`) },
    { title: "Getter Example", name: "GetterExample", code: makeExample("GetterExample", `static final class Book {
    private final String title;
    Book(String title) { this.title = title; }
    public String getTitle() { return title; }
}
public static void main(String[] args) {
    System.out.println(new Book("Java").getTitle());
}`) },
    { title: "Setter Example", name: "SetterExample", code: makeExample("SetterExample", `static final class Profile {
    private String name;
    public void setName(String name) {
        if (name == null || name.isBlank()) throw new IllegalArgumentException("name");
        this.name = name.trim();
    }
    public String getName() { return name; }
}
public static void main(String[] args) {
    Profile profile = new Profile();
    profile.setName("  Kai ");
    System.out.println(profile.getName());
}`) },
    { title: "Validation Example", name: "ValidationExample", code: makeExample("ValidationExample", `static final class Quantity {
    private int value;
    void update(int value) {
        if (value < 0) throw new IllegalArgumentException("negative");
        this.value = value;
    }
    int value() { return value; }
}
public static void main(String[] args) {
    Quantity quantity = new Quantity();
    quantity.update(5);
    System.out.println(quantity.value());
}`) },
    { title: "Age Validation", name: "AgeValidationExample", code: makeExample("AgeValidationExample", `static final class Person {
    private final int age;
    Person(int age) {
        if (age < 0 || age > 130) throw new IllegalArgumentException("age");
        this.age = age;
    }
    int age() { return age; }
}
public static void main(String[] args) {
    System.out.println(new Person(28).age());
}`) },
    { title: "Salary Validation", name: "SalaryValidationExample", code: makeExample("SalaryValidationExample", `static final class Salary {
    private long cents;
    void adjust(long delta) {
        long next = Math.addExact(cents, delta);
        if (next < 0) throw new IllegalArgumentException("salary");
        cents = next;
    }
    long cents() { return cents; }
}
public static void main(String[] args) {
    Salary salary = new Salary();
    salary.adjust(500000);
    System.out.println(salary.cents());
}`) },
    { title: "Inventory Validation", name: "InventoryValidationExample", code: makeExample("InventoryValidationExample", `static final class Inventory {
    private int available;
    void add(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount");
        available = Math.addExact(available, amount);
    }
    int available() { return available; }
}
public static void main(String[] args) {
    Inventory inventory = new Inventory();
    inventory.add(12);
    System.out.println(inventory.available());
}`) },
    { title: "Constructor Validation", name: "ConstructorValidationExample", code: makeExample("ConstructorValidationExample", `static final class Range {
    private final int start;
    private final int end;
    Range(int start, int end) {
        if (start > end) throw new IllegalArgumentException("range");
        this.start = start;
        this.end = end;
    }
    int length() { return end - start; }
}
public static void main(String[] args) {
    System.out.println(new Range(3, 10).length());
}`) },
    { title: "Immutable Class", name: "ImmutableClassExample", code: makeExample("ImmutableClassExample", `static final class Point {
    private final int x;
    private final int y;
    Point(int x, int y) { this.x = x; this.y = y; }
    int x() { return x; }
    int y() { return y; }
}
public static void main(String[] args) {
    Point point = new Point(2, 4);
    System.out.println(point.x() + "," + point.y());
}`) },
    { title: "Read-Only Object", name: "ReadOnlyObjectExample", code: makeExample("ReadOnlyObjectExample", `static final class ApiKey {
    private final String id;
    ApiKey(String id) { this.id = java.util.Objects.requireNonNull(id); }
    String id() { return id; }
}
public static void main(String[] args) {
    System.out.println(new ApiKey("key-7").id());
}`) },
    { title: "Password Protection", name: "PasswordProtectionExample", code: makeExample("PasswordProtectionExample", `static final class Credential {
    private final String storedHash;
    Credential(String storedHash) { this.storedHash = storedHash; }
    boolean matchesHash(String candidateHash) { return storedHash.equals(candidateHash); }
}
public static void main(String[] args) {
    Credential credential = new Credential("demo-hash");
    System.out.println(credential.matchesHash("demo-hash"));
}`) },
    { title: "Hospital Record", name: "HospitalRecordExample", code: makeExample("HospitalRecordExample", `static final class PatientRecord {
    private final String patientId;
    private int pulse;
    PatientRecord(String patientId) { this.patientId = patientId; }
    void recordPulse(int pulse) {
        if (pulse < 20 || pulse > 250) throw new IllegalArgumentException("pulse");
        this.pulse = pulse;
    }
    int pulse() { return pulse; }
}
public static void main(String[] args) {
    PatientRecord record = new PatientRecord("P-8");
    record.recordPulse(72);
    System.out.println(record.patientId + ": " + record.pulse());
}`) },
    { title: "Payroll System", name: "PayrollSystemExample", code: makeExample("PayrollSystemExample", `static final class Payroll {
    private long monthlyCents;
    void setMonthlyCents(long amount) {
        if (amount < 0) throw new IllegalArgumentException("amount");
        monthlyCents = amount;
    }
    long monthlyCents() { return monthlyCents; }
}
public static void main(String[] args) {
    Payroll payroll = new Payroll();
    payroll.setMonthlyCents(420000);
    System.out.println(payroll.monthlyCents());
}`) },
    { title: "Configuration Settings", name: "ConfigurationSettingsExample", code: makeExample("ConfigurationSettingsExample", `static final class Settings {
    private final int timeoutSeconds;
    Settings(int timeoutSeconds) {
        if (timeoutSeconds <= 0) throw new IllegalArgumentException("timeout");
        this.timeoutSeconds = timeoutSeconds;
    }
    int timeoutSeconds() { return timeoutSeconds; }
}
public static void main(String[] args) {
    System.out.println(new Settings(30).timeoutSeconds());
}`) },
    { title: "Collection Encapsulation", name: "CollectionEncapsulationExample", code: makeExample("CollectionEncapsulationExample", `static final class Team {
    private final java.util.List<String> members = new java.util.ArrayList<>();
    void add(String member) { members.add(java.util.Objects.requireNonNull(member)); }
    java.util.List<String> members() { return java.util.List.copyOf(members); }
}
public static void main(String[] args) {
    Team team = new Team();
    team.add("Ari");
    System.out.println(team.members());
}`) },
    { title: "Defensive Copying", name: "DefensiveCopyingExample", code: makeExample("DefensiveCopyingExample", `static final class Tags {
    private final String[] values;
    Tags(String[] values) { this.values = values.clone(); }
    String[] values() { return values.clone(); }
}
public static void main(String[] args) {
    String[] input = {"java"};
    Tags tags = new Tags(input);
    input[0] = "changed";
    System.out.println(tags.values()[0]);
}`) },
    { title: "Java Bean Example", name: "JavaBeanExample", code: makeExample("JavaBeanExample", `static final class PersonBean {
    private String name;
    public PersonBean() {}
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
public static void main(String[] args) {
    PersonBean bean = new PersonBean();
    bean.setName("Nia");
    System.out.println(bean.getName());
}`) },
    { title: "DTO Example", name: "DtoExample", code: makeExample("DtoExample", `static final class EmployeeDto {
    private String name;
    private String department;
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
}
public static void main(String[] args) {
    EmployeeDto dto = new EmployeeDto();
    dto.setName("Sam");
    dto.setDepartment("Engineering");
    System.out.println(dto.getName() + " - " + dto.getDepartment());
}`) },
    { title: "Entity Example", name: "EntityExample", code: makeExample("EntityExample", `static final class Product {
    private final String sku;
    private int stock;
    Product(String sku) { this.sku = java.util.Objects.requireNonNull(sku); }
    void receive(int units) {
        if (units <= 0) throw new IllegalArgumentException("units");
        stock = Math.addExact(stock, units);
    }
    String sku() { return sku; }
    int stock() { return stock; }
}
public static void main(String[] args) {
    Product product = new Product("SKU-1");
    product.receive(8);
    System.out.println(product.sku() + ": " + product.stock());
}`) },
    { title: "Spring Request Model", name: "SpringRequestModelExample", code: makeExample("SpringRequestModelExample", `static final class TransferRequest {
    private String destination;
    private long cents;
    public String getDestination() { return destination; }
    public void setDestination(String destination) {
        if (destination == null || destination.isBlank()) throw new IllegalArgumentException("destination");
        this.destination = destination.trim();
    }
    public long getCents() { return cents; }
    public void setCents(long cents) {
        if (cents <= 0) throw new IllegalArgumentException("cents");
        this.cents = cents;
    }
}
public static void main(String[] args) {
    TransferRequest request = new TransferRequest();
    request.setDestination("A-3");
    request.setCents(250);
    System.out.println(request.getDestination() + ": " + request.getCents());
}`) },
    { title: "Spring Response Model", name: "SpringResponseModelExample", code: makeExample("SpringResponseModelExample", `static final class AccountResponse {
    private final String accountId;
    private final long balanceCents;
    AccountResponse(String accountId, long balanceCents) {
        this.accountId = accountId;
        this.balanceCents = balanceCents;
    }
    public String getAccountId() { return accountId; }
    public long getBalanceCents() { return balanceCents; }
}
public static void main(String[] args) {
    AccountResponse response = new AccountResponse("A-3", 800);
    System.out.println(response.getAccountId() + ": " + response.getBalanceCents());
}`) },
    { title: "Record-Based Example", name: "RecordBasedExample", code: makeExample("RecordBasedExample", `record EmployeeRecord(String name, long salaryCents) {
    EmployeeRecord {
        if (name == null || name.isBlank() || salaryCents < 0) throw new IllegalArgumentException();
    }
}
public static void main(String[] args) {
    EmployeeRecord employee = new EmployeeRecord("Lee", 750000);
    System.out.println(employee.name() + ": " + employee.salaryCents());
}`) },
    { title: "Encapsulation + Inheritance", name: "EncapsulationInheritanceExample", code: makeExample("EncapsulationInheritanceExample", `static class Account {
    private long cents;
    protected void credit(long amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount");
        cents = Math.addExact(cents, amount);
    }
    public long balanceCents() { return cents; }
}
static final class RewardsAccount extends Account {
    void award(long amount) { credit(amount); }
}
public static void main(String[] args) {
    RewardsAccount account = new RewardsAccount();
    account.award(50);
    System.out.println(account.balanceCents());
}`) },
    { title: "Enterprise Design Example", name: "EnterpriseDesignExample", code: makeExample("EnterpriseDesignExample", `static final class Order {
    private final String id;
    private String status = "NEW";
    Order(String id) { this.id = java.util.Objects.requireNonNull(id); }
    void approve() {
        if (!status.equals("NEW")) throw new IllegalStateException("not new");
        status = "APPROVED";
    }
    String id() { return id; }
    String status() { return status; }
}
public static void main(String[] args) {
    Order order = new Order("O-1");
    order.approve();
    System.out.println(order.id() + ": " + order.status());
}`) },
    { title: "Security Example", name: "SecurityExample", code: makeExample("SecurityExample", `static final class Session {
    private final String subject;
    private final String token;
    Session(String subject, String token) {
        this.subject = java.util.Objects.requireNonNull(subject);
        this.token = java.util.Objects.requireNonNull(token);
    }
    String subject() { return subject; }
    boolean matches(String candidate) { return token.equals(candidate); }
}
public static void main(String[] args) {
    Session session = new Session("user-4", "demo-token");
    System.out.println(session.subject() + ": " + session.matches("demo-token"));
}`) },
    { title: "Complete Banking Application", name: "CompleteBankingApplication", code: makeExample("CompleteBankingApplication", `static final class BankAccount {
    private final String id;
    private long cents;
    BankAccount(String id, long openingCents) {
        if (id == null || id.isBlank() || openingCents < 0) throw new IllegalArgumentException();
        this.id = id;
        this.cents = openingCents;
    }
    void deposit(long amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount");
        cents = Math.addExact(cents, amount);
    }
    void withdraw(long amount) {
        if (amount <= 0 || amount > cents) throw new IllegalArgumentException("withdrawal");
        cents -= amount;
    }
    String id() { return id; }
    long balanceCents() { return cents; }
}
public static void main(String[] args) {
    BankAccount account = new BankAccount("A-104", 10000);
    account.deposit(2500);
    account.withdraw(3000);
    System.out.println(account.id() + " balance cents: " + account.balanceCents());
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

  const allQuizSlots = [...document.querySelectorAll(".quiz-slot")];
  const quizMap = new Map(allQuizSlots.map(slot => [slot.dataset.quizGroup, slot]));
  const quizList = document.getElementById("quiz-list");

  function updateScore(message) {
    const score = quizDone.size;
    document.getElementById("encapsulation-quiz-score").textContent = `${score} / ${quizzes.length}`;
    document.getElementById("encapsulation-quiz-progress").value = score;
    document.getElementById("encapsulation-xp").textContent = `${score * 10 + decisionDone.size * 5 + predictionDone.size * 3} XP`;
    document.getElementById("encapsulation-decision-count").textContent = `${decisionDone.size} / ${decisions.length} design challenges`;
    const status = document.getElementById("encapsulation-quiz-announcement");
    if (message) status.textContent = message;
    else if (!storageAvailable) status.textContent = "Progress is tracked for this visit, but browser storage is unavailable.";
    else if (score === quizzes.length) status.textContent = "All checkpoints complete! Your progress is saved on this device.";
  }

  function renderQuizzes() {
    quizzes.forEach((quiz, index) => {
      const slot = quizMap.get(quiz.group);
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
    scenarios.forEach((scenario, index) => {
      const card = document.createElement("article");
      card.className = "scenario-card";
      const detailsId = `scenario-detail-${index + 1}`;
      card.innerHTML = `<h3>${escapeHtml(scenario.title)}</h3><p>${escapeHtml(scenario.problem)}</p><button class="reveal-button scenario-reveal" type="button" aria-expanded="false" aria-controls="${detailsId}">Explore hidden rules</button><div class="scenario-details" id="${detailsId}" hidden><p><strong>Keep private:</strong> ${escapeHtml(scenario.hidden)}</p><p><strong>Expose behavior:</strong> ${escapeHtml(scenario.api)}</p></div>`;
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
    ["A", "Compiles and completes normally"],
    ["B", "Compile-time error"],
    ["C", "Runtime exception"]
  ];

  function renderPredictions() {
    const list = document.getElementById("prediction-list");
    predictions.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><p>What happens?</p><div class="prediction-options">${predictionChoices.map(([key, label]) => `<button type="button" data-prediction="${index}" data-answer="${key}">${key}. ${escapeHtml(label)}</button>`).join("")}</div><p class="interactive-feedback" data-feedback="${index}" role="status" aria-live="polite">${predictionDone.has(String(index)) ? `Solved. ${escapeHtml(item.explanation)}` : "Choose your prediction."}</p>`;
      if (predictionDone.has(String(index))) card.classList.add("is-correct");
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderDecisions() {
    const list = document.getElementById("decision-list");
    decisions.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. Design decision</h3><p>${escapeHtml(item.prompt)}</p><div class="decision-options"><button type="button" data-decision="${index}" data-answer="Yes">Yes</button><button type="button" data-decision="${index}" data-answer="No">No</button></div><p class="interactive-feedback" data-decision-feedback="${index}" role="status" aria-live="polite">${decisionDone.has(String(index)) ? `Completed. ${escapeHtml(item.reason)}` : "Choose an answer to reveal the reasoning."}</p>`;
      if (decisionDone.has(String(index))) card.classList.add("is-correct");
      list.append(card);
    });
  }

  function renderDebugging() {
    const list = document.getElementById("debug-list");
    debugging.forEach((item, index) => {
      const solutionId = `debug-solution-${index + 1}`;
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><button class="reveal-button debug-reveal" type="button" aria-expanded="false" aria-controls="${solutionId}">Reveal issue and fix</button><div class="scenario-details" id="${solutionId}" hidden><p><strong>Issue:</strong> ${escapeHtml(item.issue)}</p><p><strong>Fix:</strong> ${escapeHtml(item.fix)}</p></div>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderSlides() {
    const container = document.getElementById("slide-container");
    const dots = document.getElementById("slide-dots");
    slides.forEach((slide, index) => {
      const article = document.createElement("article");
      article.className = `slide${index === 0 ? " active" : ""}`;
      article.id = `encapsulation-slide-${index + 1}`;
      article.setAttribute("role", "group");
      article.setAttribute("aria-roledescription", "slide");
      article.setAttribute("aria-label", `Slide ${index + 1} of ${slides.length}`);
      article.hidden = index !== 0;
      article.innerHTML = `<span class="slide-number">SLIDE ${String(index + 1).padStart(2, "0")} / ${slides.length}</span><h3>${escapeHtml(slide.title)}</h3><p>${escapeHtml(slide.explain)}</p><pre class="slide-code"><code>${escapeHtml(slide.code)}</code></pre><p><strong>Visual:</strong> ${escapeHtml(slide.diagram)}</p><p><strong>Real world:</strong> ${escapeHtml(slide.real)}</p><p class="slide-interview"><strong>Interview tip:</strong> ${escapeHtml(slide.tip)}</p>`;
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
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.q)}</h3><p><strong>Expected answer:</strong> ${escapeHtml(item.a)}</p><div class="interview-extra" hidden><p><strong>Follow-up:</strong> ${escapeHtml(item.follow)}</p><p><strong>Interviewer trap:</strong> ${escapeHtml(item.trap)}</p></div>`;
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

    const scenarioButton = target.closest(".scenario-reveal, .debug-reveal");
    if (scenarioButton) {
      const panel = document.getElementById(scenarioButton.getAttribute("aria-controls"));
      const expanded = scenarioButton.getAttribute("aria-expanded") === "true";
      scenarioButton.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
      scenarioButton.textContent = expanded ? (scenarioButton.classList.contains("debug-reveal") ? "Reveal issue and fix" : "Explore hidden rules") : (scenarioButton.classList.contains("debug-reveal") ? "Hide issue and fix" : "Hide details");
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
        feedback.textContent = `Not quite. Think about whether the compiler accepts the access, then try again. ${item.explanation}`;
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
      feedback.textContent = `${correct ? "Good choice." : `Recommended answer: ${item.answer}.`} ${item.reason}`;
      feedback.classList.toggle("is-correct", correct);
      feedback.classList.toggle("is-incorrect", !correct);
      const card = decisionButton.closest(".interactive-card");
      card.querySelectorAll("[data-decision]").forEach(button => { button.disabled = true; });
      updateScore(`${decisionDone.size} of ${decisions.length} design decisions attempted.`);
      return;
    }

    const copyButton = target.closest("[data-copy-example]");
    if (copyButton) {
      const example = examples[Number(copyButton.dataset.copyExample)];
      if (!example) return;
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
      document.getElementById("comparison-result").textContent = compareButton.dataset.compare === "encapsulation"
        ? "An Account keeps its balance private and changes it through validated operations."
        : "A PaymentProcessor contract states what a caller can ask; card, wallet, and bank implementations hide their details.";
    }
  });

  document.getElementById("validation-run").addEventListener("click", () => {
    const input = document.getElementById("validation-input");
    const result = document.getElementById("validation-result");
    const value = Number(input.value);
    const valid = Number.isInteger(value) && value >= 0 && value <= 130;
    result.classList.toggle("is-accepted", valid);
    result.classList.toggle("is-rejected", !valid);
    result.textContent = valid
      ? `Accepted: age ${value} is within the illustrative range 0–130.`
      : "Rejected: enter a whole-number age from 0 to 130. The stored value remains unchanged.";
  });

  document.querySelectorAll(".memory-action").forEach(button => {
    button.addEventListener("click", () => {
      const state = document.getElementById("memory-state");
      const messages = {
        field: "Compile-time access error: balance is private. Direct field writes are not part of this object's API.",
        getter: "Read permitted: balance() returns the value intentionally exposed by the API; the caller cannot mutate the field through this result.",
        operation: "Validated operation: deposit(amount) checks its rule and changes private state only when the request is valid."
      };
      state.textContent = messages[button.dataset.memoryAction];
      state.classList.remove("is-updated");
      void state.offsetWidth;
      state.classList.add("is-updated");
    });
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
    document.getElementById("encapsulation-quiz-announcement").textContent = "Browser storage is unavailable; your progress will remain only for this visit.";
  }
})();
