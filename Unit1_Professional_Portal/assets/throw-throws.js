(() => {
  const quizKey = "java-throw-throws-quizzes-v1";
  const predictionKey = "java-throw-throws-predictions-v1";
  const decisionKey = "java-throw-throws-decisions-v1";
  const quizDone = new Set();
  const predictionDone = new Set();
  const decisionDone = new Set();
  let slideIndex = 0;
  let storageAvailable = true;

  const quizzes = [
    { prompt: "What does the throw keyword do?", choices: ["Raises a Throwable object", "Declares a method contract", "Catches an exception", "Closes resources"], answer: "Raises a Throwable object", explanation: "throw is an executable statement that raises one Throwable object." },
    { prompt: "Where does throws appear?", choices: ["In a method or constructor declaration", "Inside a catch block", "After a return statement", "In a package declaration"], answer: "In a method or constructor declaration", explanation: "throws is part of the method/constructor signature." },
    { prompt: "How many objects does one throw statement raise?", choices: ["One", "A comma-separated list", "Zero", "Any number"], answer: "One", explanation: "The statement evaluates and throws one Throwable reference." },
    { prompt: "How are multiple exception types listed after throws?", choices: ["Comma-separated", "Pipe-separated", "Semicolon-separated", "As an array"], answer: "Comma-separated", explanation: "For example, `throws IOException, SQLException`." },
    { prompt: "Does throws handle an exception at runtime?", choices: ["No, it declares possible propagation", "Yes", "Only for checked exceptions", "It retries the method"], answer: "No, it declares the contract; runtime handling still needs a catch", explanation: "throws satisfies the compiler contract for checked exceptions but does not catch them." },
    { prompt: "What must happen to a checked exception explicitly thrown by a method?", choices: ["The method must catch it or declare it", "It is automatically ignored", "It must extend RuntimeException", "Only main may throw it"], answer: "The method must catch it or declare it", explanation: "Checked exception handling is enforced at compile time." },
    { prompt: "Which type is appropriate for a negative method argument?", choices: ["IllegalArgumentException", "OutOfMemoryError", "SQLException", "ThreadDeath"], answer: "IllegalArgumentException", explanation: "It is an unchecked exception commonly used for invalid preconditions." },
    { prompt: "Which exception is checked?", choices: ["IOException", "IllegalStateException", "NullPointerException", "NumberFormatException"], answer: "IOException", explanation: "IOException is checked and requires catch-or-declare." },
    { prompt: "What does a throw statement do to subsequent statements on the same path?", choices: ["They are not executed", "They run before the catch", "They run twice", "They are moved into finally"], answer: "They are not executed", explanation: "Control transfers to a compatible handler or propagates to a caller." },
    { prompt: "Can a method declare more than one checked exception?", choices: ["Yes", "No", "Only constructors", "Only abstract methods"], answer: "Yes", explanation: "List distinct types separated by commas." },
    { prompt: "Which custom exception parent makes the custom type checked?", choices: ["Exception", "RuntimeException", "Error", "Object"], answer: "Exception", explanation: "A direct or indirect Exception subtype that is not RuntimeException is checked." },
    { prompt: "Which custom exception parent makes it unchecked?", choices: ["RuntimeException", "IOException", "Exception", "Throwable"], answer: "RuntimeException", explanation: "RuntimeException and its subclasses are unchecked." },
    { prompt: "How should a lower-level exception be preserved when translating it?", choices: ["Pass it as the cause", "Discard it", "Put its stack trace in the public response", "Return null"], answer: "Pass it as the cause", explanation: "The cause retains diagnostic context while the new type communicates higher-level meaning." },
    { prompt: "Can throws list an unchecked exception?", choices: ["Yes, but it is not required for compiler checking", "No", "Only in Java 17", "Only for constructors"], answer: "Yes, but it is not required for compiler checking", explanation: "Unchecked exceptions may be documented in throws clauses but are not subject to catch-or-declare." },
    { prompt: "What happens if no handler catches a thrown exception?", choices: ["It propagates up the call stack", "The compiler catches it", "The method returns zero", "It becomes checked"], answer: "It propagates up the call stack", explanation: "Runtime handler search moves through callers until a match or uncaught boundary." },
    { prompt: "Should you use `throw new Exception(\"bad\")` for every business rule?", choices: ["No, prefer specific or domain types", "Yes, always", "Only in Spring", "Only for checked exceptions"], answer: "No, prefer specific or domain types", explanation: "Specific types let callers handle meaningful outcomes without a broad generic contract." },
    { prompt: "What is a common role of ResourceNotFoundException in a Spring API?", choices: ["Map an application lookup failure to a safe 404", "Restart the JVM", "Declare SQL syntax", "Close a file"], answer: "Map an application lookup failure to a safe 404", explanation: "A web boundary can map a domain/application type to an appropriate HTTP response." },
    { prompt: "Which statement about a custom exception message is best?", choices: ["Include useful context, but do not expose secrets", "Include passwords for debugging", "Always use an empty string", "Use stack trace text as the API response"], answer: "Include useful context, but do not expose secrets", explanation: "Messages should help diagnosis and user support without leaking sensitive information." },
    { prompt: "Should expected absence always be represented by an exception?", choices: ["No, use a normal result such as Optional when absence is routine", "Yes", "Only in databases", "Only with throws"], answer: "No, use a normal result such as Optional when absence is routine", explanation: "Exceptions are usually clearer for exceptional conditions, not ordinary alternatives." },
    { prompt: "What is the benefit of a custom domain exception?", choices: ["It gives callers a meaningful type to distinguish", "It suppresses all errors", "It prevents stack traces", "It is always faster"], answer: "It gives callers a meaningful type to distinguish", explanation: "A stable domain type can communicate intent at a boundary." },
    { prompt: "Which keyword belongs in this declaration: `void read() ___ IOException`?", choices: ["throws", "throw", "catch", "finally"], answer: "throws", explanation: "The signature declares a checked exception with throws." },
    { prompt: "Which keyword belongs in this statement: `___ new IOException()`?", choices: ["throw", "throws", "catch", "finally"], answer: "throw", explanation: "The statement raises the exception object." },
    { prompt: "Does declaring `throws IOException` guarantee IOException will be thrown?", choices: ["No", "Yes, every call throws", "Only if caller catches", "It means the method is abstract"], answer: "No", explanation: "It declares a possibility/contract, not a guarantee of failure." },
    { prompt: "Where should infrastructure-specific exceptions usually be translated?", choices: ["At an abstraction boundary where application meaning is added", "In every method", "In the CSS", "Only in main"], answer: "At an abstraction boundary where application meaning is added", explanation: "Translate when it prevents implementation details from leaking and preserves the cause." },
    { prompt: "What is the best response when a service cannot recover from an exception?", choices: ["Propagate or translate it with cause preserved", "Swallow it", "Return fake success", "Catch Throwable and ignore it"], answer: "Propagate or translate it with cause preserved", explanation: "Let the layer with the right context decide how to respond." }
  ];

  const scenarios = [
    { title: "Banking", problem: "A withdrawal exceeds the account's available funds.", answer: "Throw an application-owned InsufficientBalanceException if callers need a distinct business outcome; never mutate the balance before validating." },
    { title: "Hospital", problem: "A patient lookup returns no record.", answer: "Use PatientNotFoundException at a domain boundary or an Optional/result when absence is a normal search outcome; protect patient details." },
    { title: "ATM", problem: "The account identifier is malformed or the account is unavailable.", answer: "Reject malformed input with a precise argument/validation failure; distinguish missing account from a ledger outage." },
    { title: "Airline reservation", problem: "Another request reserved the selected seat first.", answer: "Represent the conflict with SeatUnavailableException or a domain result, then map it to a safe conflict response." },
    { title: "Student management", problem: "Enrollment violates age or prerequisite rules.", answer: "Throw a validation/domain exception with a stable code and caller-safe message; keep detailed diagnostics separate." },
    { title: "E-commerce", problem: "Requested inventory is no longer available at checkout.", answer: "Use InventoryUnavailableException for a meaningful domain outcome; do not make a payment or return false success." }
  ];

  const predictions = [
    { title: "Invalid age thrown", code: "static void validate(int age) { if (age < 18) throw new IllegalArgumentException(\"age\"); }\nvalidate(10);", answer: "C", explanation: "IllegalArgumentException is thrown at runtime; without a matching catch it propagates." },
    { title: "Catch the thrown type", code: "try { throw new IllegalArgumentException(\"bad\"); }\ncatch (IllegalArgumentException e) { System.out.print(\"handled\"); }", answer: "A", explanation: "The matching catch prints handled." },
    { title: "Checked throw without declaration", code: "static void read() { throw new java.io.IOException(); }", answer: "B", explanation: "IOException is checked; the method must catch or declare it." },
    { title: "Checked throw declared", code: "static void read() throws java.io.IOException { throw new java.io.IOException(); }\ntry { read(); } catch (java.io.IOException e) { System.out.print(\"ok\"); }", answer: "A", explanation: "The method declares the checked exception and the caller catches it." },
    { title: "Throws does not throw", code: "static void work() throws java.io.IOException { System.out.print(\"work\"); }\nwork();", answer: "A", explanation: "The declaration permits an IOException but does not guarantee one; it prints work." },
    { title: "Multiple checked declarations", code: "static void run() throws java.io.IOException, java.sql.SQLException { }\ntry { run(); } catch (java.io.IOException | java.sql.SQLException e) { }", answer: "A", explanation: "It compiles; the unrelated checked types are declared and handled with multi-catch." },
    { title: "Wrong catch type", code: "try { throw new IllegalArgumentException(); }\ncatch (java.io.IOException e) { }", answer: "C", explanation: "The IOException catch does not match; the unchecked argument exception propagates." },
    { title: "Throw null", code: "try { throw null; }\ncatch (NullPointerException e) { System.out.print(\"caught\"); }", answer: "A", explanation: "Throwing a null reference causes NullPointerException, which is caught." },
    { title: "Custom checked exception missing throws", code: "class InvalidAgeException extends Exception { }\nstatic void check(int age) { if (age < 18) throw new InvalidAgeException(); }", answer: "B", explanation: "The checked custom exception must be caught or declared by check." },
    { title: "Custom unchecked exception", code: "class InvalidAgeException extends RuntimeException { }\nstatic void check(int age) { if (age < 18) throw new InvalidAgeException(); }", answer: "A", explanation: "It compiles without a throws declaration because the custom type is unchecked." },
    { title: "Declaration without handling", code: "static void load() throws java.io.IOException { }\nstatic void caller() { load(); }", answer: "B", explanation: "caller must catch IOException or declare it, even when load's body currently does not throw." },
    { title: "Declare unchecked exception", code: "static void check() throws IllegalStateException { throw new IllegalStateException(); }\ntry { check(); } catch (IllegalStateException e) { System.out.print(\"caught\"); }", answer: "A", explanation: "It compiles and prints caught; declaring an unchecked type is allowed but not required." },
    { title: "Statements after throw", code: "throw new IllegalStateException();\nSystem.out.print(\"after\");", answer: "B", explanation: "The statement after an unconditional throw is unreachable, so compilation fails." },
    { title: "Throw and finally", code: "try { throw new IllegalArgumentException(); }\nfinally { System.out.print(\"cleanup\"); }", answer: "C", explanation: "It prints cleanup, then the uncaught IllegalArgumentException propagates." },
    { title: "Specific custom type catch", code: "class Missing extends RuntimeException { }\ntry { throw new Missing(); } catch (Missing e) { System.out.print(\"M\"); }", answer: "A", explanation: "The matching custom catch prints M." },
    { title: "Catch superclass", code: "try { throw new IllegalArgumentException(); }\ncatch (RuntimeException e) { System.out.print(\"parent\"); }", answer: "A", explanation: "IllegalArgumentException is a RuntimeException subtype, so the parent catch handles it." },
    { title: "Multi-catch parent and child", code: "try { throw new java.io.IOException(); }\ncatch (java.io.IOException | java.io.FileNotFoundException e) { }", answer: "B", explanation: "Compile-time error: FileNotFoundException is a subtype of IOException." },
    { title: "Multi-catch unrelated types", code: "try { throw new java.io.IOException(); }\ncatch (java.io.IOException | java.sql.SQLException e) { System.out.print(\"handled\"); }", answer: "A", explanation: "The checked alternatives are unrelated and the handler prints handled." },
    { title: "Cause preserved", code: "try { throw new IllegalStateException(\"domain\", new java.io.IOException(\"root\")); }\ncatch (IllegalStateException e) { System.out.print(e.getCause().getMessage()); }", answer: "A", explanation: "It prints root; the wrapped cause remains available." },
    { title: "Exception propagates", code: "static void inner() { throw new IllegalArgumentException(\"x\"); }\nstatic void outer() { inner(); }\ntry { outer(); } catch (RuntimeException e) { System.out.print(\"top\"); }", answer: "A", explanation: "The runtime exception propagates through outer to the catch, which prints top." }
  ];

  const decisions = [
    { prompt: "A public method receives a negative quantity that violates its documented precondition.", answer: "Throw RuntimeException", reason: "IllegalArgumentException is unchecked and clearly signals invalid caller input." },
    { prompt: "A file-reading method cannot choose a fallback path; its caller may recover.", answer: "Declare throws", reason: "Declare IOException so the caller can catch or propagate the checked I/O failure." },
    { prompt: "Withdrawal exceeds balance and callers distinguish this domain outcome from other failures.", answer: "Create Custom Exception", reason: "A named InsufficientBalanceException provides stable business meaning." },
    { prompt: "A method receives a null required argument and the documented precondition is violated.", answer: "Throw RuntimeException", reason: "Use Objects.requireNonNull or a clear unchecked argument-validation failure." },
    { prompt: "A JDBC adapter cannot recover from SQLException and a higher layer can choose policy.", answer: "Declare throws", reason: "Propagate the checked SQL failure or translate it at the data boundary with cause preserved." },
    { prompt: "A student violates a named enrollment rule that the UI maps to a field-level validation response.", answer: "Create Custom Exception", reason: "A domain validation type or result with a stable code communicates the rule failure." },
    { prompt: "The implementation intentionally cannot support a mutating operation on a read-only view.", answer: "Throw RuntimeException", reason: "UnsupportedOperationException is an unchecked signal for intentionally unsupported behavior." },
    { prompt: "A method is called before the object reaches the state required for that operation.", answer: "Throw RuntimeException", reason: "IllegalStateException communicates a violated state precondition." },
    { prompt: "Two unrelated clients need a stable, specifically named seat-conflict outcome.", answer: "Create Custom Exception", reason: "SeatUnavailableException gives the callers a useful domain distinction." },
    { prompt: "Reflection Class.forName may fail and this layer cannot recover.", answer: "Declare throws", reason: "ClassNotFoundException is checked; declare it or translate it where the configuration boundary adds meaning." },
    { prompt: "A reusable API wants to declare `throws Exception` for every possible problem.", answer: "Create Custom Exception", reason: "Prefer narrow, meaningful types; a generic Exception contract makes caller decisions difficult." },
    { prompt: "An authenticated user lacks a required permission and the API needs a distinct authorization outcome.", answer: "Create Custom Exception", reason: "A domain/security-specific type can be mapped to a safe 403 at the boundary." },
    { prompt: "An age value is below the public method's documented minimum.", answer: "Throw RuntimeException", reason: "IllegalArgumentException is appropriate for a direct precondition violation." },
    { prompt: "A network method declares SocketTimeoutException and the service layer may retry safely.", answer: "Declare throws", reason: "Propagate the checked I/O contract so a caller with retry context can decide." },
    { prompt: "An order identifier is syntactically valid but no matching order exists; callers need a not-found mapping.", answer: "Create Custom Exception", reason: "OrderNotFoundException carries domain meaning for an API boundary." },
    { prompt: "A parser unexpectedly receives a null caused by an internal bug.", answer: "Throw RuntimeException", reason: "Fix the invariant and guard the boundary; do not add a generic checked exception to hide a programming defect." },
    { prompt: "A payment failure needs a stable error code and a safe message distinct from a network outage.", answer: "Create Custom Exception", reason: "InvalidPaymentException or an explicit result can preserve the business distinction." },
    { prompt: "A method calls a checked API whose recovery belongs to its caller.", answer: "Declare throws", reason: "Use a specific checked declaration to transfer handling responsibility." },
    { prompt: "The implementation must signal a required method is unsupported by this immutable adapter.", answer: "Throw RuntimeException", reason: "Use UnsupportedOperationException rather than generic Exception." },
    { prompt: "A repository's SQLException should become an application-owned persistence failure while retaining the cause.", answer: "Create Custom Exception", reason: "Translate at the repository boundary into a specific application type and keep SQLException as the cause." }
  ];

  const debugging = [
    { title: "Checked IOException without declaration", code: "void read() { throw new IOException(\"missing\"); }", issue: "IOException is checked; read neither catches nor declares it.", fix: "Add `throws IOException` or catch it where recovery is possible." },
    { title: "Using throws as a statement", code: "throws new IOException();", issue: "throws belongs in a method/constructor declaration; it cannot raise an object.", fix: "Use `throw new IOException();` inside a body." },
    { title: "Using throw in a signature", code: "void read() throw IOException { }", issue: "A method signature uses the plural keyword throws.", fix: "Write `void read() throws IOException`." },
    { title: "Throwing a non-Throwable", code: "throw \"invalid\";", issue: "A String does not extend Throwable and cannot be thrown.", fix: "Throw an Exception/Error object such as IllegalArgumentException." },
    { title: "Generic exception for bad input", code: "if (age < 0) throw new Exception(\"age\");", issue: "Generic checked Exception obscures the contract and forces callers to handle broadly.", fix: "Use IllegalArgumentException or a meaningful domain validation type." },
    { title: "Throw without cause", code: "catch (SQLException e) { throw new RuntimeException(\"DB failed\"); }", issue: "The original database cause and diagnostic stack are discarded.", fix: "Wrap with cause: `throw new DataAccessFailure(\"...\", e);`." },
    { title: "Missing custom checked declaration", code: "class InvalidAge extends Exception { }\nvoid validate(int age) { if (age < 18) throw new InvalidAge(); }", issue: "The custom type extends Exception and is therefore checked.", fix: "Declare `throws InvalidAge` or catch it." },
    { title: "Catch does not match thrown subtype", code: "try { throw new IllegalArgumentException(); } catch (IOException e) { }", issue: "IOException is unrelated to IllegalArgumentException, so the thrown exception is not handled.", fix: "Catch IllegalArgumentException or an applicable supertype such as RuntimeException." },
    { title: "Wrong multiple declaration separator", code: "void read() throws IOException | SQLException { }", issue: "The throws clause separates declared types with commas, not multi-catch pipes.", fix: "Use `throws IOException, SQLException`." },
    { title: "Overly broad API declaration", code: "void load() throws Exception { ... }", issue: "A broad declaration hides which failures callers should expect and burdens every caller.", fix: "Declare the narrow checked types or translate at a meaningful boundary." },
    { title: "Swallowed error", code: "try { save(); } catch (Exception ignored) { }", issue: "Failure disappears and callers may assume save succeeded.", fix: "Recover, return an explicit failure, or propagate with useful context." },
    { title: "Wrong exception parent", code: "class InvalidAmount extends Error { }", issue: "A routine business validation failure should not extend Error.", fix: "Use IllegalArgumentException or an application exception extending Exception/RuntimeException." },
    { title: "Throw after success", code: "save();\nthrow new RuntimeException(\"save failed\");", issue: "The code reports failure after a successful operation, misleading the caller.", fix: "Throw only when the operation actually cannot satisfy its contract." },
    { title: "Stack trace leaked to user", code: "return exception.getStackTrace().toString();", issue: "Internal implementation details may leak and toString is not a useful stack trace rendering.", fix: "Return a safe message and correlation ID; log sanitized details internally." },
    { title: "Business outcome modeled as generic error", code: "throw new Exception(\"seat unavailable\");", issue: "Callers cannot distinguish a seat conflict from an infrastructure failure.", fix: "Use SeatUnavailableException or a domain result with a stable error code." },
    { title: "Checked exception not propagated", code: "void load() { readFile(); } // readFile throws IOException", issue: "The checked failure is neither caught nor declared.", fix: "Catch IOException or declare it in load's throws clause." },
    { title: "Misuse RuntimeException for a recoverable API failure", code: "void readConfig() { throw new RuntimeException(\"file missing\"); }", issue: "The type hides a known checked I/O failure from callers who may recover.", fix: "Declare IOException or translate it intentionally with the cause preserved." },
    { title: "Cause lost during translation", code: "catch (IOException e) { throw new ResourceFailure(e.getMessage()); }", issue: "Only the message is copied; the original cause and stack are lost.", fix: "Add a constructor accepting Throwable and pass `e` as cause." },
    { title: "Throwing null", code: "throw null;", issue: "At runtime this throws NullPointerException, not a useful domain failure.", fix: "Construct and throw a specific non-null exception object." },
    { title: "Throwing after catch accidentally", code: "try { work(); } catch (IOException e) { log(e); }\nthrow e;", issue: "The catch variable is out of scope after the catch and the failure was already swallowed there.", fix: "Rethrow inside the catch (`throw e;`) or declare a meaningful variable/propagation contract." }
  ];

  const slides = [
    { title: "Why Exceptions Need Propagation", explain: "A lower layer may detect a failure while a higher layer has enough context to choose a response.", code: "repository → service → API boundary", diagram: "source → caller → handler", real: "Map a data failure without leaking SQL details.", tip: "Propagate deliberately, not silently." },
    { title: "Understanding throw", explain: "throw raises one Throwable object and transfers control from that execution path.", code: "throw new IllegalArgumentException(\"age\");", diagram: "condition → exception object → handler", real: "Reject an invalid age before enrollment.", tip: "throw is inside a body." },
    { title: "Throwing Runtime Exceptions", explain: "Unchecked types often represent invalid arguments, invalid state, or unsupported operations.", code: "throw new IllegalStateException(\"closed\");", diagram: "bad precondition → unchecked signal", real: "Reject a withdrawal on a closed account.", tip: "Do not deliberately throw NullPointerException for business rules." },
    { title: "Business Validation", explain: "Named failures can preserve domain invariants and help callers distinguish business outcomes.", code: "throw new InsufficientBalanceException(...);", diagram: "validate → reject or update", real: "Decline an overdraft without changing balance.", tip: "A normal domain alternative may be better as a result type." },
    { title: "Understanding throws", explain: "throws declares checked failures that may leave a method; it does not catch or create an exception.", code: "String read() throws IOException", diagram: "signature → caller responsibility", real: "A caller chooses a fallback file.", tip: "throws is in the declaration." },
    { title: "Exception Propagation", explain: "Checked declarations travel outward at compile time; the actual exception object travels up the call stack at runtime.", code: "A → B → C; C throws", diagram: "C throws → B unwinds → A handles", real: "Let an API boundary map a repository failure.", tip: "These are related but distinct flows." },
    { title: "Custom Exceptions", explain: "Create an application-owned exception when stable domain meaning helps callers respond.", code: "class OrderNotFoundException extends RuntimeException", diagram: "Throwable → Exception family → domain type", real: "Map a missing order to a safe not-found response.", tip: "Choose checked or unchecked based on caller contract." },
    { title: "Spring Boot Usage", explain: "Service/domain code expresses failure; ControllerAdvice maps it to a safe HTTP response.", code: "@ExceptionHandler(OrderNotFoundException.class)", diagram: "service → advice → HTTP", real: "Return a 404 without exposing a stack trace.", tip: "Do not put HTTP concerns in the domain exception." },
    { title: "Enterprise Exception Design", explain: "Translate at architectural boundaries, preserve causes, and keep error codes stable.", code: "DataAccessFailure(\"...\", cause)", diagram: "infrastructure → adapter → domain → API", real: "Separate database outages from business declines.", tip: "Log once at the boundary with context." },
    { title: "Best Practices", explain: "Use precise types, useful safe messages, and declarations that reflect the actual contract.", code: "specific exception + preserved cause", diagram: "meaningful? → throw / declare / result", real: "Keep both customers and operators informed.", tip: "Avoid generic Exception and fake success." }
  ];

  const interviews = [
    { q: "What does throw do?", a: "It is a statement that explicitly raises one Throwable object from the current execution path. Control transfers to a matching handler or propagates.", follow: "What type can be thrown?", trap: "It does not declare a method contract." },
    { q: "What does throws do?", a: "It declares in a method or constructor signature that checked exception types may propagate to callers.", follow: "Does it catch the exception?", trap: "No; it is a compile-time contract, not runtime handling." },
    { q: "Difference between throw and throws?", a: "throw raises one object inside a body; throws lists one or more exception types in a declaration and transfers responsibility to callers.", follow: "How are multiple types separated?", trap: "Comma in throws declaration; pipe is multi-catch syntax." },
    { q: "Can we throw checked exceptions?", a: "Yes. The method must catch them or declare them with throws, and callers must continue the responsibility chain.", follow: "What if the caller also cannot handle it?", trap: "It can declare the type onward; propagation eventually needs a handler at runtime." },
    { q: "Can a method declare multiple exceptions?", a: "Yes. Use a comma-separated list such as `throws IOException, SQLException`.", follow: "Can those be caught with one multi-catch?", trap: "Only if the alternatives are unrelated types." },
    { q: "When would you create a custom exception?", a: "When a stable domain failure needs a distinct type or metadata that helps callers make decisions; otherwise prefer standard types or a result.", follow: "Checked or unchecked?", trap: "Choose based on caller recovery contract, not style alone." },
    { q: "How does checked exception propagation work?", a: "Each caller either catches the checked type or declares it onward; at runtime the thrown object travels up frames until a matching handler is found.", follow: "Is the compile-time declaration the handler?", trap: "No; compiler contract and runtime handler search are separate." },
    { q: "Should invalid arguments use checked exceptions?", a: "Usually no; IllegalArgumentException is a standard unchecked signal for violated preconditions.", follow: "What about domain validation?", trap: "Some expected business outcomes are clearer as result values." },
    { q: "How do you preserve a cause?", a: "Create a higher-level exception with the original throwable as its cause, such as `new DataAccessFailure(message, cause)`.", follow: "Why preserve it?", trap: "Copying only the message loses the original stack and diagnostic type." },
    { q: "How do throw and throws fit in Spring Boot?", a: "A service may throw an application/domain exception; ControllerAdvice maps known types to safe HTTP status and response details.", follow: "Should the exception contain an HTTP status?", trap: "Keep HTTP coupling at the web boundary unless the architecture explicitly chooses otherwise." },
    { q: "What is a good checked-exception trade-off?", a: "Use checked types when callers can reasonably recover and the obligation improves the API; avoid broad declarations that create boilerplate without actionable decisions.", follow: "Give a common checked example.", trap: "Checked does not mean more severe." },
    { q: "How should exception messages be designed?", a: "Include concise, actionable context and stable codes where useful, but never expose secrets or raw infrastructure details to users.", follow: "Where should stack traces go?", trap: "Protected logs/telemetry, not public API bodies." }
  ];

  function makeExample(name, body) {
    return `public class ${name} {\n${body.trim().split("\n").map(line => `    ${line}`).join("\n")}\n}`;
  }

  const examples = [
    { title: "Basic throw", name: "BasicThrowExample", code: makeExample("BasicThrowExample", `static void run() { throw new IllegalStateException("demo"); }
public static void main(String[] args) {
    try { run(); }
    catch (IllegalStateException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "IllegalArgumentException", name: "IllegalArgumentThrowExample", code: makeExample("IllegalArgumentThrowExample", `static void setAge(int age) {
    if (age < 0) throw new IllegalArgumentException("age cannot be negative");
}
public static void main(String[] args) {
    try { setAge(-1); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "ArithmeticException", name: "ArithmeticThrowExample", code: makeExample("ArithmeticThrowExample", `static int divide(int value, int divisor) {
    if (divisor == 0) throw new ArithmeticException("divisor cannot be zero");
    return value / divisor;
}
public static void main(String[] args) {
    try { System.out.println(divide(10, 0)); }
    catch (ArithmeticException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "RuntimeException", name: "RuntimeExceptionThrowExample", code: makeExample("RuntimeExceptionThrowExample", `static void requireOpen(boolean open) {
    if (!open) throw new RuntimeException("resource is closed");
}
public static void main(String[] args) {
    try { requireOpen(false); }
    catch (RuntimeException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Validation example", name: "ValidationThrowExample", code: makeExample("ValidationThrowExample", `static int percentage(int value) {
    if (value < 0 || value > 100) throw new IllegalArgumentException("percentage must be 0..100");
    return value;
}
public static void main(String[] args) {
    try { System.out.println(percentage(85)); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Student validation", name: "StudentValidationExample", code: makeExample("StudentValidationExample", `static String enroll(int age) {
    if (age < 16) throw new IllegalArgumentException("minimum enrollment age is 16");
    return "enrolled";
}
public static void main(String[] args) {
    try { System.out.println(enroll(18)); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Banking validation", name: "BankingValidationExample", code: makeExample("BankingValidationExample", `static final class InsufficientBalanceException extends RuntimeException {
    InsufficientBalanceException(int balance, int amount) { super("balance=" + balance + ", requested=" + amount); }
}
static int withdraw(int balance, int amount) {
    if (amount > balance) throw new InsufficientBalanceException(balance, amount);
    return balance - amount;
}
public static void main(String[] args) {
    try { System.out.println(withdraw(1000, 50000)); }
    catch (InsufficientBalanceException error) { System.out.println("declined: " + error.getMessage()); }
}`) },
    { title: "ATM validation", name: "AtmValidationThrowExample", code: makeExample("AtmValidationThrowExample", `static int withdraw(int balance, int amount) {
    if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
    if (amount > balance) throw new IllegalStateException("insufficient funds");
    return balance - amount;
}
public static void main(String[] args) {
    try { System.out.println(withdraw(500, 700)); }
    catch (IllegalArgumentException | IllegalStateException error) { System.out.println("declined: " + error.getMessage()); }
}`) },
    { title: "throws declaration", name: "ThrowsDeclarationExample", code: makeExample("ThrowsDeclarationExample", `static String read() throws java.io.IOException {
    throw new java.io.IOException("source unavailable");
}
public static void main(String[] args) {
    try { System.out.println(read()); }
    catch (java.io.IOException error) { System.out.println("read handled"); }
}`) },
    { title: "IOException propagation", name: "IOExceptionThrowsExample", code: makeExample("IOExceptionThrowsExample", `static String read(java.nio.file.Path path) throws java.io.IOException {
    return java.nio.file.Files.readString(path);
}
public static void main(String[] args) {
    try { System.out.println(read(java.nio.file.Path.of("/__missing__/data.txt"))); }
    catch (java.io.IOException error) { System.out.println("file unavailable"); }
}`) },
    { title: "SQLException propagation", name: "SQLExceptionThrowsExample", code: makeExample("SQLExceptionThrowsExample", `static void query() throws java.sql.SQLException {
    throw new java.sql.SQLException("database offline");
}
public static void main(String[] args) {
    try { query(); }
    catch (java.sql.SQLException error) { System.out.println("query failed"); }
}`) },
    { title: "Multiple exception declaration", name: "MultiThrowsExample", code: makeExample("MultiThrowsExample", `static void importData(boolean fileError) throws java.io.IOException, java.sql.SQLException {
    if (fileError) throw new java.io.IOException("file");
    throw new java.sql.SQLException("database");
}
public static void main(String[] args) {
    try { importData(false); }
    catch (java.io.IOException | java.sql.SQLException error) { System.out.println(error.getClass().getSimpleName()); }
}`) },
    { title: "Checked propagation", name: "CheckedPropagationExample", code: makeExample("CheckedPropagationExample", `static void third() throws java.io.IOException { throw new java.io.IOException("read failed"); }
static void second() throws java.io.IOException { third(); }
static void first() throws java.io.IOException { second(); }
public static void main(String[] args) {
    try { first(); }
    catch (java.io.IOException error) { System.out.println("handled at entry point"); }
}`) },
    { title: "Multi-level call stack", name: "MultiLevelCallStackExample", code: makeExample("MultiLevelCallStackExample", `static void repository() throws java.io.IOException { throw new java.io.IOException("disk offline"); }
static void service() throws java.io.IOException { repository(); }
static void controller() throws java.io.IOException { service(); }
public static void main(String[] args) {
    try { controller(); }
    catch (java.io.IOException error) { System.out.println("boundary handled: " + error.getMessage()); }
}`) },
    { title: "Custom exception", name: "CustomExceptionExample", code: makeExample("CustomExceptionExample", `static final class OrderNotFoundException extends RuntimeException {
    OrderNotFoundException(long id) { super("order not found: " + id); }
}
static String find(long id) {
    if (id != 7) throw new OrderNotFoundException(id);
    return "order-7";
}
public static void main(String[] args) {
    try { System.out.println(find(8)); }
    catch (OrderNotFoundException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "InvalidAgeException", name: "InvalidAgeExceptionExample", code: makeExample("InvalidAgeExceptionExample", `static final class InvalidAgeException extends Exception {
    InvalidAgeException(int age) { super("age " + age + " is below minimum"); }
}
static void validate(int age) throws InvalidAgeException {
    if (age < 18) throw new InvalidAgeException(age);
}
public static void main(String[] args) {
    try { validate(15); }
    catch (InvalidAgeException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "InsufficientBalanceException", name: "InsufficientBalanceExceptionExample", code: makeExample("InsufficientBalanceExceptionExample", `static final class InsufficientBalanceException extends Exception {
    InsufficientBalanceException(int available, int requested) { super("available=" + available + ", requested=" + requested); }
}
static int withdraw(int balance, int amount) throws InsufficientBalanceException {
    if (amount > balance) throw new InsufficientBalanceException(balance, amount);
    return balance - amount;
}
public static void main(String[] args) {
    try { System.out.println(withdraw(200, 300)); }
    catch (InsufficientBalanceException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "ProductNotFoundException", name: "ProductNotFoundExceptionExample", code: makeExample("ProductNotFoundExceptionExample", `static final class ProductNotFoundException extends RuntimeException {
    ProductNotFoundException(String sku) { super("product not found: " + sku); }
}
static String find(String sku) {
    if (!"P-1".equals(sku)) throw new ProductNotFoundException(sku);
    return "Notebook";
}
public static void main(String[] args) {
    try { System.out.println(find("P-9")); }
    catch (ProductNotFoundException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Airline booking", name: "AirlineBookingExample", code: makeExample("AirlineBookingExample", `static final class SeatUnavailableException extends RuntimeException {
    SeatUnavailableException(String seat) { super("seat unavailable: " + seat); }
}
static String reserve(String seat, boolean available) {
    if (!available) throw new SeatUnavailableException(seat);
    return "reserved " + seat;
}
public static void main(String[] args) {
    try { System.out.println(reserve("12A", false)); }
    catch (SeatUnavailableException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Ticket reservation", name: "TicketReservationExample", code: makeExample("TicketReservationExample", `static final class SeatUnavailableException extends Exception {
    SeatUnavailableException(String seat) { super("seat " + seat + " was already booked"); }
}
static void reserve(String seat) throws SeatUnavailableException {
    if (seat.equals("B4")) throw new SeatUnavailableException(seat);
}
public static void main(String[] args) {
    try { reserve("B4"); }
    catch (SeatUnavailableException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "JDBC exception example (standalone)", name: "JdbcThrowsExample", code: makeExample("JdbcThrowsExample", `static void executeQuery() throws java.sql.SQLException {
    throw new java.sql.SQLException("simulated connection failure", "08001");
}
public static void main(String[] args) {
    try { executeQuery(); }
    catch (java.sql.SQLException error) { System.out.println("SQLState=" + error.getSQLState()); }
}`) },
    { title: "File handling", name: "FileHandlingThrowsExample", code: makeExample("FileHandlingThrowsExample", `static String firstLine() throws java.io.IOException {
    try (var reader = new java.io.BufferedReader(new java.io.StringReader("first\\nsecond"))) {
        return reader.readLine();
    }
}
public static void main(String[] args) {
    try { System.out.println(firstLine()); }
    catch (java.io.IOException error) { System.out.println("read failed"); }
}`) },
    { title: "API integration failure", name: "ApiIntegrationThrowsExample", code: makeExample("ApiIntegrationThrowsExample", `static String callService() throws java.io.IOException {
    throw new java.io.IOException("simulated upstream failure");
}
public static void main(String[] args) {
    try { System.out.println(callService()); }
    catch (java.io.IOException error) { System.out.println("upstream unavailable; request id=R-42"); }
}`) },
    { title: "Network timeout", name: "NetworkThrowsExample", code: makeExample("NetworkThrowsExample", `static void request() throws java.net.SocketTimeoutException {
    throw new java.net.SocketTimeoutException("deadline exceeded");
}
public static void main(String[] args) {
    try { request(); }
    catch (java.net.SocketTimeoutException error) { System.out.println("timeout; retry policy decides"); }
}`) },
    { title: "Spring controller analogue", name: "SpringControllerAnalogueExample", code: makeExample("SpringControllerAnalogueExample", `static String map(RuntimeException error) {
    if (error instanceof java.util.NoSuchElementException) return "404 Not Found";
    if (error instanceof IllegalArgumentException) return "400 Bad Request";
    return "500 Internal Server Error";
}
public static void main(String[] args) {
    System.out.println(map(new java.util.NoSuchElementException("missing")));
}`) },
    { title: "Spring service analogue", name: "SpringServiceAnalogueExample", code: makeExample("SpringServiceAnalogueExample", `static final class UserAlreadyExistsException extends RuntimeException {
    UserAlreadyExistsException(String email) { super("user already exists: " + email); }
}
static void register(String email, boolean exists) {
    if (exists) throw new UserAlreadyExistsException(email);
}
public static void main(String[] args) {
    try { register("ada@example.test", true); }
    catch (UserAlreadyExistsException error) { System.out.println("registration rejected"); }
}`) },
    { title: "Global exception design analogue", name: "GlobalExceptionDesignExample", code: makeExample("GlobalExceptionDesignExample", `static final class ResourceNotFoundException extends RuntimeException {
    ResourceNotFoundException(String type, String id) { super(type + " not found: " + id); }
}
static String response(RuntimeException error) {
    if (error instanceof ResourceNotFoundException) return "404 RESOURCE_NOT_FOUND";
    return "500 INTERNAL_ERROR";
}
public static void main(String[] args) {
    System.out.println(response(new ResourceNotFoundException("order", "O-8")));
}`) },
    { title: "Optional integration", name: "OptionalExceptionExample", code: makeExample("OptionalExceptionExample", `static java.util.Optional<String> findUser(int id) {
    return id == 1 ? java.util.Optional.of("Ada") : java.util.Optional.empty();
}
public static void main(String[] args) {
    System.out.println(findUser(2).orElse("user not found"));
}`) },
    { title: "Logging example", name: "ThrowLoggingExample", code: makeExample("ThrowLoggingExample", `static void load() throws java.io.IOException { throw new java.io.IOException("storage offline"); }
public static void main(String[] args) {
    try { load(); }
    catch (java.io.IOException error) {
        System.out.println("request failed; cause=" + error.getClass().getSimpleName());
        System.out.println("correlationId=REQ-17");
    }
}`) },
    { title: "API error response", name: "ApiErrorResponseExample", code: makeExample("ApiErrorResponseExample", `record ApiError(String code, String message) {}
static ApiError map(RuntimeException error) {
    if (error instanceof IllegalArgumentException) return new ApiError("INVALID_INPUT", "Please check the request.");
    return new ApiError("INTERNAL_ERROR", "The request could not be completed.");
}
public static void main(String[] args) {
    ApiError body = map(new IllegalArgumentException("secret detail omitted"));
    System.out.println(body.code() + ": " + body.message());
}`) },
    { title: "Enterprise exception layer", name: "EnterpriseExceptionLayerExample", code: makeExample("EnterpriseExceptionLayerExample", `static final class DataAccessFailure extends RuntimeException {
    DataAccessFailure(String message, Throwable cause) { super(message, cause); }
}
static void repository() throws java.sql.SQLException { throw new java.sql.SQLException("vendor detail"); }
static void service() {
    try { repository(); }
    catch (java.sql.SQLException cause) { throw new DataAccessFailure("could not load order", cause); }
}
public static void main(String[] args) {
    try { service(); }
    catch (DataAccessFailure error) { System.out.println(error.getMessage() + "; cause=" + error.getCause().getClass().getSimpleName()); }
}`) },
    { title: "Validation framework analogue", name: "ValidationFrameworkExample", code: makeExample("ValidationFrameworkExample", `record Command(int quantity) {
    Command {
        if (quantity < 1 || quantity > 10) throw new IllegalArgumentException("quantity must be 1..10");
    }
}
public static void main(String[] args) {
    try { System.out.println(new Command(3)); }
    catch (IllegalArgumentException error) { System.out.println("validation rejected"); }
}`) },
    { title: "ResourceNotFoundException", name: "ResourceNotFoundExceptionExample", code: makeExample("ResourceNotFoundExceptionExample", `static final class ResourceNotFoundException extends RuntimeException {
    ResourceNotFoundException(String resource, String id) { super(resource + " not found: " + id); }
}
static String getOrder(String id) {
    if (!"O-1".equals(id)) throw new ResourceNotFoundException("order", id);
    return "O-1";
}
public static void main(String[] args) {
    try { System.out.println(getOrder("O-2")); }
    catch (ResourceNotFoundException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Complete banking workflow", name: "CompleteBankingExample", code: makeExample("CompleteBankingExample", `static final class InsufficientBalanceException extends Exception {
    InsufficientBalanceException(int available, int requested) { super("available=" + available + ", requested=" + requested); }
}
static final class Account {
    private int balance;
    Account(int balance) { this.balance = balance; }
    int withdraw(int amount) throws InsufficientBalanceException {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        if (amount > balance) throw new InsufficientBalanceException(balance, amount);
        balance -= amount;
        return balance;
    }
}
public static void main(String[] args) {
    Account account = new Account(1_000);
    try { System.out.println("remaining=" + account.withdraw(250)); }
    catch (IllegalArgumentException | InsufficientBalanceException error) { System.out.println("declined: " + error.getMessage()); }
}`) },
    { title: "Complete ATM simulation", name: "CompleteAtmSimulationExample", code: makeExample("CompleteAtmSimulationExample", `static final class AccountNotFoundException extends RuntimeException {
    AccountNotFoundException(String id) { super("account not found: " + id); }
}
static final class InsufficientBalanceException extends RuntimeException {
    InsufficientBalanceException() { super("insufficient balance"); }
}
static final class Account {
    private int balance;
    Account(int balance) { this.balance = balance; }
    int withdraw(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        if (amount > balance) throw new InsufficientBalanceException();
        balance -= amount;
        return balance;
    }
}
static Account lookup(String id) {
    if (!"A-17".equals(id)) throw new AccountNotFoundException(id);
    return new Account(8_000);
}
public static void main(String[] args) {
    try { System.out.println("approved; remaining=" + lookup("A-17").withdraw(2_000)); }
    catch (IllegalArgumentException | AccountNotFoundException | InsufficientBalanceException error) {
        System.out.println("declined: " + error.getMessage());
    }
}`) }
  ];

  const predictionChoices = [["A", "Prints output"], ["B", "Compile-time error"], ["C", "Runtime exception"]];
  const decisionChoices = ["Throw Exception", "Throw RuntimeException", "Declare throws", "Create Custom Exception"];

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function restore(key, target) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) saved.filter(value => typeof value === "string").forEach(value => target.add(value));
    } catch (error) {
      storageAvailable = false;
      console.warn(`Could not restore ${key}:`, error);
    }
  }

  function persist(key, target) {
    try {
      localStorage.setItem(key, JSON.stringify([...target]));
    } catch (error) {
      storageAvailable = false;
      console.warn(`Could not save ${key}:`, error);
    }
  }

  restore(quizKey, quizDone);
  restore(predictionKey, predictionDone);
  restore(decisionKey, decisionDone);

  function updateScore(message) {
    const score = quizDone.size;
    document.getElementById("throwthrows-quiz-score").textContent = `${score} / ${quizzes.length}`;
    document.getElementById("throwthrows-quiz-progress").value = score;
    document.getElementById("throwthrows-xp").textContent = `${score * 10 + predictionDone.size * 3 + decisionDone.size * 5} XP`;
    document.getElementById("throwthrows-challenge-count").textContent = `${decisionDone.size} / ${decisions.length} design decisions`;
    const announcement = document.getElementById("throwthrows-quiz-announcement");
    if (message) announcement.textContent = message;
    else if (!storageAvailable) announcement.textContent = "Progress is tracked for this visit, but browser storage is unavailable.";
    else if (score === quizzes.length) announcement.textContent = "All quiz checkpoints complete. Your progress is saved on this device.";
  }

  function renderScenarios() {
    const grid = document.getElementById("scenario-grid");
    scenarios.forEach((scenario, index) => {
      const detailsId = `throwthrows-scenario-${index + 1}`;
      const card = document.createElement("article");
      card.className = "scenario-card";
      card.innerHTML = `<h3>${escapeHtml(scenario.title)}</h3><p>${escapeHtml(scenario.problem)}</p><button class="reveal-button scenario-reveal" type="button" aria-expanded="false" aria-controls="${detailsId}">Reveal exception approach</button><div class="scenario-details" id="${detailsId}" hidden><p><strong>Recommended:</strong> ${escapeHtml(scenario.answer)}</p></div>`;
      grid.append(card);
    });
  }

  function renderExamples() {
    const list = document.getElementById("example-list");
    examples.forEach((example, index) => {
      const card = document.createElement("article");
      card.className = "throwthrows-example-card";
      card.innerHTML = `<div class="example-toolbar"><h3>${index + 1}. ${escapeHtml(example.title)}</h3><span class="example-label">Runnable · Java 17</span></div><button class="copy-code" type="button" data-copy-example="${index}">Copy code</button><pre><code class="language-java">${escapeHtml(example.code)}</code></pre>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderQuizzes() {
    const list = document.getElementById("quiz-list");
    quizzes.forEach((quiz, index) => {
      const done = quizDone.has(String(index));
      const card = document.createElement("article");
      card.className = `interactive-card quiz-question${done ? " is-correct" : ""}`;
      card.dataset.quizIndex = String(index);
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
        button.dataset.quizChoice = choice;
        button.textContent = choice;
        button.disabled = done;
        fieldset.append(button);
      });
      const feedback = document.createElement("p");
      feedback.className = `interactive-feedback${done ? " is-correct" : ""}`;
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      feedback.textContent = done ? `Correct. ${quiz.explanation}` : "Choose an answer.";
      card.append(heading, fieldset, feedback);
      list.append(card);
    });
  }

  function renderPredictions() {
    const list = document.getElementById("prediction-list");
    predictions.forEach((item, index) => {
      const done = predictionDone.has(String(index));
      const card = document.createElement("article");
      card.className = `interactive-card${done ? " is-correct" : ""}`;
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><p>What happens?</p><div class="prediction-options">${predictionChoices.map(([key, label]) => `<button type="button" data-prediction="${index}" data-answer="${key}" ${done ? "disabled" : ""}>${key}. ${escapeHtml(label)}</button>`).join("")}</div><p class="interactive-feedback${done ? " is-correct" : ""}" data-prediction-feedback="${index}" role="status" aria-live="polite">${done ? `Solved. ${escapeHtml(item.explanation)}` : "Choose a prediction."}</p>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderDecisions() {
    const list = document.getElementById("decision-list");
    decisions.forEach((item, index) => {
      const done = decisionDone.has(String(index));
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. Choose an exception design</h3><p>${escapeHtml(item.prompt)}</p><div class="decision-options">${decisionChoices.map(choice => `<button type="button" data-decision="${index}" data-answer="${choice}" ${done ? "disabled" : ""}>${escapeHtml(choice)}</button>`).join("")}</div><p class="interactive-feedback" data-decision-feedback="${index}" role="status" aria-live="polite">${done ? `Completed. ${escapeHtml(item.reason)}` : "Choose an approach to reveal the reasoning."}</p>`;
      list.append(card);
    });
  }

  function renderDebugging() {
    const list = document.getElementById("debug-list");
    debugging.forEach((item, index) => {
      const detailsId = `throwthrows-debug-${index + 1}`;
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
      const diagram = slide.diagram.split(/\s*(?:→|←|↑)\s*/).filter(Boolean).map((part, partIndex) =>
        (partIndex ? '<span class="slide-diagram-arrow" aria-hidden="true">→</span>' : "") +
        `<span class="slide-diagram-node">${escapeHtml(part)}</span>`
      ).join("");
      article.className = `slide${index === 0 ? " active" : ""}`;
      article.id = `throwthrows-slide-${index + 1}`;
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

  function showSlide(index) {
    slideIndex = (index + slides.length) % slides.length;
    document.querySelectorAll("#slide-container .slide").forEach((slide, itemIndex) => {
      slide.hidden = itemIndex !== slideIndex;
      slide.classList.toggle("active", itemIndex === slideIndex);
    });
    document.querySelectorAll("#slide-dots button").forEach((dot, itemIndex) => {
      dot.setAttribute("aria-current", itemIndex === slideIndex ? "true" : "false");
    });
    document.getElementById("slide-counter").textContent = `Slide ${slideIndex + 1} of ${slides.length}`;
  }

  renderScenarios();
  renderExamples();
  renderQuizzes();
  renderPredictions();
  renderDecisions();
  renderDebugging();
  renderSlides();
  renderInterviews();
  updateScore();

  document.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const quizButton = target.closest("[data-quiz-choice]");
    if (quizButton) {
      const card = quizButton.closest(".quiz-question");
      const index = Number(card?.dataset.quizIndex);
      const quiz = quizzes[index];
      if (!quiz || quizDone.has(String(index))) return;
      const feedback = card.querySelector(".interactive-feedback");
      if (quizButton.dataset.quizChoice === quiz.answer) {
        quizDone.add(String(index));
        persist(quizKey, quizDone);
        card.classList.add("is-correct");
        feedback.className = "interactive-feedback is-correct";
        feedback.textContent = `Correct! ${quiz.explanation}`;
        card.querySelectorAll("[data-quiz-choice]").forEach(button => { button.disabled = true; });
        updateScore(`Correct checkpoint ${quizDone.size} of ${quizzes.length}. ${quiz.explanation}`);
      } else {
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
        ? (revealButton.classList.contains("debug-reveal") ? "Reveal issue and fix" : "Reveal exception approach")
        : (revealButton.classList.contains("debug-reveal") ? "Hide issue and fix" : "Hide details");
      return;
    }

    const predictionButton = target.closest("[data-prediction]");
    if (predictionButton) {
      const index = Number(predictionButton.dataset.prediction);
      const item = predictions[index];
      if (!item || predictionDone.has(String(index))) return;
      const feedback = document.querySelector(`[data-prediction-feedback="${index}"]`);
      const card = predictionButton.closest(".interactive-card");
      if (predictionButton.dataset.answer === item.answer) {
        predictionDone.add(String(index));
        persist(predictionKey, predictionDone);
        feedback.textContent = `Correct! ${item.explanation}`;
        feedback.classList.add("is-correct");
        card.classList.add("is-correct");
        card.querySelectorAll("[data-prediction]").forEach(button => { button.disabled = true; });
        updateScore(`Prediction ${predictionDone.size} of ${predictions.length} solved. ${item.explanation}`);
      } else {
        feedback.textContent = `Not quite. Review the rule and try again. ${item.explanation}`;
        feedback.classList.add("is-incorrect");
      }
      return;
    }

    const decisionButton = target.closest("[data-decision]");
    if (decisionButton) {
      const index = Number(decisionButton.dataset.decision);
      const item = decisions[index];
      if (!item || decisionDone.has(String(index))) return;
      decisionDone.add(String(index));
      persist(decisionKey, decisionDone);
      const correct = decisionButton.dataset.answer === item.answer;
      const feedback = document.querySelector(`[data-decision-feedback="${index}"]`);
      feedback.textContent = `${correct ? "Good choice." : `Recommended: ${item.answer}.`} ${item.reason}`;
      feedback.classList.add(correct ? "is-correct" : "is-incorrect");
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

    const filterButton = target.closest("[data-compare-filter]");
    if (filterButton) {
      const kind = filterButton.dataset.compareFilter;
      document.querySelectorAll(".compare-filter").forEach(button => button.setAttribute("aria-pressed", String(button === filterButton)));
      document.querySelectorAll("#throw-comparison [data-kind]").forEach(cell => {
        cell.dataset.highlight = String(kind !== "all" && cell.dataset.kind === kind);
      });
    }
  });

  document.getElementById("propagation-run").addEventListener("click", () => {
    const stack = document.getElementById("propagation-stack");
    stack.classList.remove("is-unwinding");
    void stack.offsetWidth;
    stack.classList.add("is-unwinding");
    document.getElementById("propagation-result").textContent = "C throws IOException → C exits → B exits exceptionally → A handles it. The throws declarations make checked responsibility visible at compile time.";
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
    progressBar.style.width = `${scrollable > 0 ? Math.min(100, window.scrollY / scrollable * 100) : 0}%`;
  }
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();
})();
