(() => {
  const quizKey = "java-exceptions-overview-quizzes-v1";
  const decisionKey = "java-exceptions-overview-decisions-v1";
  const predictionKey = "java-exceptions-overview-predictions-v1";
  const quizDone = new Set();
  const decisionDone = new Set();
  const predictionDone = new Set();
  let slideIndex = 0;
  let storageAvailable = true;

  const quizzes = [
    { prompt: "What is an exception in Java?", choices: ["An object describing an abnormal condition", "A Java package", "A thread", "A compiler warning"], answer: "An object describing an abnormal condition", explanation: "A throwable object represents the condition and transfers control from normal execution." },
    { prompt: "Which type is the root of Java's throwable hierarchy?", choices: ["Object", "Throwable", "Exception", "RuntimeException"], answer: "Throwable", explanation: "Throwable is the root type for objects that may be thrown." },
    { prompt: "Which two direct branches extend Throwable?", choices: ["Error and Exception", "Exception and RuntimeException", "Object and Error", "Checked and unchecked"], answer: "Error and Exception", explanation: "Error and Exception are the two principal direct subclasses of Throwable." },
    { prompt: "Is RuntimeException checked or unchecked?", choices: ["Checked", "Unchecked", "Neither", "It depends on the message"], answer: "Unchecked", explanation: "RuntimeException and its subclasses do not require catch-or-declare." },
    { prompt: "What must code do when an operation can throw a checked exception?", choices: ["Catch it or declare it", "Ignore it", "Convert it to Error", "Use finally only"], answer: "Catch it or declare it", explanation: "Java enforces handling or declaration for checked exceptions." },
    { prompt: "Does throws handle an exception?", choices: ["Yes, immediately", "No, it declares possible propagation", "Only for RuntimeException", "It logs the exception"], answer: "No, it declares possible propagation", explanation: "A caller or a later handler still needs to handle the thrown condition." },
    { prompt: "Which is a checked exception?", choices: ["IOException", "NullPointerException", "IllegalArgumentException", "ArithmeticException"], answer: "IOException", explanation: "IOException extends Exception but not RuntimeException." },
    { prompt: "Which is an Error?", choices: ["OutOfMemoryError", "SQLException", "NumberFormatException", "FileNotFoundException"], answer: "OutOfMemoryError", explanation: "OutOfMemoryError is an Error and usually indicates a serious resource failure." },
    { prompt: "What happens if no handler is found in the current method?", choices: ["The exception may propagate to its caller", "It is silently discarded", "The compiler retries", "It becomes a checked exception"], answer: "The method exits exceptionally and its caller is searched", explanation: "Exception propagation unwinds frames until a matching handler is found." },
    { prompt: "Where is a useful first place to inspect in a stack trace?", choices: ["The first relevant application frame", "The last JDK frame", "The thread name only", "The bottom-most class name alphabetically"], answer: "The first relevant application frame", explanation: "That frame often identifies the application code where the failure surfaced." },
    { prompt: "Which exception commonly represents invalid numeric text?", choices: ["NumberFormatException", "StackOverflowError", "IOException", "ClassNotFoundException"], answer: "NumberFormatException", explanation: "Integer.parseInt and similar parsers throw NumberFormatException for malformed text." },
    { prompt: "What does an uncaught exception usually cause at the main thread entry point?", choices: ["An uncaught report and termination of that thread", "Automatic retry", "A successful return value", "A checked compiler error"], answer: "An uncaught report and termination of that thread", explanation: "The default uncaught handler reports the failure and the main thread terminates." },
    { prompt: "Should ordinary application code usually catch Error and continue?", choices: ["Yes, always", "No, recovery is generally unreliable", "Only for NullPointerException", "Only in constructors"], answer: "No, recovery is generally unreliable", explanation: "Errors indicate serious JVM or environment conditions; catching them rarely restores a safe state." },
    { prompt: "Which is generally the best reason to catch an exception?", choices: ["This layer can recover or produce a meaningful response", "To hide all failures", "To avoid writing tests", "To make a method shorter"], answer: "This layer can recover or produce a meaningful response", explanation: "Catch at the layer that owns a real recovery, translation, or reporting decision." },
    { prompt: "What should a translation/wrapping exception usually preserve?", choices: ["The original cause", "Only the old message", "Nothing", "The full stack trace as user text"], answer: "The original cause", explanation: "Preserving the cause keeps diagnostic context available to operators." },
    { prompt: "Which HTTP status usually indicates invalid request input?", choices: ["400", "200", "304", "503"], answer: "400", explanation: "A 400 response is a common mapping for malformed or invalid client input." },
    { prompt: "What is a checked exception?", choices: ["An Exception subtype other than RuntimeException that requires catch-or-declare", "Any severe failure", "Any Error", "Any exception caught in a try block"], answer: "An Exception subtype other than RuntimeException that requires catch-or-declare", explanation: "Checked status is determined by the type hierarchy and compiler rules." },
    { prompt: "Which statement about checked exceptions is correct?", choices: ["They are always more severe", "They are compiler-enforced, not severity-ranked", "They cannot be caught", "They are always database failures"], answer: "They are compiler-enforced, not severity-ranked", explanation: "Checked and unchecked classify handling rules, not seriousness." },
    { prompt: "Why avoid using exceptions for routine high-frequency branching?", choices: ["Throwable creation and trace capture can be costly and obscure normal flow", "Exceptions cannot carry messages", "The JVM cannot catch them", "They always use network resources"], answer: "Throwable creation and trace capture can be costly and obscure normal flow", explanation: "Use ordinary result types or branches when the alternative is expected and routine." },
    { prompt: "What should an API generally avoid returning to end users?", choices: ["Raw stack traces and sensitive implementation details", "A safe error code", "A correlation ID", "A concise validation message"], answer: "Raw stack traces and sensitive implementation details", explanation: "Keep detailed diagnostics in protected logs; send a safe response to clients." },
    { prompt: "What is stack unwinding?", choices: ["Exiting call frames while searching for a matching handler", "Sorting classes by name", "Compiling a stack", "Retrying every method"], answer: "Exiting call frames while searching for a matching handler", explanation: "If no local handler matches, the exception propagates to callers." },
    { prompt: "What is a good boundary for translating SQLException into an application failure?", choices: ["A layer where database details should no longer leak", "Every method in the codebase", "The UI stylesheet", "A random catch block"], answer: "A layer where database details should no longer leak", explanation: "Translation is useful when it establishes a clearer application-owned abstraction." },
    { prompt: "Which modern type can model a value that may be absent?", choices: ["Optional", "Throwable", "Error", "Thread"], answer: "Optional", explanation: "Optional is useful for some absent return values, but is not a general exception replacement." },
    { prompt: "How do Streams interact with checked exceptions?", choices: ["Their functional interfaces generally do not declare checked exceptions", "Streams automatically catch all exceptions", "Checked exceptions are impossible in streams", "Streams convert them to Error"], answer: "Their standard functional interfaces do not declare checked exceptions", explanation: "Use a clear adapter or keep checked I/O outside the stream pipeline." },
    { prompt: "Which is the best response to an unexpected NullPointerException caused by a bug?", choices: ["Find and fix the violated invariant; report safely at a boundary", "Return an empty string from every catch", "Catch Throwable everywhere", "Ignore it and claim success"], answer: "Find and fix the violated invariant; report safely at a boundary", explanation: "Do not disguise programming defects as successful results." }
  ];

  const scenarios = [
    { title: "ATM system", problem: "A withdrawal can fail because of an invalid amount, insufficient funds, a bad PIN, or an offline ledger.", response: "Reject invalid requests before mutation, use explicit domain outcomes for ordinary declines, and map ledger outages to a safe retry message." },
    { title: "E-commerce platform", problem: "Payment provider declines a charge or times out after the order is submitted.", response: "Distinguish a definite decline from an uncertain timeout; use idempotency before retrying to avoid duplicate charges." },
    { title: "Banking app", problem: "A ledger read fails while multiple transfers are in progress.", response: "Keep the transaction atomic, preserve the cause, and do not report a successful transfer unless it committed." },
    { title: "Hospital system", problem: "Patient records cannot be fetched from a downstream service.", response: "Fail safely, avoid leaking protected record details, and surface an operational alert with a correlation ID." },
    { title: "Airline reservation", problem: "Two requests attempt to reserve the same seat.", response: "Treat the conflict as a domain outcome, keep reservation state consistent, and return a clear conflict response." },
    { title: "Payment gateway", problem: "A gateway returns an unavailable response or malformed payload.", response: "Bound retries, translate vendor exceptions at the adapter boundary, preserve causes, and return a safe payment status." }
  ];

  const predictions = [
    { title: "Integer division by zero", code: "int result = 10 / 0;\nSystem.out.println(result);", answer: "C", explanation: "Compiles, then throws ArithmeticException before printing the result." },
    { title: "Parse invalid number", code: "System.out.println(Integer.parseInt(\"abc\"));", answer: "C", explanation: "NumberFormatException is thrown at runtime." },
    { title: "Dereference null", code: "String name = null;\nSystem.out.println(name.length());", answer: "C", explanation: "The dereference throws NullPointerException." },
    { title: "Array index", code: "int[] values = {4, 8};\nSystem.out.println(values[2]);", answer: "C", explanation: "Valid indices are 0 and 1; index 2 throws ArrayIndexOutOfBoundsException." },
    { title: "Valid parse", code: "int value = Integer.parseInt(\"12\");\nSystem.out.println(value + 1);", answer: "A", explanation: "It prints 13." },
    { title: "Invalid cast", code: "Object value = Integer.valueOf(3);\nString text = (String) value;", answer: "C", explanation: "The runtime object is an Integer, so the cast throws ClassCastException." },
    { title: "Undeclared checked exception", code: "static String read() {\n    return java.nio.file.Files.readString(java.nio.file.Path.of(\"a.txt\"));\n}", answer: "B", explanation: "Files.readString declares IOException; the method must catch it or declare it." },
    { title: "Throw checked exception", code: "public static void main(String[] args) {\n    throw new java.io.IOException(\"offline\");\n}", answer: "B", explanation: "IOException is checked; main must catch it or declare throws IOException." },
    { title: "Catch arithmetic failure", code: "try { System.out.println(10 / 0); }\ncatch (ArithmeticException error) { System.out.println(\"handled\"); }", answer: "A", explanation: "It prints handled; the handler matches the runtime exception." },
    { title: "Finally executes", code: "try { System.out.print(\"A\"); }\nfinally { System.out.print(\"F\"); }", answer: "A", explanation: "It prints AF; finally runs after the try completes normally." },
    { title: "Illegal multi-catch", code: "try { throw new java.io.IOException(); }\ncatch (java.io.IOException | Exception error) { }", answer: "B", explanation: "Compile-time error: IOException is a subclass of Exception, so the alternatives are related." },
    { title: "Catch order", code: "try { }\ncatch (Exception error) { }\ncatch (java.io.IOException error) { }", answer: "B", explanation: "The IOException handler is unreachable because the broader Exception catch comes first." },
    { title: "Try needs a handler", code: "try { System.out.println(\"work\"); }", answer: "B", explanation: "A try block needs at least one catch, a finally block, or a resource specification." },
    { title: "Throw null", code: "try { throw null; }\ncatch (NullPointerException error) { System.out.println(\"caught\"); }", answer: "A", explanation: "Throwing null causes NullPointerException, which is caught and prints caught." },
    { title: "Catch superclass", code: "try { throw new NumberFormatException(); }\ncatch (Exception error) { System.out.println(\"caught\"); }", answer: "A", explanation: "NumberFormatException is an Exception subtype, so the catch matches." },
    { title: "Safe array access", code: "int[] values = {7};\nSystem.out.println(values[0]);", answer: "A", explanation: "It prints 7; index zero is valid." },
    { title: "Checked exception declared", code: "static void load() throws java.io.IOException { throw new java.io.IOException(); }\npublic static void main(String[] args) throws java.io.IOException { load(); }", answer: "A", explanation: "It compiles; both the method and caller declare the checked exception." },
    { title: "Uncaught null access", code: "String text = null;\ntext.trim();\nSystem.out.println(\"done\");", answer: "C", explanation: "NullPointerException is uncaught and the final line is not reached." },
    { title: "Catch IllegalArgumentException parent", code: "try { Integer.parseInt(\"x\"); }\ncatch (IllegalArgumentException error) { System.out.println(\"invalid\"); }", answer: "A", explanation: "NumberFormatException extends IllegalArgumentException; it prints invalid." },
    { title: "Return from finally", code: "static int value() { try { return 1; } finally { return 2; } }\npublic static void main(String[] args) { System.out.println(value()); }", answer: "A", explanation: "It prints 2, but returning from finally is a bad practice because it suppresses the earlier return or exception." }
  ];

  const decisions = [
    { prompt: "Reading a file may fail because the file is absent; the caller can choose another path.", answer: "Checked", reason: "IOException is checked, so the caller must acknowledge this environmental failure and may recover." },
    { prompt: "A public method receives a negative quantity outside its documented valid range.", answer: "Unchecked", reason: "IllegalArgumentException communicates a caller precondition violation without forcing boilerplate at every call." },
    { prompt: "The JVM cannot allocate required heap memory.", answer: "Error", reason: "OutOfMemoryError is a serious VM/resource condition; ordinary code should not pretend the application is healthy." },
    { prompt: "A parser receives text that is not a valid integer.", answer: "Unchecked", reason: "NumberFormatException is unchecked; an input boundary should validate and report the invalid value." },
    { prompt: "A JDBC operation fails because the database connection is unavailable, and the API exposes SQLException.", answer: "Checked", reason: "SQLException is checked in JDBC and the caller must catch or declare it." },
    { prompt: "Recursive code accidentally never reaches a base case and exhausts the thread stack.", answer: "Error", reason: "StackOverflowError signals a serious execution/resource problem, not an ordinary domain failure." },
    { prompt: "A collection index is calculated incorrectly due to a programming bug.", answer: "Unchecked", reason: "ArrayIndexOutOfBoundsException is unchecked; fix the calculation and invariant." },
    { prompt: "A request submits a date that violates the application's validation rules.", answer: "Unchecked", reason: "At the API boundary, report it as validation feedback; an unchecked domain/input exception may be mapped there." },
    { prompt: "Loading configuration from a file can fail due to permissions or I/O.", answer: "Checked", reason: "IOException is checked and callers may select fallback configuration or fail startup with context." },
    { prompt: "Code calls a state transition that is illegal for the current object's lifecycle.", answer: "Unchecked", reason: "IllegalStateException can express a violated state precondition." },
    { prompt: "A runtime linkage problem means a required class definition is incompatible or missing.", answer: "Error", reason: "LinkageError indicates a serious class-loading/linkage problem, not a normal recoverable business outcome." },
    { prompt: "A remote service call times out and this integration API declares IOException.", answer: "Checked", reason: "The caller may decide to retry or map the checked I/O failure; retry must be bounded and safe." },
    { prompt: "A bank withdrawal exceeds the account balance and should be declined as a normal domain result.", answer: "Unchecked", reason: "This is often best modeled as a domain result; if an exception is used, an application-owned unchecked domain exception is one reasonable choice." },
    { prompt: "Resolving a host name fails with UnknownHostException.", answer: "Checked", reason: "UnknownHostException is a checked IOException subtype and may be handled at the network boundary." },
    { prompt: "A program casts an object to the wrong class due to an unsafe assumption.", answer: "Unchecked", reason: "ClassCastException is unchecked; correct the type design or validate safely." },
    { prompt: "An assertion inside the runtime detects a serious internal invariant failure.", answer: "Error", reason: "AssertionError extends Error and typically indicates a broken invariant, not a routine caller outcome." },
    { prompt: "A constructor receives a null required dependency or an invalid range.", answer: "Unchecked", reason: "Validate constructor preconditions with NullPointerException/IllegalArgumentException or a domain-specific unchecked type." },
    { prompt: "A required driver class cannot be found during reflective loading.", answer: "Checked", reason: "ClassNotFoundException is checked; setup code should handle or declare the configuration failure." },
    { prompt: "A lookup method is called with an invalid negative customer ID, violating its documented precondition.", answer: "Unchecked", reason: "IllegalArgumentException is an unchecked way to report a caller precondition violation; ordinary absence should use Optional or a domain result." },
    { prompt: "A blocking operation is interrupted and declares InterruptedException.", answer: "Checked", reason: "The caller must handle or propagate the interruption and should preserve the thread's interrupt policy." }
  ];

  const debugging = [
    { title: "Divide by zero", code: "int result = 10 / 0;", issue: "Integer division throws ArithmeticException at runtime.", fix: "Validate the divisor or handle the expected zero case before dividing." },
    { title: "Null dereference", code: "String name = null;\nSystem.out.println(name.length());", issue: "Dereferencing null throws NullPointerException.", fix: "Establish a non-null invariant or handle optional absence before calling length()." },
    { title: "Bad array index", code: "int[] scores = {70, 80};\nSystem.out.println(scores[2]);", issue: "The final valid index is length - 1; index 2 is out of bounds.", fix: "Use a valid index or iterate with `i < scores.length`." },
    { title: "Malformed integer", code: "int age = Integer.parseInt(\"twenty\");", issue: "The text is not an integer representation; NumberFormatException is thrown.", fix: "Validate user input and return a useful validation error instead of allowing an uncaught failure." },
    { title: "Unsafe cast", code: "Object value = 42;\nString name = (String) value;", issue: "The runtime value is Integer, so the cast causes ClassCastException.", fix: "Use a correct type or pattern matching with `instanceof` before casting." },
    { title: "Ignored checked exception", code: "Files.readString(Path.of(\"data.txt\"));", issue: "readString may throw checked IOException; the call must be handled or declared.", fix: "Catch IOException where recovery is possible, or add `throws IOException` for propagation." },
    { title: "Empty catch block", code: "try { save(); } catch (IOException ignored) { }", issue: "The failure is swallowed and the caller may assume data was saved.", fix: "Recover, report a failure result, or propagate with useful context; do not silently ignore it." },
    { title: "Catch then return fake success", code: "try { charge(); } catch (Exception e) { return \"PAID\"; }", issue: "The code reports payment success after a failure, risking data and financial corruption.", fix: "Return a failure outcome and preserve diagnostic details." },
    { title: "Catch broad type too early", code: "try { work(); } catch (Exception e) { recover(); }", issue: "Unrelated defects may be incorrectly treated as recoverable.", fix: "Catch the specific expected exception types that this layer can handle." },
    { title: "Lose the original cause", code: "catch (SQLException e) { throw new RuntimeException(\"database error\"); }", issue: "The original SQLException is discarded, hiding root-cause information.", fix: "Wrap it with the cause: `throw new DataAccessFailure(\"...\", e);`." },
    { title: "Catch Error for recovery", code: "try { process(); } catch (OutOfMemoryError e) { return null; }", issue: "Continuing after resource exhaustion is generally unsafe and can hide a compromised process state.", fix: "Avoid ordinary recovery from Error; let the runtime/application shutdown policy handle it." },
    { title: "Wrong catch order", code: "try { work(); } catch (Exception e) { log(e); }\ncatch (IOException e) { retry(); }", issue: "The IOException handler is unreachable because Exception is broader and comes first.", fix: "Catch IOException before Exception, or remove the broad catch." },
    { title: "Illegal related multi-catch", code: "catch (IOException | FileNotFoundException e) { }", issue: "FileNotFoundException is a subclass of IOException, so multi-catch alternatives cannot be related.", fix: "Catch IOException once, or handle the subtype in a separate ordered catch." },
    { title: "Unchecked checked exception declaration", code: "static void load() { Files.readString(Path.of(\"a.txt\")); }", issue: "The method neither catches nor declares IOException.", fix: "Add a focused catch or declare `throws IOException`." },
    { title: "Wrong normal-flow choice", code: "try { return users.get(id); } catch (Exception e) { return null; }", issue: "Broad catch converts defects and operational failures into ambiguous nulls.", fix: "Use a precise not-found result such as Optional, and handle operational failures separately." },
    { title: "Stack trace exposed to client", code: "response.setBody(exception.toString() + stackTrace);", issue: "Internal paths, implementation details, or sensitive data may leak to an API client.", fix: "Return a safe message and correlation ID; retain sanitized diagnostics in protected logs." },
    { title: "Throw from finally", code: "try { save(); } finally { throw new RuntimeException(\"cleanup\"); }", issue: "The finally exception can replace and suppress an exception from save().", fix: "Keep finally cleanup non-throwing when possible; use try-with-resources for AutoCloseable resources." },
    { title: "Unbounded retry", code: "while (true) { try { callRemote(); break; } catch (IOException e) { } }", issue: "An unavailable service can cause an infinite retry loop and resource exhaustion.", fix: "Use a bounded retry policy with backoff, timeout, and idempotency where appropriate." },
    { title: "Return in finally", code: "try { return 1; } finally { return 2; }", issue: "Returning from finally suppresses an earlier return or thrown exception.", fix: "Do not return or throw from finally; keep the original control-flow outcome." },
    { title: "Wrong exception for caller input", code: "if (amount < 0) throw new Error(\"amount\");", issue: "Error is intended for serious JVM/system conditions, not ordinary invalid arguments.", fix: "Throw IllegalArgumentException or return a validation/domain result." }
  ];

  const slides = [
    { title: "Why Exceptions Exist", explain: "A failure should leave normal flow without destroying the whole application when a safe response is possible.", code: "withdraw(5_000); // may fail for a known reason", diagram: "request → validate → failure → safe response", real: "An ATM declines an overdraft without corrupting the account.", tip: "Exceptions represent failures; they do not automatically provide recovery." },
    { title: "What Is an Exception?", explain: "A throwable object describes an abnormal condition and carries control away from the current operation.", code: "throw new IllegalArgumentException(\"amount\");", diagram: "type + message + cause + trace", real: "Invalid request data becomes a useful validation response.", tip: "Use exceptions for exceptional conditions, not ordinary branching." },
    { title: "Throwable Hierarchy", explain: "Throwable branches into Error and Exception; RuntimeException is the unchecked branch under Exception.", code: "Throwable → Exception → RuntimeException", diagram: "Object → Throwable → Exception / Error", real: "Type determines catch compatibility and compiler behavior.", tip: "Remember: Error is unchecked too, but is not RuntimeException." },
    { title: "Errors vs Exceptions", explain: "Errors generally indicate serious JVM or environment problems; exceptions often describe conditions application code can handle.", code: "OutOfMemoryError vs IOException", diagram: "serious runtime condition / application condition", real: "Do not catch Error to pretend the process is healthy.", tip: "The hierarchy is not a simple severity ranking." },
    { title: "Checked Exceptions", explain: "For checked exceptions, Java requires catch or declaration so callers see part of the API contract.", code: "readFile() throws IOException", diagram: "API → catch here or declare onward", real: "A caller may choose another file or report an unavailable resource.", tip: "throws declares propagation; it does not handle." },
    { title: "Unchecked Exceptions", explain: "RuntimeException subtypes need no compiler-enforced declaration and often identify invalid input or broken invariants.", code: "throw new IllegalArgumentException(\"age\");", diagram: "precondition → validation → caller correction", real: "Reject a negative quantity at an API boundary.", tip: "Unchecked does not mean unimportant or ignorable." },
    { title: "Exception Propagation", explain: "An uncaught throwable leaves the current method and each caller is searched until a handler is found.", code: "main → service → repository throws", diagram: "repository ↑ service ↑ request handler", real: "Translate a database exception at a repository boundary.", tip: "Catch where meaningful recovery or translation is possible." },
    { title: "Stack Traces", explain: "The type and message identify the failure; frames show the call chain and source locations.", code: "at app.Service.load(Service.java:24)", diagram: "exception headline → app frame → caller frames", real: "Start at the first relevant application frame.", tip: "Do not send stack traces to public API clients." },
    { title: "Enterprise Handling", explain: "Validate, preserve transactional consistency, translate infrastructure failures, and return safe outcomes.", code: "cause-preserving translation + boundary mapping", diagram: "service → typed failure → API advice → safe response", real: "A gateway timeout is not the same as a declined payment.", tip: "Make retries bounded and safe for duplicate requests." },
    { title: "Key Takeaways", explain: "Catch intentionally, keep diagnostics, preserve causes, and never disguise failures as success.", code: "catch only when you can make a decision", diagram: "expected? → recover / propagate / translate", real: "Keep a request alive while keeping the failure visible.", tip: "Use explicit results when an alternative is ordinary." }
  ];

  const interviews = [
    { q: "What is an exception?", a: "An exception is a Throwable object representing an abnormal condition that interrupts normal execution and may be handled or propagated.", follow: "What information can it carry?", trap: "An exception being thrown does not itself mean a recovery occurred." },
    { q: "What is Throwable?", a: "Throwable is the root type for objects that can be thrown and caught. Its principal branches are Error and Exception.", follow: "Is RuntimeException a direct child of Throwable?", trap: "No: RuntimeException extends Exception." },
    { q: "Error vs Exception?", a: "Error generally signals a serious JVM or environment issue where normal recovery is unreliable; Exception represents conditions application code may handle.", follow: "Should a service catch OutOfMemoryError?", trap: "Do not use Error for ordinary business validation." },
    { q: "Checked vs unchecked exceptions?", a: "Checked exceptions (Exception subtypes other than RuntimeException) require catch-or-declare. RuntimeException subtypes are unchecked. This is a compiler rule, not a severity ranking.", follow: "Give one example of each.", trap: "Error is also unchecked but is a separate branch." },
    { q: "What is exception propagation?", a: "If no matching handler exists in the current method, the method exits exceptionally and the caller's frame is searched, continuing up the call stack.", follow: "What happens if the thread entry point has no handler?", trap: "The compiler cannot guarantee a runtime handler exists." },
    { q: "How do you read a stack trace?", a: "Read the exception type/message, then inspect the first relevant application frame and follow the remaining frames to understand callers.", follow: "Why might line numbers be absent or unusual?", trap: "Do not paste raw stack traces into user-facing responses." },
    { q: "Why not catch Exception everywhere?", a: "A broad catch can hide programming defects, discard important distinctions, and encourage fake success. Catch only failures the layer can handle.", follow: "When is a broad boundary catch appropriate?", trap: "Log-and-rethrow at every layer creates duplicate noise." },
    { q: "What is try-with-resources?", a: "A language construct that closes AutoCloseable resources automatically, including when the try body exits exceptionally.", follow: "How are close failures represented?", trap: "It does not replace exception policy or remove checked failures." },
    { q: "Why preserve a cause when wrapping?", a: "The cause retains the original failure and stack trace so operators can diagnose the underlying issue after abstraction-boundary translation.", follow: "What constructor pattern preserves it?", trap: "Do not build a new message-only exception and discard the cause." },
    { q: "How should Spring Boot map exceptions to HTTP?", a: "Map known application failures at a web boundary such as ControllerAdvice to suitable status and safe response details; log unexpected failures with sanitized context.", follow: "Should every failure be a 500?", trap: "Never expose stack traces or credentials in API responses." },
    { q: "What is the performance cost of exceptions?", a: "Normal control flow is usually cheap; throwing and especially capturing stack traces can be costly. Use exceptions for exceptional conditions and measure before optimizing.", follow: "What could represent routine absence?", trap: "Do not claim exception construction always has one fixed cost across JVMs." },
    { q: "When should checked exceptions be chosen?", a: "Use them when a caller can reasonably recover and the obligation improves the API contract. Avoid forcing boilerplate when callers cannot act meaningfully.", follow: "What alternative types may model routine outcomes?", trap: "Checked does not mean severe." }
  ];

  function makeExample(name, body) {
    return `public class ${name} {\n${body.trim().split("\n").map(line => `    ${line}`).join("\n")}\n}`;
  }

  const examples = [
    { title: "ArithmeticException", name: "ArithmeticExceptionExample", code: makeExample("ArithmeticExceptionExample", `public static void main(String[] args) {
    try { System.out.println(10 / 0); }
    catch (ArithmeticException error) { System.out.println("division by zero handled"); }
}`) },
    { title: "NullPointerException", name: "NullPointerExceptionExample", code: makeExample("NullPointerExceptionExample", `public static void main(String[] args) {
    String name = null;
    try { System.out.println(name.length()); }
    catch (NullPointerException error) { System.out.println("name is missing"); }
}`) },
    { title: "ArrayIndexOutOfBoundsException", name: "ArrayBoundsExceptionExample", code: makeExample("ArrayBoundsExceptionExample", `public static void main(String[] args) {
    int[] values = {4, 8};
    try { System.out.println(values[2]); }
    catch (ArrayIndexOutOfBoundsException error) { System.out.println("index outside array"); }
}`) },
    { title: "NumberFormatException", name: "NumberFormatExceptionExample", code: makeExample("NumberFormatExceptionExample", `public static void main(String[] args) {
    try { System.out.println(Integer.parseInt("abc")); }
    catch (NumberFormatException error) { System.out.println("enter a whole number"); }
}`) },
    { title: "ClassCastException", name: "ClassCastExceptionExample", code: makeExample("ClassCastExceptionExample", `public static void main(String[] args) {
    Object value = Integer.valueOf(12);
    try { String text = (String) value; System.out.println(text); }
    catch (ClassCastException error) { System.out.println("unexpected runtime type"); }
}`) },
    { title: "FileNotFoundException", name: "FileNotFoundExceptionExample", code: makeExample("FileNotFoundExceptionExample", `public static void main(String[] args) {
    try (java.io.FileInputStream input = new java.io.FileInputStream("/__missing_java_demo__/notes.txt")) {
        System.out.println(input.read());
    } catch (java.io.FileNotFoundException error) {
        System.out.println("file is unavailable");
    } catch (java.io.IOException error) {
        System.out.println("could not read file");
    }
}`) },
    { title: "IOException", name: "IOExceptionExample", code: makeExample("IOExceptionExample", `public static void main(String[] args) {
    try {
        java.nio.file.Files.readString(java.nio.file.Path.of("/__missing_java_demo__/data.txt"));
    } catch (java.io.IOException error) {
        System.out.println("I/O operation failed: " + error.getClass().getSimpleName());
    }
}`) },
    { title: "SQLException simulation", name: "SQLExceptionSimulationExample", code: makeExample("SQLExceptionSimulationExample", `static void query() throws java.sql.SQLException {
    throw new java.sql.SQLException("database unavailable");
}
public static void main(String[] args) {
    try { query(); }
    catch (java.sql.SQLException error) { System.out.println("database operation failed"); }
}`) },
    { title: "ATM withdrawal", name: "AtmWithdrawalExample", code: makeExample("AtmWithdrawalExample", `static int withdraw(int balance, int amount) {
    if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
    if (amount > balance) throw new IllegalStateException("insufficient funds");
    return balance - amount;
}
public static void main(String[] args) {
    try { System.out.println(withdraw(2_000, 500)); }
    catch (IllegalArgumentException | IllegalStateException error) { System.out.println("declined: " + error.getMessage()); }
}`) },
    { title: "Banking transaction", name: "BankingTransactionExample", code: makeExample("BankingTransactionExample", `static final class InsufficientFundsException extends Exception {
    InsufficientFundsException() { super("balance is too low"); }
}
static int debit(int balance, int amount) throws InsufficientFundsException {
    if (amount > balance) throw new InsufficientFundsException();
    return balance - amount;
}
public static void main(String[] args) {
    try { System.out.println("remaining=" + debit(100, 25)); }
    catch (InsufficientFundsException error) { System.out.println("declined: " + error.getMessage()); }
}`) },
    { title: "Student portal input", name: "StudentPortalInputExample", code: makeExample("StudentPortalInputExample", `static int parseScore(String input) {
    int score = Integer.parseInt(input);
    if (score < 0 || score > 100) throw new IllegalArgumentException("score must be 0..100");
    return score;
}
public static void main(String[] args) {
    try { System.out.println("score=" + parseScore("87")); }
    catch (IllegalArgumentException error) { System.out.println("invalid score"); }
}`) },
    { title: "E-commerce inventory", name: "EcommerceInventoryExample", code: makeExample("EcommerceInventoryExample", `static int reserve(int stock, int quantity) {
    if (quantity <= 0) throw new IllegalArgumentException("quantity must be positive");
    if (quantity > stock) throw new IllegalStateException("not enough stock");
    return stock - quantity;
}
public static void main(String[] args) {
    try { System.out.println("remaining=" + reserve(9, 2)); }
    catch (IllegalArgumentException | IllegalStateException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Payment gateway timeout", name: "PaymentGatewayExample", code: makeExample("PaymentGatewayExample", `static String charge() throws java.io.IOException {
    throw new java.net.SocketTimeoutException("gateway timed out");
}
public static void main(String[] args) {
    try { System.out.println(charge()); }
    catch (java.io.IOException error) { System.out.println("payment status is unknown; check before retrying"); }
}`) },
    { title: "API failure response", name: "ApiFailureExample", code: makeExample("ApiFailureExample", `static String findOrder(long id) {
    if (id < 1) throw new IllegalArgumentException("invalid order id");
    return "order-" + id;
}
public static void main(String[] args) {
    try { System.out.println(findOrder(0)); }
    catch (IllegalArgumentException error) { System.out.println("HTTP 400: invalid request"); }
}`) },
    { title: "Input validation", name: "InputValidationExceptionExample", code: makeExample("InputValidationExceptionExample", `static String required(String value) {
    if (value == null || value.isBlank()) throw new IllegalArgumentException("name is required");
    return value.trim();
}
public static void main(String[] args) {
    try { System.out.println(required("  Ada  ")); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Stack trace inspection", name: "StackTraceExample", code: makeExample("StackTraceExample", `static void parse() {
    try { Integer.parseInt("bad"); }
    catch (NumberFormatException error) {
        System.out.println(error.getClass().getSimpleName());
        System.out.println(error.getStackTrace()[0].getMethodName());
    }
}
public static void main(String[] args) { parse(); }`) },
    { title: "Exception propagation", name: "ExceptionPropagationExample", code: makeExample("ExceptionPropagationExample", `static void third() throws java.io.IOException { throw new java.io.IOException("read failed"); }
static void second() throws java.io.IOException { third(); }
static void first() throws java.io.IOException { second(); }
public static void main(String[] args) {
    try { first(); }
    catch (java.io.IOException error) { System.out.println("handled at entry point"); }
}`) },
    { title: "Multi-method call chain", name: "MultiMethodExceptionExample", code: makeExample("MultiMethodExceptionExample", `static void repository() throws java.io.IOException { throw new java.io.IOException("offline"); }
static void service() throws java.io.IOException { repository(); }
static void controller() throws java.io.IOException { service(); }
public static void main(String[] args) {
    try { controller(); }
    catch (java.io.IOException error) { System.out.println("boundary returned a safe failure"); }
}`) },
    { title: "Enterprise logging", name: "EnterpriseLoggingExample", code: makeExample("EnterpriseLoggingExample", `static final java.util.logging.Logger LOG = java.util.logging.Logger.getLogger("orders");
static void load() throws java.io.IOException { throw new java.io.IOException("storage unavailable"); }
public static void main(String[] args) {
    try { load(); }
    catch (java.io.IOException error) {
        LOG.warning(() -> "order lookup failed: " + error.getClass().getSimpleName());
        System.out.println("request failed; reference=ORD-17");
    }
}`) },
    { title: "Database connection failure", name: "DatabaseConnectionFailureExample", code: makeExample("DatabaseConnectionFailureExample", `static void connect() throws java.sql.SQLException {
    throw new java.sql.SQLException("connection refused", "08001");
}
public static void main(String[] args) {
    try { connect(); }
    catch (java.sql.SQLException error) {
        System.out.println("database unavailable; state=" + error.getSQLState());
    }
}`) },
    { title: "Network failure", name: "NetworkFailureExample", code: makeExample("NetworkFailureExample", `static void request() throws java.net.SocketTimeoutException {
    throw new java.net.SocketTimeoutException("request exceeded deadline");
}
public static void main(String[] args) {
    try { request(); }
    catch (java.net.SocketTimeoutException error) { System.out.println("upstream timeout; retry policy decides next step"); }
}`) },
    { title: "Spring Boot service pattern (standalone)", name: "SpringServiceExceptionExample", code: makeExample("SpringServiceExceptionExample", `static final class OrderNotFoundException extends RuntimeException {
    OrderNotFoundException(long id) { super("order not found: " + id); }
}
static final class OrderService {
    String get(long id) {
        if (id != 7) throw new OrderNotFoundException(id);
        return "order-7";
    }
}
public static void main(String[] args) {
    try { System.out.println(new OrderService().get(8)); }
    catch (OrderNotFoundException error) { System.out.println("safe not-found response"); }
}`) },
    { title: "Repository boundary", name: "RepositoryExceptionExample", code: makeExample("RepositoryExceptionExample", `static final class DataAccessFailure extends RuntimeException {
    DataAccessFailure(String message, Throwable cause) { super(message, cause); }
}
static String load() {
    try { throw new java.sql.SQLException("connection refused"); }
    catch (java.sql.SQLException error) { throw new DataAccessFailure("could not load record", error); }
}
public static void main(String[] args) {
    try { load(); }
    catch (DataAccessFailure error) { System.out.println(error.getMessage() + "; cause=" + error.getCause().getClass().getSimpleName()); }
}`) },
    { title: "Controller boundary", name: "ControllerExceptionExample", code: makeExample("ControllerExceptionExample", `static String toHttpStatus(RuntimeException error) {
    if (error instanceof IllegalArgumentException) return "400 Bad Request";
    if (error instanceof IllegalStateException) return "409 Conflict";
    return "500 Internal Server Error";
}
public static void main(String[] args) {
    RuntimeException error = new IllegalArgumentException("bad input");
    System.out.println(toHttpStatus(error));
}`) },
    { title: "Validation failure", name: "ValidationFailureExample", code: makeExample("ValidationFailureExample", `record Registration(String email) {
    Registration {
        if (email == null || !email.contains("@")) throw new IllegalArgumentException("valid email required");
    }
}
public static void main(String[] args) {
    try { System.out.println(new Registration("ada@example.test")); }
    catch (IllegalArgumentException error) { System.out.println("validation failed: " + error.getMessage()); }
}`) },
    { title: "Record-based result", name: "RecordExceptionResultExample", code: makeExample("RecordExceptionResultExample", `record Result(boolean success, String message) {}
static Result withdraw(int balance, int amount) {
    if (amount <= 0) return new Result(false, "amount must be positive");
    if (amount > balance) return new Result(false, "insufficient funds");
    return new Result(true, "remaining=" + (balance - amount));
}
public static void main(String[] args) {
    Result result = withdraw(100, 30);
    System.out.println(result.message());
}`) },
    { title: "Optional usage", name: "OptionalUsageExample", code: makeExample("OptionalUsageExample", `static java.util.Optional<String> findUser(int id) {
    return id == 1 ? java.util.Optional.of("Ada") : java.util.Optional.empty();
}
public static void main(String[] args) {
    System.out.println(findUser(2).orElse("not found"));
}`) },
    { title: "Stream processing", name: "StreamExceptionExample", code: makeExample("StreamExceptionExample", `static java.util.Optional<Integer> parse(String value) {
    try { return java.util.Optional.of(Integer.parseInt(value)); }
    catch (NumberFormatException error) { return java.util.Optional.empty(); }
}
public static void main(String[] args) {
    var values = java.util.List.of("12", "bad", "7").stream()
        .map(StreamExceptionExample::parse)
        .flatMap(java.util.Optional::stream)
        .toList();
    System.out.println(values);
}`) },
    { title: "Enterprise exception design", name: "EnterpriseExceptionDesignExample", code: makeExample("EnterpriseExceptionDesignExample", `static final class PaymentUnavailableException extends RuntimeException {
    PaymentUnavailableException(String message, Throwable cause) { super(message, cause); }
}
static String authorize() {
    try { throw new java.io.IOException("gateway timeout"); }
    catch (java.io.IOException cause) { throw new PaymentUnavailableException("payment provider unavailable", cause); }
}
public static void main(String[] args) {
    try { authorize(); }
    catch (PaymentUnavailableException error) {
        System.out.println(error.getMessage() + "; root=" + error.getCause().getClass().getSimpleName());
    }
}`) },
    { title: "Complete ATM simulation", name: "CompleteAtmSimulationExample", code: makeExample("CompleteAtmSimulationExample", `static final class Account {
    private int balance;
    Account(int balance) {
        if (balance < 0) throw new IllegalArgumentException("invalid opening balance");
        this.balance = balance;
    }
    int withdraw(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        if (amount > balance) throw new IllegalStateException("insufficient funds");
        balance -= amount;
        return balance;
    }
}
static Account lookup(String id) {
    if (!"A-17".equals(id)) throw new java.util.NoSuchElementException("account not found");
    return new Account(8_000);
}
public static void main(String[] args) {
    try {
        Account account = lookup("A-17");
        System.out.println("Approved; remaining=" + account.withdraw(2_000));
    } catch (IllegalArgumentException | IllegalStateException | java.util.NoSuchElementException error) {
        System.out.println("Declined: " + error.getMessage());
    }
}`) }
  ];

  const predictionChoices = [["A", "Prints the described output"], ["B", "Compile-time error"], ["C", "Runtime exception"]];
  const decisionChoices = ["Checked", "Unchecked", "Error"];

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function readProgress(key, target) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) saved.filter(value => typeof value === "string").forEach(value => target.add(value));
    } catch (error) {
      storageAvailable = false;
      console.warn(`Could not restore ${key}:`, error);
    }
  }

  function saveProgress(key, target) {
    try {
      localStorage.setItem(key, JSON.stringify([...target]));
    } catch (error) {
      storageAvailable = false;
      console.warn(`Could not save ${key}:`, error);
    }
  }

  readProgress(quizKey, quizDone);
  readProgress(decisionKey, decisionDone);
  readProgress(predictionKey, predictionDone);

  function updateScore(message) {
    const score = quizDone.size;
    document.getElementById("exception-quiz-score").textContent = `${score} / ${quizzes.length}`;
    document.getElementById("exception-quiz-progress").value = score;
    document.getElementById("exception-xp").textContent = `${score * 10 + decisionDone.size * 5 + predictionDone.size * 3} XP`;
    document.getElementById("exception-challenge-count").textContent = `${decisionDone.size} / ${decisions.length} design challenges`;
    const announcement = document.getElementById("exception-quiz-announcement");
    if (message) announcement.textContent = message;
    else if (!storageAvailable) announcement.textContent = "Progress is tracked for this visit, but browser storage is unavailable.";
    else if (score === quizzes.length) announcement.textContent = "All quiz checkpoints complete. Your progress is saved on this device.";
  }

  function renderScenarios() {
    const grid = document.getElementById("scenario-grid");
    scenarios.forEach((scenario, index) => {
      const detailsId = `exception-scenario-${index + 1}`;
      const card = document.createElement("article");
      card.className = "scenario-card";
      card.innerHTML = `<h3>${escapeHtml(scenario.title)}</h3><p>${escapeHtml(scenario.problem)}</p><button class="reveal-button scenario-reveal" type="button" aria-expanded="false" aria-controls="${detailsId}">Explore failure response</button><div class="scenario-details" id="${detailsId}" hidden><p><strong>Response strategy:</strong> ${escapeHtml(scenario.response)}</p></div>`;
      grid.append(card);
    });
  }

  function renderExamples() {
    const list = document.getElementById("example-list");
    examples.forEach((example, index) => {
      const card = document.createElement("article");
      card.className = "exception-example-card";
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
      card.innerHTML = `<h3>${index + 1}. Choose a throwable category</h3><p>${escapeHtml(item.prompt)}</p><div class="decision-options">${decisionChoices.map(choice => `<button type="button" data-decision="${index}" data-answer="${choice}" ${done ? "disabled" : ""}>${choice}</button>`).join("")}</div><p class="interactive-feedback" data-decision-feedback="${index}" role="status" aria-live="polite">${done ? `Completed. ${escapeHtml(item.reason)}` : "Choose a category to reveal the reasoning."}</p>`;
      list.append(card);
    });
  }

  function renderDebugging() {
    const list = document.getElementById("debug-list");
    debugging.forEach((item, index) => {
      const detailsId = `exception-debug-${index + 1}`;
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><button class="reveal-button debug-reveal" type="button" aria-expanded="false" aria-controls="${detailsId}">Reveal cause and fix</button><div class="scenario-details" id="${detailsId}" hidden><p><strong>Root cause:</strong> ${escapeHtml(item.issue)}</p><p><strong>Fix:</strong> ${escapeHtml(item.fix)}</p></div>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderSlides() {
    const container = document.getElementById("slide-container");
    const dots = document.getElementById("slide-dots");
    slides.forEach((slide, index) => {
      const article = document.createElement("article");
      const diagram = slide.diagram.split(/\s*(?:→|←)\s*/).filter(Boolean).map((part, partIndex) => `${partIndex ? '<span class="slide-diagram-arrow" aria-hidden="true">→</span>' : ""}<span class="slide-diagram-node">${escapeHtml(part)}</span>`).join("");
      article.className = `slide${index === 0 ? " active" : ""}`;
      article.id = `exception-slide-${index + 1}`;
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
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.q)}</h3><p><strong>Model answer:</strong> ${escapeHtml(item.a)}</p><div class="interview-extra" hidden><p><strong>Follow-up:</strong> ${escapeHtml(item.follow)}</p><p><strong>Interview trap:</strong> ${escapeHtml(item.trap)}</p></div>`;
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
        saveProgress(quizKey, quizDone);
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

    const scenarioReveal = target.closest(".scenario-reveal, .debug-reveal");
    if (scenarioReveal) {
      const panel = document.getElementById(scenarioReveal.getAttribute("aria-controls"));
      const expanded = scenarioReveal.getAttribute("aria-expanded") === "true";
      scenarioReveal.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
      scenarioReveal.textContent = expanded
        ? (scenarioReveal.classList.contains("debug-reveal") ? "Reveal cause and fix" : "Explore failure response")
        : (scenarioReveal.classList.contains("debug-reveal") ? "Hide cause and fix" : "Hide details");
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
        saveProgress(predictionKey, predictionDone);
        feedback.textContent = `Correct! ${item.explanation}`;
        feedback.classList.add("is-correct");
        card.classList.add("is-correct");
        card.querySelectorAll("[data-prediction]").forEach(button => { button.disabled = true; });
        updateScore(`Prediction ${predictionDone.size} of ${predictions.length} solved. ${item.explanation}`);
      } else {
        feedback.textContent = `Not quite. Review the Java rule and try again. ${item.explanation}`;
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
      saveProgress(decisionKey, decisionDone);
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

    const filterButton = target.closest("[data-exception-filter]");
    if (filterButton) {
      const filter = filterButton.dataset.exceptionFilter;
      document.querySelectorAll(".compare-filter").forEach(button => {
        button.setAttribute("aria-pressed", String(button === filterButton));
      });
      document.querySelectorAll("#exception-comparison [data-kind]").forEach(cell => {
        cell.dataset.highlight = String(filter !== "all" && cell.dataset.kind === filter);
      });
      return;
    }
  });

  document.getElementById("lifecycle-run").addEventListener("click", () => {
    const result = document.getElementById("lifecycle-result");
    result.textContent = "1. Operation fails → 2. Throwable object is raised → 3. JVM searches this frame → 4. Search callers → 5. Handle or report uncaught.";
    result.classList.remove("is-active");
    void result.offsetWidth;
    result.classList.add("is-active");
  });

  document.getElementById("strategy-run").addEventListener("click", () => {
    const responses = {
      input: "Validate at the request boundary; return a clear 400-style validation response. Do not send a stack trace to the client.",
      timeout: "Apply a bounded, idempotent retry policy if safe; otherwise translate the timeout and return an explicit unavailable/unknown outcome.",
      bug: "Fix the violated invariant. Let the failure reach a boundary that logs sanitized diagnostics and returns a generic safe response.",
      "not-found": "If absence is routine, return Optional or a domain result; at an API boundary map the outcome to a safe not-found response."
    };
    document.getElementById("strategy-result").textContent = responses[document.getElementById("strategy-scenario").value];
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
