(() => {
  const quizKey = "java-try-catch-finally-quizzes-v1";
  const predictionKey = "java-try-catch-finally-predictions-v1";
  const quizDone = new Set();
  const predictionDone = new Set();
  let slideIndex = 0;
  let storageAvailable = true;

  const quizzes = [
    { prompt: "What is the main purpose of a try block?", choices: ["Group code that may throw an exception", "Declare a class", "Always suppress errors", "Create a thread"], answer: "Group code that may throw an exception", explanation: "A focused try block marks statements whose exceptional outcomes need a response or cleanup." },
    { prompt: "When does a catch block execute?", choices: ["Whenever try completes normally", "When a matching exception is thrown", "Before the try block", "Only when finally is absent"], answer: "When a matching exception is thrown", explanation: "Catch clauses are tested for compatibility with the thrown exception type." },
    { prompt: "What does finally commonly contain?", choices: ["Resource cleanup or state restoration", "Every business rule", "Only return statements", "Class declarations"], answer: "Resource cleanup or state restoration", explanation: "Finally is for cleanup that should occur as control leaves the construct." },
    { prompt: "Can a try block have finally without catch?", choices: ["Yes", "No", "Only for RuntimeException", "Only in constructors"], answer: "Yes", explanation: "The exception propagates after finally runs." },
    { prompt: "What is the correct order for related catch types?", choices: ["Broad type before specific type", "Specific subtype before broader supertype", "Alphabetical order", "Order does not matter"], answer: "Specific subtype before broader supertype", explanation: "A broad handler first would make a later subtype handler unreachable." },
    { prompt: "What happens if no catch matches an exception in a method?", choices: ["It propagates to the caller after finally", "It is silently dropped", "The compiler retries", "The method returns null"], answer: "It propagates to the caller after finally", explanation: "The caller's frame is searched after the current method exits exceptionally." },
    { prompt: "When does finally usually run?", choices: ["On normal and exceptional exits from the try/catch", "Only after a catch", "Only if there is no exception", "Before the try"], answer: "On normal and exceptional exits from the try/catch", explanation: "It runs on ordinary Java control-flow exits, including returns and throws." },
    { prompt: "Can System.exit prevent finally from completing?", choices: ["Yes", "No, never", "Only if a catch block exists", "Only for checked exceptions"], answer: "Yes", explanation: "Forced process/JVM termination can prevent finally from running to completion." },
    { prompt: "What is wrong with returning from finally?", choices: ["It can suppress a pending return or exception", "It is always required", "It closes resources automatically", "It changes a checked exception to unchecked"], answer: "It can suppress a pending return or exception", explanation: "Avoid return or throw in finally because it obscures the original control-flow outcome." },
    { prompt: "Which construct is preferred for closing AutoCloseable resources?", choices: ["try-with-resources", "catch-all", "nested if statements", "return in finally"], answer: "try-with-resources", explanation: "The language closes resources automatically and preserves close failures as suppressed exceptions." },
    { prompt: "In what order are multiple try-with-resources resources closed?", choices: ["Reverse declaration order", "Declaration order", "Alphabetical order", "Random order"], answer: "Reverse declaration order", explanation: "Resources close in reverse order of initialization." },
    { prompt: "What happens to a close failure when the try body already threw?", choices: ["It is recorded as a suppressed exception", "It replaces the original exception always", "It is silently ignored", "It becomes an Error"], answer: "It is recorded as a suppressed exception", explanation: "The body exception remains primary; close failures can be inspected with getSuppressed()." },
    { prompt: "Does throws handle an exception?", choices: ["No, it declares possible propagation", "Yes, it catches the exception", "Only in finally", "Only for unchecked exceptions"], answer: "No, it declares possible propagation", explanation: "A handler must still be found at runtime." },
    { prompt: "Can a catch parameter catch subclasses of its declared type?", choices: ["Yes", "No", "Only if final", "Only for IOException"], answer: "Yes", explanation: "Catch type compatibility includes instances of the declared type and its subtypes." },
    { prompt: "Which multi-catch alternatives are allowed?", choices: ["Unrelated exception types", "A type and its subtype", "Any duplicate type", "Only RuntimeException types"], answer: "Unrelated exception types", explanation: "Alternatives in a multi-catch cannot be related by subtyping." },
    { prompt: "If try completes normally and has catch clauses, which catch runs?", choices: ["None", "The first catch always", "All catches", "The broadest catch"], answer: "None", explanation: "Catch blocks run only when an exception matches." },
    { prompt: "If a return occurs in try, when does finally run?", choices: ["Before the method returns", "Never", "After the caller returns", "Only for checked exceptions"], answer: "Before the method returns", explanation: "The return value is determined, then finally executes before the method completes." },
    { prompt: "Should you catch every exception and return a success-shaped fallback?", choices: ["No; it hides failure and can corrupt state", "Yes, always", "Only in databases", "Only in tests"], answer: "No; it hides failure and can corrupt state", explanation: "Report an accurate result and preserve diagnostics." },
    { prompt: "What is a common reason for nested try blocks?", choices: ["Different scopes need different recovery decisions", "To make all exceptions disappear", "To skip finally", "To avoid methods"], answer: "Different scopes need different recovery decisions", explanation: "Use nesting only where the inner and outer scopes genuinely handle different concerns." },
    { prompt: "Which statement about finally is accurate?", choices: ["A JVM/process halt may prevent it from completing", "It always runs after System.exit", "It catches all exceptions", "It is required after every try"], answer: "A JVM/process halt may prevent it from completing", explanation: "Finally runs under ordinary control flow, but cannot guarantee cleanup after forced termination." },
    { prompt: "Where should a Spring exception usually become an HTTP response?", choices: ["At a web boundary such as ControllerAdvice", "Inside every entity field", "In a database driver", "In finally"], answer: "At a web boundary such as ControllerAdvice", explanation: "Keep HTTP mapping at the web layer and application meaning in the service/domain layer." },
    { prompt: "Should a broad catch block log and rethrow at every layer?", choices: ["No; it creates duplicate noise", "Yes, at every method", "Only for NullPointerException", "Only inside finally"], answer: "No; it creates duplicate noise", explanation: "Log once at the boundary that has useful context and an actionable response." },
    { prompt: "What is exception masking?", choices: ["A cleanup/return failure hides the original exception", "A catch handles a subclass", "A compiler warning", "A logging format"], answer: "A cleanup/return failure hides the original exception", explanation: "Try-with-resources helps preserve a primary exception and track close failures as suppressed." },
    { prompt: "Can finally change a returned mutable object's contents before the caller receives it?", choices: ["Yes, the same object may be mutated before return completes", "No, return exits immediately", "Only for arrays", "Only with checked exceptions"], answer: "Yes, the same object may be mutated before return completes", explanation: "Finally runs before the caller receives the returned reference, so mutations can be observable." },
    { prompt: "What should a catch block do when it cannot recover?", choices: ["Propagate or translate with the cause preserved", "Swallow it", "Return fake success", "Catch Throwable again"], answer: "Propagate or translate with the cause preserved", explanation: "A higher layer may own the meaningful recovery decision." }
  ];

  const scenarios = [
    { title: "ATM withdrawal", problem: "Balance lookup fails after a withdrawal request arrives.", approach: "Do not dispense cash or debit a partial amount. Catch only where you can report a declined/unknown outcome, and always release the session resource." },
    { title: "Online payment", problem: "A gateway times out after the charge request was sent.", approach: "The result may be uncertain. Use idempotency and a bounded status check rather than blindly charging again." },
    { title: "Hospital record", problem: "The patient service is unavailable during a lookup.", approach: "Preserve privacy in the response, retain a correlation ID, and make the outage visible to operators." },
    { title: "Airline reservation", problem: "A seat was booked by another request just before commit.", approach: "Roll back the transaction and return a conflict outcome; do not mask it as a generic empty result." },
    { title: "File import", problem: "A CSV has invalid rows and the input stream must be closed.", approach: "Use try-with-resources, report row-level validation safely, and preserve I/O diagnostics." },
    { title: "Database connection", problem: "A repository operation fails while the service holds a lock.", approach: "Release the lock in finally, preserve the root cause, and map the error once at the appropriate boundary." }
  ];

  const predictions = [
    { title: "Caught arithmetic failure", code: "try { System.out.print(8 / 0); }\ncatch (ArithmeticException e) { System.out.print(\"caught\"); }", answer: "A", explanation: "The division throws and the matching catch prints caught." },
    { title: "Normal try and finally", code: "try { System.out.print(\"T\"); }\nfinally { System.out.print(\"F\"); }", answer: "A", explanation: "It prints TF; finally runs after normal completion." },
    { title: "Unmatched exception", code: "try { throw new IllegalStateException(); }\ncatch (IllegalArgumentException e) { }\nfinally { System.out.print(\"F\"); }", answer: "C", explanation: "It prints F, then the unmatched IllegalStateException propagates." },
    { title: "Caught then cleanup", code: "try { throw new java.io.IOException(); }\ncatch (java.io.IOException e) { System.out.print(\"C\"); }\nfinally { System.out.print(\"F\"); }", answer: "A", explanation: "It prints CF: the matching catch runs, then finally." },
    { title: "Return after finally", code: "static int value() { try { return 7; } finally { System.out.print(\"F\"); } }\nSystem.out.print(value());", answer: "A", explanation: "It prints F7; finally runs before the method returns 7." },
    { title: "Return in finally", code: "static int value() { try { return 1; } finally { return 2; } }\nSystem.out.print(value());", answer: "A", explanation: "It prints 2, but the return in finally is dangerous because it overrides the pending return or exception." },
    { title: "Checked exception missing", code: "static void read() { java.nio.file.Files.readString(java.nio.file.Path.of(\"x\")); }", answer: "B", explanation: "Files.readString declares IOException; read must catch or declare it." },
    { title: "Broad catch first", code: "try { }\ncatch (Exception e) { }\ncatch (java.io.IOException e) { }", answer: "B", explanation: "Compile-time error: IOException catch is unreachable after Exception." },
    { title: "Related multi-catch", code: "try { }\ncatch (java.io.IOException | java.io.FileNotFoundException e) { }", answer: "B", explanation: "Compile-time error: FileNotFoundException is a subtype of IOException." },
    { title: "Wrong handler type", code: "try { Integer.parseInt(\"x\"); }\ncatch (ArithmeticException e) { System.out.print(\"caught\"); }", answer: "C", explanation: "NumberFormatException is not an ArithmeticException; it propagates uncaught." },
    { title: "Catch runtime parent", code: "try { Integer.parseInt(\"x\"); }\ncatch (RuntimeException e) { System.out.print(\"caught\"); }", answer: "A", explanation: "NumberFormatException extends RuntimeException, so the handler matches." },
    { title: "Nested catch", code: "try { try { Integer.parseInt(\"x\"); } catch (NumberFormatException e) { System.out.print(\"I\"); } System.out.print(\"O\"); } finally { System.out.print(\"F\"); }", answer: "A", explanation: "It prints IOF: inner catch handles, outer try continues, finally runs." },
    { title: "Catch returns, finally prints", code: "static int go() { try { throw new RuntimeException(); } catch (RuntimeException e) { return 3; } finally { System.out.print(\"F\"); } }\nSystem.out.print(go());", answer: "A", explanation: "It prints F3; finally runs before the catch's return completes." },
    { title: "Finally before outer catch", code: "try { try { throw new java.io.IOException(); } finally { System.out.print(\"F\"); } } catch (java.io.IOException e) { System.out.print(\"C\"); }", answer: "A", explanation: "It prints FC; the inner finally executes before the outer catch handles the exception." },
    { title: "Catch Exception does not catch Error", code: "try { throw new AssertionError(); }\ncatch (Exception e) { System.out.print(\"caught\"); }", answer: "C", explanation: "AssertionError extends Error, not Exception; it is not caught." },
    { title: "Try-with-resources closes", code: "try (var reader = new java.io.StringReader(\"ok\")) { System.out.print((char) reader.read()); }\nSystem.out.print(\"!\");", answer: "A", explanation: "It prints o!; the reader closes when the resource block exits." },
    { title: "Return from finally on exception", code: "static int go() { try { throw new RuntimeException(); } finally { return 4; } }\nSystem.out.print(go());", answer: "A", explanation: "It prints 4, suppressing the pending exception; this is a serious anti-pattern." },
    { title: "No matching catch but finally", code: "try { throw new NumberFormatException(); }\ncatch (java.io.IOException e) { }\nfinally { System.out.print(\"cleanup\"); }", answer: "C", explanation: "It prints cleanup, then NumberFormatException propagates." },
    { title: "Throw null", code: "try { throw null; }\ncatch (NullPointerException e) { System.out.print(\"caught\"); }\nfinally { System.out.print(\"F\"); }", answer: "A", explanation: "Throwing null causes NullPointerException; it is caught, then finally prints F." },
    { title: "Only finally, checked exception", code: "static void go() { try { throw new java.io.IOException(); } finally { System.out.print(\"F\"); } }", answer: "B", explanation: "Compile-time error: finally does not handle a checked exception; go must catch or declare IOException." }
  ];

  const debugging = [
    { title: "Empty handler", code: "try { save(); } catch (java.io.IOException ignored) { }", problem: "The exception is swallowed; callers may think save succeeded.", fix: "Return an explicit failure, recover, or propagate with useful context." },
    { title: "Wrong catch order", code: "catch (Exception e) { log(e); }\ncatch (java.io.IOException e) { retry(); }", problem: "The IOException catch is unreachable after the broader Exception catch.", fix: "Catch IOException first, then any broader type if you can handle it." },
    { title: "Catch wrong type", code: "try { Integer.parseInt(text); }\ncatch (java.io.IOException e) { showInputError(); }", problem: "Parsing throws NumberFormatException, not IOException.", fix: "Catch NumberFormatException or validate the input before parsing." },
    { title: "Return in finally", code: "try { return read(); } finally { return \"default\"; }", problem: "The finally return overrides the try's return and can suppress an exception.", fix: "Remove the return from finally; return from the normal or catch path." },
    { title: "Throw in finally", code: "try { charge(); } finally { throw new RuntimeException(\"cleanup\"); }", problem: "A new exception from finally can obscure the original charge failure.", fix: "Keep cleanup from throwing where possible; use try-with-resources or preserve/suppress failures." },
    { title: "Try without catch/finally", code: "try { riskyOperation(); }", problem: "A try block cannot stand alone without catch, finally, or a resource specification.", fix: "Add a meaningful catch/finally or declare and propagate the checked exception." },
    { title: "Checked exception not declared", code: "static String read() { return Files.readString(path); }", problem: "readString may throw checked IOException.", fix: "Catch IOException or declare `throws IOException`." },
    { title: "Fake success from catch", code: "try { chargeCard(); } catch (Exception e) { return \"PAID\"; }", problem: "The method reports payment success after a failure.", fix: "Represent the charge as failed or unknown and preserve diagnostics." },
    { title: "Catch too broad", code: "try { work(); } catch (Throwable t) { return null; }", problem: "This hides Errors and programming defects while producing an ambiguous null.", fix: "Catch only expected types that this layer can handle." },
    { title: "Resource leaks on exception", code: "var in = Files.newInputStream(path);\nread(in);\nin.close();", problem: "If read throws, close is skipped.", fix: "Use try-with-resources so close runs on every block exit." },
    { title: "Manual close masks failure", code: "try { use(resource); } finally { resource.close(); }", problem: "If both use and close fail, a close exception may replace the primary failure.", fix: "Prefer try-with-resources; Java records close failures as suppressed exceptions." },
    { title: "Nested handler swallows too much", code: "try { try { parse(); } catch (Exception e) { } save(); } catch (IOException e) { ... }", problem: "The inner broad catch suppresses parsing failures and outer handling never sees them.", fix: "Catch the precise parse failure and respond meaningfully or let it propagate." },
    { title: "Duplicate log and rethrow", code: "catch (IOException e) { log(e); throw e; }", problem: "Logging and rethrowing at every layer duplicates noise without adding decisions.", fix: "Add context when translating; log once at the boundary that owns reporting." },
    { title: "Unbounded retry loop", code: "while (true) { try { request(); break; } catch (IOException e) { } }", problem: "A permanent outage can cause infinite retry and resource exhaustion.", fix: "Use bounded retries, backoff, timeout, and idempotency." },
    { title: "Finally assumes it always runs", code: "try { System.exit(0); } finally { release(); }", problem: "Forced process termination can prevent finally from completing.", fix: "Do not use finally as a crash-proof shutdown guarantee; use managed shutdown hooks/lifecycle handling where appropriate." }
  ];

  const slides = [
    { title: "Why Try-Catch-Finally Exists", explain: "A failed operation should have a controlled response, and cleanup should not depend on the success path.", code: "try → catch → finally", diagram: "risk → handle → cleanup", real: "Decline an ATM withdrawal and close the session.", tip: "Catch only where you can make a decision." },
    { title: "The Try Block", explain: "Keep operations that may fail in a focused region.", code: "try { parseAndRead(); }", diagram: "small protected operation", real: "Parse a user-entered amount.", tip: "A huge try block obscures which call can fail." },
    { title: "Matching Catch Blocks", explain: "The first compatible catch handles the thrown object; catch order must go from specific to broad.", code: "catch (FileNotFoundException e) { ... }", diagram: "specific → general", real: "Show a missing-file message vs a generic read failure.", tip: "Unreachable catch clauses fail compilation." },
    { title: "Multiple Catch Blocks", explain: "Use separate handlers for distinct responses, or multi-catch unrelated types when the response is identical.", code: "catch (IOException | SQLException e)", diagram: "different types → same handling", real: "Map two I/O failures to an unavailable response.", tip: "Multi-catch alternatives cannot be parent and child." },
    { title: "Finally Cleanup", explain: "Finally executes on ordinary normal and exceptional exits, including returns.", code: "finally { lock.unlock(); }", diagram: "try/catch → cleanup → exit", real: "Release a lock after a ledger operation.", tip: "Never return or throw from finally." },
    { title: "Exception Propagation", explain: "If no local catch matches, the exception leaves the method and callers are searched.", code: "controller → service → repository", diagram: "throw ↑ unwind ↑ handler", real: "Map a data failure at an API boundary.", tip: "Propagation is not swallowing; preserve the contract." },
    { title: "Nested Try Blocks", explain: "Nesting is appropriate when inner and outer operations need different recovery scopes.", code: "inner parse catch; outer I/O catch", diagram: "local recovery → workflow recovery", real: "Handle invalid row data while a file-level read can still fail.", tip: "Prefer small methods if nesting gets hard to follow." },
    { title: "Try-With-Resources", explain: "AutoCloseable resources close automatically in reverse order, even when the body throws.", code: "try (var reader = open()) { ... }", diagram: "open → use → auto-close", real: "Read a file without leaking its handle.", tip: "Close failures can be suppressed on the primary exception." },
    { title: "Enterprise Boundaries", explain: "Handle, translate, or map exceptions where the layer has context and can choose an accurate response.", code: "service cause → advice → safe HTTP", diagram: "business outcome → boundary mapping", real: "Map an order-not-found exception to a safe 404.", tip: "Avoid broad catches in every layer." },
    { title: "Key Takeaways", explain: "Focused try blocks, precise catches, honest outcomes, and reliable cleanup form the foundation.", code: "specific catch + finally/resource scope", diagram: "handle deliberately → clean up", real: "Keep the ATM usable after one declined request.", tip: "Exceptions are not routine branching." }
  ];

  const interviews = [
    { q: "What is the purpose of a try block?", a: "It marks a focused set of statements that may throw, allowing matching catch handlers and/or cleanup to be associated with that region.", follow: "Can a try appear without catch?", trap: "A try must be followed by catch/finally or use a resource specification." },
    { q: "When does a catch block run?", a: "When an exception is thrown from the associated try and its runtime type is compatible with the catch parameter; Java selects the first matching handler.", follow: "What happens when no handler matches?", trap: "A catch does not run merely because try completed normally." },
    { q: "Why order catch clauses from specific to general?", a: "A broad supertype catch matches subclass instances too; placing it first would make later subtype handlers unreachable.", follow: "Can you catch IOException after Exception?", trap: "The compiler rejects it as unreachable." },
    { q: "What is multi-catch?", a: "Since Java 7, one catch can list unrelated exception alternatives separated by `|` when they share handling logic.", follow: "Can one alternative extend another?", trap: "No, related alternatives are illegal." },
    { q: "Does finally always execute?", a: "It executes on ordinary Java control-flow exits from the associated construct, including normal completion, exception propagation, and return. Process/JVM termination can prevent completion.", follow: "Does it run before a return completes?", trap: "Avoid relying on it after System.exit or a crash." },
    { q: "Why should you avoid return from finally?", a: "It overrides a pending return and can suppress a thrown exception, making failures invisible.", follow: "What about throwing from finally?", trap: "A cleanup failure can replace the original; try-with-resources tracks suppressed failures." },
    { q: "How do try-with-resources and finally differ?", a: "Try-with-resources automatically closes AutoCloseable resources and handles close exceptions with suppression. Finally is more general cleanup code and can still be appropriate for locks or state restoration.", follow: "In what order are resources closed?", trap: "Reverse declaration order." },
    { q: "What does exception propagation mean?", a: "When a method has no matching handler, it exits exceptionally and callers are searched until a compatible handler or uncaught boundary is reached.", follow: "Where should a service catch a repository error?", trap: "Only if that service has a meaningful recovery or translation decision." },
    { q: "Can finally run when a catch returns?", a: "Yes. Finally executes before the return completes.", follow: "Can finally change the returned value?", trap: "It can mutate a returned object before the caller receives it; a return statement in finally overrides the pending return." },
    { q: "How should multiple exceptions be handled in Spring Boot?", a: "Handle domain/application outcomes at an appropriate boundary, often ControllerAdvice, mapping them to safe HTTP status and response details while logging sanitized diagnostics.", follow: "Should every exception be a 500?", trap: "Do not leak stack traces or raw SQL/provider messages." },
    { q: "What are suppressed exceptions?", a: "When try-with-resources has a primary exception from the body and close also fails, the close exception is attached to the primary via getSuppressed().", follow: "Why is this useful?", trap: "A suppressed exception is not the primary failure." },
    { q: "What is the biggest exception-handling anti-pattern?", a: "Swallowing failures or reporting fake success—such as an empty catch block, broad catch returning null, or return from finally.", follow: "What should you do when you cannot recover?", trap: "Propagate or translate with the cause preserved; avoid repeated logging." }
  ];

  function makeExample(name, body) {
    return `public class ${name} {\n${body.trim().split("\n").map(line => `    ${line}`).join("\n")}\n}`;
  }

  const examples = [
    { title: "Catch ArithmeticException", name: "CatchArithmeticExample", code: makeExample("CatchArithmeticExample", `public static void main(String[] args) {
    try { System.out.println(10 / 0); }
    catch (ArithmeticException error) { System.out.println("invalid divisor"); }
}`) },
    { title: "Catch NumberFormatException", name: "CatchNumberFormatExample", code: makeExample("CatchNumberFormatExample", `public static void main(String[] args) {
    try { System.out.println(Integer.parseInt("abc")); }
    catch (NumberFormatException error) { System.out.println("enter a whole number"); }
}`) },
    { title: "Catch NullPointerException", name: "CatchNullPointerExample", code: makeExample("CatchNullPointerExample", `public static void main(String[] args) {
    String name = null;
    try { System.out.println(name.length()); }
    catch (NullPointerException error) { System.out.println("name is missing"); }
}`) },
    { title: "Specific and general catches", name: "SpecificCatchOrderExample", code: makeExample("SpecificCatchOrderExample", `public static void main(String[] args) {
    try { java.nio.file.Files.readString(java.nio.file.Path.of("/__missing__/data.txt")); }
    catch (java.nio.file.NoSuchFileException error) { System.out.println("file not found"); }
    catch (java.io.IOException error) { System.out.println("other I/O failure"); }
}`) },
    { title: "Multiple catch blocks", name: "MultipleCatchExample", code: makeExample("MultipleCatchExample", `static int parse(String value) { return Integer.parseInt(value); }
public static void main(String[] args) {
    try { System.out.println(parse("bad")); }
    catch (NumberFormatException error) { System.out.println("invalid numeric text"); }
    catch (RuntimeException error) { System.out.println("unexpected runtime problem"); }
}`) },
    { title: "Multi-catch", name: "MultiCatchExample", code: makeExample("MultiCatchExample", `static void run(boolean io) throws java.io.IOException {
    if (io) throw new java.io.IOException("read");
    throw new IllegalArgumentException("input");
}
public static void main(String[] args) {
    try { run(false); }
    catch (java.io.IOException | IllegalArgumentException error) {
        System.out.println("operation failed: " + error.getClass().getSimpleName());
    }
}`) },
    { title: "Finally runs after normal completion", name: "FinallyNormalExample", code: makeExample("FinallyNormalExample", `public static void main(String[] args) {
    try { System.out.println("work"); }
    finally { System.out.println("cleanup"); }
}`) },
    { title: "Finally runs after catch", name: "FinallyCatchExample", code: makeExample("FinallyCatchExample", `public static void main(String[] args) {
    try { throw new IllegalStateException("demo"); }
    catch (IllegalStateException error) { System.out.println("handled"); }
    finally { System.out.println("cleanup"); }
}`) },
    { title: "Finally runs before return", name: "FinallyBeforeReturnExample", code: makeExample("FinallyBeforeReturnExample", `static int calculate() {
    try { return 7; }
    finally { System.out.println("cleanup before return"); }
}
public static void main(String[] args) { System.out.println("value=" + calculate()); }`) },
    { title: "Exception propagates after finally", name: "FinallyPropagationExample", code: makeExample("FinallyPropagationExample", `static void read() throws java.io.IOException {
    try { throw new java.io.IOException("offline"); }
    finally { System.out.println("local cleanup"); }
}
public static void main(String[] args) {
    try { read(); }
    catch (java.io.IOException error) { System.out.println("caller handled"); }
}`) },
    { title: "Nested try-catch", name: "NestedTryCatchExample", code: makeExample("NestedTryCatchExample", `public static void main(String[] args) {
    try {
        try { Integer.parseInt("bad"); }
        catch (NumberFormatException error) { System.out.println("inner: invalid row"); }
        System.out.println("outer workflow continues");
    } catch (RuntimeException error) {
        System.out.println("outer handler");
    }
}`) },
    { title: "Try-with-resources file read", name: "TryWithResourcesReadExample", code: makeExample("TryWithResourcesReadExample", `public static void main(String[] args) {
    try (var reader = new java.io.BufferedReader(new java.io.StringReader("Java\\n"))) {
        System.out.println(reader.readLine());
    } catch (java.io.IOException error) {
        System.out.println("read failed");
    }
}`) },
    { title: "Suppressed close exception", name: "SuppressedExceptionExample", code: makeExample("SuppressedExceptionExample", `static final class DemoResource implements AutoCloseable {
    public void close() throws java.io.IOException { throw new java.io.IOException("close failed"); }
}
public static void main(String[] args) {
    try (var resource = new DemoResource()) {
        throw new java.io.IOException("work failed");
    } catch (java.io.IOException error) {
        System.out.println("primary=" + error.getMessage());
        System.out.println("suppressed=" + error.getSuppressed().length);
    }
}`) },
    { title: "Lock cleanup in finally", name: "LockFinallyExample", code: makeExample("LockFinallyExample", `private static final java.util.concurrent.locks.ReentrantLock LOCK = new java.util.concurrent.locks.ReentrantLock();
public static void main(String[] args) {
    LOCK.lock();
    try { System.out.println("critical section"); }
    finally { LOCK.unlock(); }
    System.out.println("lock released=" + !LOCK.isLocked());
}`) },
    { title: "Checked exception catch", name: "CheckedCatchExample", code: makeExample("CheckedCatchExample", `public static void main(String[] args) {
    try { java.nio.file.Files.readString(java.nio.file.Path.of("/__missing__/notes.txt")); }
    catch (java.io.IOException error) { System.out.println("I/O error handled"); }
}`) },
    { title: "Finally without catch", name: "TryFinallyOnlyExample", code: makeExample("TryFinallyOnlyExample", `static void work() throws java.io.IOException {
    try { throw new java.io.IOException("source unavailable"); }
    finally { System.out.println("cleanup only; exception still propagates"); }
}
public static void main(String[] args) {
    try { work(); }
    catch (java.io.IOException error) { System.out.println("caller handles it"); }
}`) },
    { title: "Custom checked exception", name: "CustomCheckedCatchExample", code: makeExample("CustomCheckedCatchExample", `static final class InvalidAccountException extends Exception {
    InvalidAccountException(String message) { super(message); }
}
static void lookup(String id) throws InvalidAccountException {
    if (!"A-17".equals(id)) throw new InvalidAccountException("account not found");
}
public static void main(String[] args) {
    try { lookup("missing"); }
    catch (InvalidAccountException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Preserve cause when translating", name: "PreserveCauseExample", code: makeExample("PreserveCauseExample", `static final class ServiceFailure extends RuntimeException {
    ServiceFailure(String message, Throwable cause) { super(message, cause); }
}
static void load() {
    try { throw new java.io.IOException("disk offline"); }
    catch (java.io.IOException cause) { throw new ServiceFailure("profile unavailable", cause); }
}
public static void main(String[] args) {
    try { load(); }
    catch (ServiceFailure error) { System.out.println(error.getMessage() + ": " + error.getCause().getClass().getSimpleName()); }
}`) },
    { title: "ATM withdrawal with cleanup", name: "AtmCatchFinallyExample", code: makeExample("AtmCatchFinallyExample", `static int withdraw(int balance, int amount) {
    if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
    if (amount > balance) throw new IllegalStateException("insufficient funds");
    return balance - amount;
}
public static void main(String[] args) {
    try { System.out.println("remaining=" + withdraw(1_000, 250)); }
    catch (IllegalArgumentException | IllegalStateException error) { System.out.println("declined: " + error.getMessage()); }
    finally { System.out.println("ATM session closed"); }
}`) },
    { title: "Batch import with nested handler", name: "BatchImportExample", code: makeExample("BatchImportExample", `static int parseRow(String value) { return Integer.parseInt(value); }
public static void main(String[] args) {
    int total = 0;
    for (String row : new String[] {"4", "bad", "6"}) {
        try { total += parseRow(row); }
        catch (NumberFormatException error) { System.out.println("skipping invalid row"); }
    }
    System.out.println("total=" + total);
}`) },
    { title: "Resource close order", name: "ResourceCloseOrderExample", code: makeExample("ResourceCloseOrderExample", `static final class Resource implements AutoCloseable {
    private final String name;
    Resource(String name) { this.name = name; }
    public void close() { System.out.println("close " + name); }
}
public static void main(String[] args) {
    try (var first = new Resource("first"); var second = new Resource("second")) {
        System.out.println("use resources");
    }
}`) },
    { title: "Return from catch with finally", name: "CatchReturnFinallyExample", code: makeExample("CatchReturnFinallyExample", `static String read() {
    try { throw new java.io.IOException("unavailable"); }
    catch (java.io.IOException error) { return "fallback"; }
    finally { System.out.println("cleanup before return"); }
}
public static void main(String[] args) { System.out.println(read()); }`) },
    { title: "Spring-style controller boundary (standalone)", name: "SpringControllerBoundaryExample", code: makeExample("SpringControllerBoundaryExample", `static String status(RuntimeException error) {
    if (error instanceof java.util.NoSuchElementException) return "404 Not Found";
    if (error instanceof IllegalArgumentException) return "400 Bad Request";
    return "500 Internal Server Error";
}
public static void main(String[] args) {
    RuntimeException error = new java.util.NoSuchElementException("missing");
    System.out.println(status(error));
}`) },
    { title: "Enterprise service boundary", name: "EnterpriseTryCatchExample", code: makeExample("EnterpriseTryCatchExample", `static String placeOrder() {
    try { throw new java.io.IOException("payment gateway unavailable"); }
    catch (java.io.IOException cause) {
        throw new IllegalStateException("order payment status is unknown", cause);
    }
}
public static void main(String[] args) {
    try { placeOrder(); }
    catch (IllegalStateException error) {
        System.out.println(error.getMessage() + "; cause=" + error.getCause().getClass().getSimpleName());
    }
}`) },
    { title: "Complete ATM transaction workflow", name: "CompleteAtmTryCatchExample", code: makeExample("CompleteAtmTryCatchExample", `static final class Account {
    private int balance;
    Account(int balance) { this.balance = balance; }
    int withdraw(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        if (amount > balance) throw new IllegalStateException("insufficient funds");
        balance -= amount;
        return balance;
    }
}
static Account lookup(String id) {
    if (!"A-17".equals(id)) throw new java.util.NoSuchElementException("account not found");
    return new Account(7_500);
}
public static void main(String[] args) {
    try {
        Account account = lookup("A-17");
        System.out.println("approved; remaining=" + account.withdraw(1_500));
    } catch (IllegalArgumentException | IllegalStateException | java.util.NoSuchElementException error) {
        System.out.println("declined: " + error.getMessage());
    } finally {
        System.out.println("session cleanup complete");
    }
}`) }
  ];

  const predictionChoices = [["A", "Prints output"], ["B", "Compile-time error"], ["C", "Runtime exception"]];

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

  function updateScore(message) {
    const score = quizDone.size;
    document.getElementById("trycatch-quiz-score").textContent = `${score} / ${quizzes.length}`;
    document.getElementById("trycatch-quiz-progress").value = score;
    document.getElementById("trycatch-xp").textContent = `${score * 10 + predictionDone.size * 3} XP`;
    document.getElementById("trycatch-challenge-count").textContent = `${predictionDone.size} / ${predictions.length} flow predictions`;
    const announcement = document.getElementById("trycatch-quiz-announcement");
    if (message) announcement.textContent = message;
    else if (!storageAvailable) announcement.textContent = "Progress is tracked for this visit, but browser storage is unavailable.";
    else if (score === quizzes.length) announcement.textContent = "All quiz checkpoints complete. Your progress is saved on this device.";
  }

  function renderScenarios() {
    const grid = document.getElementById("scenario-grid");
    scenarios.forEach((scenario, index) => {
      const detailsId = `trycatch-scenario-${index + 1}`;
      const card = document.createElement("article");
      card.className = "scenario-card";
      card.innerHTML = `<h3>${escapeHtml(scenario.title)}</h3><p>${escapeHtml(scenario.problem)}</p><button class="reveal-button scenario-reveal" type="button" aria-expanded="false" aria-controls="${detailsId}">Explore response</button><div class="scenario-details" id="${detailsId}" hidden><p><strong>Approach:</strong> ${escapeHtml(scenario.approach)}</p></div>`;
      grid.append(card);
    });
  }

  function renderExamples() {
    const list = document.getElementById("example-list");
    examples.forEach((example, index) => {
      const card = document.createElement("article");
      card.className = "trycatch-example-card";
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
      const title = document.createElement("h3");
      title.textContent = `${index + 1}. ${quiz.prompt}`;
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
      card.append(title, fieldset, feedback);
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

  function renderDebugging() {
    const list = document.getElementById("debug-list");
    debugging.forEach((item, index) => {
      const detailsId = `trycatch-debug-${index + 1}`;
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><button class="reveal-button debug-reveal" type="button" aria-expanded="false" aria-controls="${detailsId}">Reveal issue and fix</button><div class="scenario-details" id="${detailsId}" hidden><p><strong>Issue:</strong> ${escapeHtml(item.problem)}</p><p><strong>Fix:</strong> ${escapeHtml(item.fix)}</p></div>`;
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
      article.id = `trycatch-slide-${index + 1}`;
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
        ? (revealButton.classList.contains("debug-reveal") ? "Reveal issue and fix" : "Explore response")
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
        feedback.textContent = `Not quite. Review the rule and retry. ${item.explanation}`;
        feedback.classList.add("is-incorrect");
      }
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
    }
  });

  document.getElementById("flow-run").addEventListener("click", () => {
    const outcomes = {
      normal: { steps: ["try", "finally", "after"], message: "Normal path: try runs, catch is skipped, finally runs, then execution continues." },
      caught: { steps: ["try", "catch", "finally", "after"], message: "Handled path: try throws, the matching catch runs, finally cleans up, then execution continues." },
      uncaught: { steps: ["try", "finally", "after"], message: "Propagating path: no catch matches; finally runs, then the exception propagates to the caller." },
      return: { steps: ["try", "finally", "after"], message: "Return path: finally runs before the method returns; statements after the try are skipped." },
      "catch-return": { steps: ["try", "catch", "finally", "after"], message: "Catch-return path: catch chooses a return value, finally runs before the return completes." }
    };
    const selected = outcomes[document.getElementById("flow-scenario").value];
    document.querySelectorAll("#flow-visual [data-flow-step]").forEach(step => {
      step.classList.toggle("is-active", selected.steps.includes(step.dataset.flowStep));
      step.classList.toggle("is-skipped", !selected.steps.includes(step.dataset.flowStep));
    });
    const result = document.getElementById("flow-result");
    result.textContent = selected.message;
    result.classList.remove("is-active");
    void result.offsetWidth;
    result.classList.add("is-active");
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
