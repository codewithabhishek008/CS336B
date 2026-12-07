(() => {
  const keys = {
    quiz: "java-user-defined-exceptions-quizzes-v1",
    prediction: "java-user-defined-exceptions-predictions-v1",
    design: "java-user-defined-exceptions-design-v1"
  };
  const completed = {
    quiz: new Set(),
    prediction: new Set(),
    design: new Set()
  };
  let slideIndex = 0;
  let storageAvailable = true;

  const scenarios = [
    { title: "Banking", problem: "A withdrawal exceeds the account's available funds.", answer: "Use InsufficientBalanceException with code BANK_101. Validate before mutating balance; map to a safe business-decline response." },
    { title: "ATM", problem: "The account lookup succeeds but the account is frozen.", answer: "Use an account-state/business exception when this outcome needs distinct policy. Do not treat it as a technical outage." },
    { title: "E-commerce", problem: "Checkout requests more inventory than is available.", answer: "ProductOutOfStockException can include a SKU and safe availability detail; map it to a conflict response." },
    { title: "Hospital", problem: "A required patient record is not found.", answer: "PatientNotFoundException communicates the lookup outcome. Avoid exposing protected patient information in its message." },
    { title: "Airline reservation", problem: "Another request reserves the selected seat just before confirmation.", answer: "SeatUnavailableException names the concurrency-sensitive business outcome; ensure the transaction does not partially confirm." },
    { title: "Student portal", problem: "Registration violates the minimum-age policy.", answer: "InvalidAgeException or a validation result communicates the policy. Prefer a safe, actionable message and stable code." }
  ];

  const quizzes = [
    { prompt: "What is a user-defined exception?", choices: ["An application-owned Throwable subclass", "A Java compiler warning", "A special return value", "A database table"], answer: "An application-owned Throwable subclass", explanation: "A custom exception class extends an appropriate exception type and adds useful application meaning." },
    { prompt: "What must a custom exception extend to be throwable?", choices: ["Exception, RuntimeException, or another Throwable subtype", "Any class", "Only Object", "An interface"], answer: "Exception, RuntimeException, or another Throwable subtype", explanation: "Only Throwable instances may be thrown." },
    { prompt: "How do you make a custom exception checked?", choices: ["Extend Exception (not RuntimeException)", "Extend RuntimeException", "Implement Serializable", "Add a message field"], answer: "Extend Exception (not RuntimeException)", explanation: "Checked custom exceptions extend Exception outside the RuntimeException branch." },
    { prompt: "How do you make a custom exception unchecked?", choices: ["Extend RuntimeException", "Extend IOException", "Extend Object", "Use a static class"], answer: "Extend RuntimeException", explanation: "RuntimeException and its subclasses are unchecked." },
    { prompt: "What does `super(message)` do in an exception constructor?", choices: ["Stores the message in the superclass Throwable", "Logs the exception", "Catches the exception", "Adds an HTTP status"], answer: "Stores the message in the superclass Throwable", explanation: "Throwable exposes the message through getMessage()." },
    { prompt: "What is the benefit of InsufficientBalanceException over generic Exception?", choices: ["It communicates a specific business outcome", "It guarantees the method is faster", "It suppresses the stack trace", "It is always checked"], answer: "It communicates a specific business outcome", explanation: "Callers, tests, and API handlers can distinguish the withdrawal rule from unrelated failures." },
    { prompt: "When is a checked custom exception appropriate?", choices: ["When caller acknowledgement and recovery are part of the API contract", "For every runtime bug", "Only in Spring controllers", "When no caller can handle it"], answer: "When caller acknowledgement and recovery are part of the API contract", explanation: "Choose checked when compiler enforcement creates useful caller responsibility." },
    { prompt: "Which layer should normally map application failures to HTTP status codes?", choices: ["Web boundary such as ControllerAdvice", "Domain entity constructor", "JDBC driver", "Every service method"], answer: "Web boundary such as ControllerAdvice", explanation: "Central mapping keeps transport concerns out of domain and service logic." },
    { prompt: "How should a wrapper exception preserve a low-level failure?", choices: ["Pass it as the cause", "Copy only its message", "Discard it", "Put its stack trace in the client response"], answer: "Pass it as the cause", explanation: "The cause chain preserves the original type and diagnostic stack." },
    { prompt: "What is a stable error code useful for?", choices: ["Client handling, monitoring, and support lookup", "Replacing the exception cause", "Hiding all logs", "Enforcing checked exceptions"], answer: "Client handling, monitoring, and support lookup", explanation: "Codes provide a stable machine-readable identifier across messages and logs." },
    { prompt: "Which exception hierarchy is a reasonable starting point?", choices: ["ApplicationException with business and technical branches", "One class per method call", "Every exception extends Error", "No superclass; plain objects"], answer: "ApplicationException with business and technical branches", explanation: "A shallow hierarchy can group related failures where shared policy is useful." },
    { prompt: "Should every custom exception contain an HTTP status?", choices: ["Usually no; map to HTTP at the web boundary", "Yes, always", "Only checked exceptions", "Only database exceptions"], answer: "Usually no; map to HTTP at the web boundary", explanation: "Transport-independent exceptions make domain/application code easier to reuse." },
    { prompt: "What is the danger of `throw new Exception(\"failed\")` for every business rule?", choices: ["It hides meaning and forces broad handling", "It preserves a cause automatically", "It cannot compile", "It is always unchecked"], answer: "It hides meaning and forces broad handling", explanation: "Specific standard or domain types make caller decisions clearer." },
    { prompt: "What should a public error message avoid?", choices: ["Secrets, raw SQL, and internal stack traces", "A stable error code", "A safe explanation", "A trace identifier"], answer: "Secrets, raw SQL, and internal stack traces", explanation: "Keep detailed diagnostics in protected telemetry and return safe client information." },
    { prompt: "What should an exception hierarchy be based on?", choices: ["Shared handling policy or meaningful domain grouping", "Alphabetical class names", "Package size", "Every possible sentence"], answer: "Shared handling policy or meaningful domain grouping", explanation: "A hierarchy should provide useful grouping, not taxonomy for its own sake." },
    { prompt: "What should happen to technical causes during translation?", choices: ["Preserve them for diagnosis", "Erase them", "Convert them to HTTP text", "Send stack trace to the client"], answer: "Preserve them for diagnosis", explanation: "Cause chaining enables root-cause analysis across abstraction layers." },
    { prompt: "How often should an exception generally be logged in a layered application?", choices: ["At the boundary with useful context, avoiding duplicate logs", "At every method that propagates it", "Never", "Only in the constructor"], answer: "At the boundary with useful context, avoiding duplicate logs", explanation: "Log where there is actionable context and a reporting decision." },
    { prompt: "What is a business exception?", choices: ["A named domain rule or business outcome", "Any IOException", "A JVM Error", "An HTTP response object"], answer: "A named domain rule or business outcome", explanation: "It communicates application/domain meaning such as a booking conflict." },
    { prompt: "What is a technical exception?", choices: ["An infrastructure or integration failure", "A pricing rule", "An invalid age", "A UI validation label"], answer: "An infrastructure or integration failure", explanation: "Database, network, and storage failures are technical concerns." },
    { prompt: "Where should a database exception be translated if application meaning is added?", choices: ["At a repository/adapter boundary, preserving the cause", "In every controller", "In the REST JSON serializer", "Never"], answer: "At a repository/adapter boundary, preserving the cause", explanation: "Translate when it prevents infrastructure leakage and keeps the lower-level cause." },
    { prompt: "Which custom exception parent makes all children checked?", choices: ["A parent that extends Exception outside RuntimeException", "A parent that extends RuntimeException", "Object", "Error"], answer: "A parent that extends Exception outside RuntimeException", explanation: "Subclasses inherit the checked/unchecked classification from their hierarchy." },
    { prompt: "Should a routine missing search result always throw?", choices: ["No, Optional or a result can model normal absence", "Yes, always", "Only in repositories", "Only checked"], answer: "No, Optional or a result can model normal absence", explanation: "Exceptions usually fit exceptional failures better than expected alternatives." },
    { prompt: "What information belongs in a REST error response?", choices: ["Stable code, safe message, timestamp/trace ID", "Full SQL and credentials", "Java stack trace", "Internal file paths"], answer: "Stable code, safe message, timestamp/trace ID", explanation: "Structured but safe data supports clients and production support." },
    { prompt: "What is the main reason for `serialVersionUID` on an exception class?", choices: ["Java serialization compatibility", "HTTP mapping", "Compiler catch enforcement", "Logging"], answer: "Java serialization compatibility", explanation: "Exception classes are serializable through Throwable; a declared UID makes compatibility explicit when serialization is relevant." },
    { prompt: "Which constructor is useful when wrapping an underlying exception?", choices: ["A constructor accepting message and cause", "A no-argument constructor only", "A constructor that prints the cause", "A constructor that catches Throwable"], answer: "A constructor accepting message and cause", explanation: "Use `super(message, cause)` so the original error remains diagnosable." }
  ];

  const predictionChoices = [["A", "Normal completion / expected message"], ["B", "Checked compiler obligation"], ["C", "Custom or standard exception propagates"]];
  const predictions = [
    { title: "Checked exception", code: "class InvalidAgeException extends Exception { }\nstatic void check(int age) { if (age < 18) throw new InvalidAgeException(); }", answer: "B", explanation: "The checked exception must be caught or declared by check()." },
    { title: "Checked declaration and catch", code: "static void check() throws InvalidAgeException { throw new InvalidAgeException(); }\ntry { check(); } catch (InvalidAgeException e) { System.out.print(e.getMessage()); }", answer: "A", explanation: "The checked type is declared and caught; the catch prints the message (null if no message was supplied)." },
    { title: "Runtime custom exception", code: "class OutOfStockException extends RuntimeException { }\nstatic void buy() { throw new OutOfStockException(); }", answer: "C", explanation: "RuntimeException subclasses are unchecked and propagate unless a handler catches them." },
    { title: "Cause chaining", code: "try { throw new java.io.IOException(\"disk\"); }\ncatch (java.io.IOException e) { throw new IllegalStateException(\"load failed\", e); }", answer: "C", explanation: "An IllegalStateException propagates with IOException preserved as its cause." },
    { title: "Specific catch", code: "try { throw new SeatUnavailableException(\"12A\"); }\ncatch (SeatUnavailableException e) { System.out.print(e.getCode()); }", answer: "A", explanation: "The matching handler catches the custom exception and prints its code." },
    { title: "Wrong catch type", code: "try { throw new ProductNotFoundException(\"P-3\"); }\ncatch (IOException e) { }", answer: "C", explanation: "The unrelated IOException catch does not match; the custom runtime failure propagates." },
    { title: "Checked custom parent", code: "class StoreException extends Exception { }\nstatic void load() { throw new StoreException(); }", answer: "B", explanation: "StoreException is checked; load must catch or declare it." },
    { title: "Unchecked custom parent", code: "class StoreException extends RuntimeException { }\nstatic void load() { throw new StoreException(); }", answer: "C", explanation: "The exception compiles without a throws clause and propagates at runtime." },
    { title: "Message forwarding", code: "class InvalidUserException extends RuntimeException { InvalidUserException(String m) { super(m); } }\nthrow new InvalidUserException(\"USER_201\");", answer: "C", explanation: "The custom exception propagates; its message is USER_201." },
    { title: "Cause constructor", code: "class DataFailure extends RuntimeException { DataFailure(String m, Throwable c) { super(m, c); } }\nthrow new DataFailure(\"read\", new IOException(\"offline\"));", answer: "C", explanation: "DataFailure propagates with IOException available from getCause()." },
    { title: "Generic exception compile contract", code: "static void save() throws Exception { }\nstatic void caller() { save(); }", answer: "B", explanation: "The caller must catch or declare the broad checked Exception." },
    { title: "Subtyping handler", code: "try { throw new InsufficientBalanceException(\"BANK_101\", \"declined\"); }\ncatch (BusinessException e) { System.out.print(e.getCode()); }", answer: "A", explanation: "A catch for the custom superclass handles its child and prints the inherited code." },
    { title: "Throw after catch", code: "try { throw new ProductOutOfStockException(\"SKU\"); }\ncatch (BusinessException e) { System.out.print(\"handled\"); }", answer: "A", explanation: "The compatible superclass handler catches the custom exception." },
    { title: "Wrapped cause message", code: "try { throw new DataFailure(\"load\", new IOException(\"disk\")); }\ncatch (DataFailure e) { System.out.print(e.getCause().getMessage()); }", answer: "A", explanation: "The caught wrapper exposes its IOException cause, so disk is printed." },
    { title: "Checked multi-catch", code: "static void query() throws IOException, SQLException { }\ntry { query(); } catch (IOException | SQLException e) { System.out.print(\"mapped\"); }", answer: "A", explanation: "The unrelated checked types are both declared and handled by a legal multi-catch." },
    { title: "Parent-child multi-catch", code: "try { throw new FileNotFoundException(); }\ncatch (IOException | FileNotFoundException e) { }", answer: "B", explanation: "The alternatives are related by subtyping; FileNotFoundException is already covered by IOException." },
    { title: "Exception code", code: "var error = new ApiException(\"ORDER_301\", \"missing\");\nSystem.out.print(error.getCode());", answer: "A", explanation: "The accessor returns ORDER_301." },
    { title: "Controller boundary", code: "try { service(); } catch (BusinessException e) { return map(e); }", answer: "A", explanation: "The matching boundary translates the business failure into a response." },
    { title: "Cause discarded", code: "catch (SQLException e) { throw new StoreException(e.getMessage()); }", answer: "C", explanation: "The new exception propagates but the original cause is lost because it was not passed to a cause constructor." },
    { title: "No matching handler", code: "try { throw new UserAlreadyExistsException(\"USER_201\"); }\ncatch (ProductNotFoundException e) { }", answer: "C", explanation: "The unrelated catch does not match, so UserAlreadyExistsException propagates." }
  ];

  const detective = [
    { title: "Generic bank decline", requirement: "A withdrawal exceeds available balance and the caller must return BANK_101.", code: "throw new Exception(\"failed\");", cause: "The generic checked type hides which banking rule failed.", type: "InsufficientBalanceException", name: "InsufficientBalanceException", message: "Withdrawal exceeds available balance.", prevention: "Validate balance before mutation and include the stable BANK_101 code." },
    { title: "Age policy", requirement: "A student below the minimum registration age is rejected.", code: "if (age < 16) throw new RuntimeException(\"bad\");", cause: "The type and message do not identify the violated enrollment rule.", type: "InvalidAgeException", name: "InvalidAgeException", message: "Student must meet the minimum registration age.", prevention: "Validate at the registration boundary and map to a field-level response." },
    { title: "Missing product", requirement: "A requested product identifier has no matching record.", code: "throw new Exception(\"not found\");", cause: "A generic failure does not tell a caller which resource is absent.", type: "ProductNotFoundException", name: "ProductNotFoundException", message: "Product was not found.", prevention: "Use a domain type or normal Optional result if absence is expected." },
    { title: "Seat race", requirement: "A seat became unavailable between selection and commit.", code: "throw new IllegalStateException(\"no\");", cause: "The current-state type omits the reservation conflict as a stable business outcome.", type: "SeatUnavailableException", name: "SeatUnavailableException", message: "The selected seat is no longer available.", prevention: "Enforce availability transactionally and return a conflict response." },
    { title: "Duplicate user", requirement: "Registration email conflicts with an existing user.", code: "throw new Exception(\"exists\");", cause: "A vague exception prevents registration-specific handling.", type: "UserAlreadyExistsException", name: "UserAlreadyExistsException", message: "An account already uses this email.", prevention: "Enforce a database uniqueness constraint and map the conflict safely." },
    { title: "Technical wrapper", requirement: "A JDBC failure crosses into an application service.", code: "catch (SQLException e) { throw new StoreException(e.getMessage()); }", cause: "The wrapper drops the SQLException cause and vendor diagnostics.", type: "DataAccessFailure", name: "DataAccessFailure", message: "Could not complete the data operation.", prevention: "Add a constructor accepting cause and call super(message, cause)." },
    { title: "Wrong HTTP coupling", requirement: "Domain policy must be reusable in a worker and a REST API.", code: "throw new ResponseStatusException(HttpStatus.CONFLICT);", cause: "A core service now depends on web transport types.", type: "BusinessException", name: "Domain-specific exception", message: "A safe domain message plus stable error code.", prevention: "Map the domain type to HTTP in ControllerAdvice." },
    { title: "Unhelpful code", requirement: "Support needs a stable identifier for an order lookup miss.", code: "throw new OrderNotFoundException(\"missing\");", cause: "The exception name helps, but there is no stable code for dashboards or clients.", type: "OrderNotFoundException with ORDER_301", name: "OrderNotFoundException", message: "Order was not found.", prevention: "Add a documented code and trace ID at the response boundary." },
    { title: "Technical outage mislabeled", requirement: "A repository times out connecting to the database.", code: "throw new CustomerNotFoundException(id);", cause: "A connectivity failure is falsely reported as business absence.", type: "DataAccessFailure", name: "DatabaseUnavailableException or DataAccessFailure", message: "Service temporarily unavailable.", prevention: "Preserve SQLException and distinguish outage from an empty lookup." },
    { title: "Empty exception class", requirement: "Invalid account state must be throwable and categorized.", code: "class AccountProblem { }", cause: "The class does not extend Throwable and cannot be thrown/caught.", type: "IllegalAccountStateException", name: "AccountStateException extends RuntimeException", message: "Account operation is unavailable in the current state.", prevention: "Extend a suitable exception parent and define an intentional API." },
    { title: "Lost cause during translation", requirement: "A technical failure is wrapped with business context.", code: "throw new TransferFailedException(\"transfer failed\");", cause: "The low-level exception is not attached to the new exception.", type: "TransferFailedException with cause", name: "TransferFailedException", message: "Transfer could not be completed.", prevention: "Use a message-and-cause constructor and preserve the original throwable." },
    { title: "Raw SQL exposed", requirement: "A public response must be safe while operators retain details.", code: "return error.getMessage(); // contains SQL and schema", cause: "Internal database details leak to the client.", type: "Safe ApiError response", name: "Structured error response", message: "A stable code, safe message, and trace ID.", prevention: "Log sanitized diagnostics internally and map to a generic public message." },
    { title: "Overly broad hierarchy", requirement: "A handler needs to distinguish payment declines and network outages.", code: "class AppException extends Exception { }", cause: "A single type carries no useful distinction for different recovery policies.", type: "BusinessException and TechnicalException families", name: "Focused shallow hierarchy", message: "Specific leaf names and codes.", prevention: "Add hierarchy only around shared handling policy." },
    { title: "Duplicate logging", requirement: "One service call crosses three layers before failing.", code: "catch (Exception e) { log(e); throw e; } // repeated each layer", cause: "The same stack is logged repeatedly without new context.", type: "Propagated application exception", name: "Exception with cause/context", message: "Log once at the actionable boundary.", prevention: "Only catch to recover, translate, or add meaningful context." },
    { title: "Missing safe message", requirement: "A customer receives an error for a declined withdrawal.", code: "throw new InsufficientBalanceException(\"x\");", cause: "The message is not actionable or suitable for a user-facing mapping.", type: "InsufficientBalanceException", name: "InsufficientBalanceException", message: "Withdrawal exceeds available balance.", prevention: "Use safe business language and keep sensitive account details out." },
    { title: "Checked API burden", requirement: "A framework service forces every caller to handle dozens of unrelated cases.", code: "throws Exception", cause: "The broad checked contract spreads low-level detail and boilerplate.", type: "Specific exception or unchecked application hierarchy", name: "Narrow meaningful type", message: "A concise contract specific to the failure.", prevention: "Choose checked only when enforced caller recovery is useful." },
    { title: "No constructor message", requirement: "The API handler needs a useful description from a custom exception.", code: "class InvalidUserException extends RuntimeException { }", cause: "No message/cause constructor exists to carry safe context.", type: "InvalidUserException with constructors", name: "InvalidUserException", message: "User details are invalid.", prevention: "Add message and cause constructors; avoid storing duplicate Throwable state." },
    { title: "Wrong parent type", requirement: "A routine order validation failure is modeled as a JVM Error.", code: "class InvalidOrderException extends Error { }", cause: "Error signals a serious JVM/environment condition, not ordinary domain validation.", type: "InvalidOrderException extends RuntimeException", name: "InvalidOrderException", message: "Order fields do not satisfy requirements.", prevention: "Choose Exception or RuntimeException according to the caller contract." },
    { title: "Missing original technical type", requirement: "A technical exception should be correlated in monitoring.", code: "throw new CacheException(\"cache unavailable\");", cause: "The message alone does not preserve the provider cause or stable support identifier.", type: "CacheFailure with cause and code", name: "CacheFailure", message: "Caching service temporarily unavailable.", prevention: "Keep cause, stable code, and correlation ID in structured telemetry." },
    { title: "Every absence thrown", requirement: "A product search returns no result during normal browsing.", code: "throw new ProductNotFoundException(id); // every empty search", cause: "Normal absence is treated as an exceptional path even when expected.", type: "Optional<Product> or search result", name: "Normal result type", message: "No exception message needed for expected absence.", prevention: "Reserve exceptions for exceptional failures; model routine alternatives explicitly." }
  ];

  const designChallenges = [
    { prompt: "A legacy import API can fail to read a file, and each caller can choose a fallback.", answer: "Checked Exception", reason: "An IOException-derived custom type can make recoverable caller responsibility explicit." },
    { prompt: "A withdrawal violates an invariant and a Spring API maps it centrally.", answer: "Runtime Exception", reason: "A domain runtime exception is commonly used for business validation with centralized advice mapping." },
    { prompt: "A list mutation is unsupported by Java's immutable List.of result.", answer: "Existing Java Exception", reason: "UnsupportedOperationException already precisely names the standard failure." },
    { prompt: "An enrollment method rejects a negative age as a violated caller precondition.", answer: "Existing Java Exception", reason: "IllegalArgumentException already communicates an invalid argument." },
    { prompt: "Seat allocation conflicts need a stable name that several clients handle differently.", answer: "Runtime Exception", reason: "SeatUnavailableException gives all callers a domain-specific type without forcing boilerplate." },
    { prompt: "A plugin loading library requires every caller to handle a missing external class and choose fallback.", answer: "Checked Exception", reason: "A checked ClassNotFoundException-style contract may make a deliberate recovery obligation useful." },
    { prompt: "A required object is null at a public method boundary.", answer: "Existing Java Exception", reason: "NullPointerException via Objects.requireNonNull is an established precondition signal." },
    { prompt: "A payment gateway outage must preserve the IOException cause while adding application context.", answer: "Runtime Exception", reason: "A technical application exception can translate infrastructure details while retaining the cause." },
    { prompt: "A product is absent in an ordinary search page and empty results are common.", answer: "Existing Java Exception", reason: "Prefer Optional or a search result instead of an exception for routine absence." },
    { prompt: "A duplicate account registration needs a stable USER_201 code and conflict policy.", answer: "Runtime Exception", reason: "UserAlreadyExistsException can carry the code for centralized handling." },
    { prompt: "A low-level service API is used by batch clients that can retry a checked network failure.", answer: "Checked Exception", reason: "A narrow checked network exception can expose caller recovery responsibility." },
    { prompt: "A call attempts to commit a transaction after it has already been completed.", answer: "Existing Java Exception", reason: "IllegalStateException already expresses an operation that is invalid in current state." },
    { prompt: "A business validation failure needs a safe API error response across multiple controllers.", answer: "Runtime Exception", reason: "Use an application-owned type and map it once with ControllerAdvice." },
    { prompt: "A substring range exceeds the String length and no new domain meaning is added.", answer: "Existing Java Exception", reason: "StringIndexOutOfBoundsException already names the JDK failure." },
    { prompt: "A file import caller can retry, select another file, or abort and the library contract should force a decision.", answer: "Checked Exception", reason: "A checked exception is reasonable when the caller can respond and the obligation adds API value." },
    { prompt: "A payment outcome is an expected decline in checkout and callers inspect a stable domain code.", answer: "Runtime Exception", reason: "PaymentDeclinedException carries domain meaning for a boundary mapper." },
    { prompt: "A read-only collection rejects add with standard Java behavior.", answer: "Existing Java Exception", reason: "Use UnsupportedOperationException; avoid inventing a redundant custom type." },
    { prompt: "A repository constraint violation should be translated to a persistence-layer failure while retaining SQLException.", answer: "Runtime Exception", reason: "A technical runtime wrapper can shield upper layers while preserving the original cause." },
    { prompt: "A method's required numeric argument is negative.", answer: "Existing Java Exception", reason: "IllegalArgumentException is clear and already standard." },
    { prompt: "A policy violation needs a long-lived application code for monitoring and client logic.", answer: "Runtime Exception", reason: "A custom business exception can carry a stable code and remain transport-independent." }
  ];

  const debugging = [
    { title: "Not throwable", code: "class InvalidAgeException { }", issue: "The class does not extend Throwable, so it cannot be thrown or caught.", fix: "Extend Exception for a checked type or RuntimeException for an unchecked type." },
    { title: "Generic failure type", code: "throw new Exception(\"failed\");", issue: "The type hides the business rule and forces broad checked handling.", fix: "Create a focused type such as InsufficientBalanceException or use a precise JDK type." },
    { title: "No message forwarding", code: "class ProductException extends RuntimeException {\n    ProductException(String message) { }\n}", issue: "The constructor never forwards the message, so getMessage() returns null.", fix: "Call super(message) in the constructor." },
    { title: "Cause dropped", code: "catch (SQLException e) { throw new StoreException(e.getMessage()); }", issue: "The original SQLException is discarded during translation.", fix: "Add a cause constructor and call super(message, e)." },
    { title: "Wrong parent for checked contract", code: "class MissingCustomerException extends RuntimeException { }\nvoid read() { throw new MissingCustomerException(); }", issue: "The class is unchecked despite the design expecting caller-enforced handling.", fix: "Extend Exception (not RuntimeException) and add a throws clause/catch where appropriate." },
    { title: "Wrong parent for Spring runtime mapping", code: "class OrderConflictException extends Exception { }\nvoid update() { throw new OrderConflictException(); }", issue: "The checked exception is neither caught nor declared.", fix: "If the API policy is unchecked, extend RuntimeException; otherwise declare/catch the checked type." },
    { title: "No meaningful name", code: "class Problem extends RuntimeException { }", issue: "Problem does not identify a domain outcome for handlers or maintainers.", fix: "Name the failed rule, such as SeatUnavailableException." },
    { title: "No error code", code: "throw new UserAlreadyExistsException(\"duplicate\");", issue: "Clients and monitoring lack a stable identifier when one is required by the API contract.", fix: "Attach a documented code such as USER_201 and return it through a safe response." },
    { title: "Cause appears in user message", code: "return error.getCause().toString();", issue: "Infrastructure details or sensitive information can leak to clients.", fix: "Return a safe message and correlation ID; retain the cause in protected logs." },
    { title: "HTTP type in domain core", code: "throw new ResponseStatusException(HttpStatus.NOT_FOUND);", issue: "Domain logic is coupled to Spring Web transport classes.", fix: "Throw a domain exception and map it in ControllerAdvice." },
    { title: "Too many exception layers", code: "catch (Exception e) { throw new A(new B(new C(e))); }", issue: "Repeated wrapping obscures the original cause and adds no meaning.", fix: "Translate once at a meaningful abstraction boundary and preserve the cause." },
    { title: "Catch and report success", code: "try { transfer(); } catch (BusinessException e) { return \"TRANSFERRED\"; }", issue: "The method reports success after a business failure.", fix: "Return a declined/error response or propagate the business exception." },
    { title: "Broad catch in controller", code: "catch (Throwable error) { return ResponseEntity.ok(\"done\"); }", issue: "It catches Errors and produces false success.", fix: "Use centralized, specific exception mappings and safe non-2xx responses." },
    { title: "No cause constructor", code: "class DataFailure extends RuntimeException {\n    DataFailure(String message) { super(message); }\n}", issue: "Callers cannot preserve a lower-level cause.", fix: "Add `DataFailure(String message, Throwable cause) { super(message, cause); }`." },
    { title: "Business and technical are conflated", code: "catch (SQLException e) { throw new CustomerNotFoundException(id); }", issue: "A database outage is misreported as a missing customer.", fix: "Use a technical failure type for the outage and reserve not-found for an empty lookup." },
    { title: "Exception with mutable public code", code: "public String code;", issue: "Callers can mutate the error code after construction, destabilizing logs and responses.", fix: "Use a private final field with a read-only accessor." },
    { title: "Sensitive exception message", code: "throw new LoginFailure(\"password=\" + password);", issue: "The secret may reach logs or response bodies.", fix: "Use a safe generic message and never include credentials." },
    { title: "Checked exception overuse", code: "throws Exception", issue: "Every caller must handle an overly broad type with no actionable distinctions.", fix: "Declare narrow checked types only when compiler-enforced recovery is valuable." },
    { title: "Logging at every layer", code: "catch (RuntimeException e) { logger.error(\"failure\", e); throw e; }", issue: "Each propagation layer logs the same stack, creating noisy telemetry.", fix: "Add context only when useful and log once at the boundary that owns reporting." },
    { title: "Hierarchy with no policy", code: "BaseException → LevelOne → LevelTwo → LevelThree", issue: "The hierarchy adds taxonomy but no shared behavior, code, or handler policy.", fix: "Keep exception families shallow and create parents only for useful grouping." },
    { title: "Invalid exception serialization contract", code: "class DomainException extends RuntimeException { private Object detail; }", issue: "Serializable exception state may contain non-serializable fields or unstable data.", fix: "Keep exception fields minimal and immutable; define serialVersionUID where serialization compatibility matters." },
    { title: "Incorrect status mapping", code: "catch (InsufficientBalanceException e) { return 500; }", issue: "A known business decline is mislabeled as an unexpected server fault.", fix: "Map known domain outcomes to documented client/business statuses at the API boundary." },
    { title: "Exception type only in message", code: "throw new RuntimeException(\"ProductNotFound: \" + id);", issue: "Callers must parse message text instead of handling a stable type.", fix: "Create ProductNotFoundException and keep message text descriptive, not structural." },
    { title: "Hidden cause chain", code: "throw new BusinessException(\"transfer\", null);", issue: "The original technical failure is not retained.", fix: "Pass the caught cause to the exception constructor and test getCause()." },
    { title: "Overfitted custom type", code: "class UserAgeBelow18AndNotVerifiedException extends Exception { }", issue: "A type encodes transient detail and grows the class taxonomy.", fix: "Use a focused InvalidAgeException plus structured context/code where needed." }
  ];

  const slides = [
    { title: "Why Custom Exceptions Exist", explain: "A named type turns a vague failure into domain meaning that callers and maintainers can act on.", code: "InsufficientBalanceException", diagram: "business rule → named type → useful response", real: "Decline an overdraft without changing the account.", tip: "Prefer a meaningful type over message parsing." },
    { title: "Creating Checked Exceptions", explain: "Extending Exception outside RuntimeException makes the compiler require catch-or-declare handling.", code: "class InvalidAgeException extends Exception", diagram: "type → throws contract → caller decision", real: "A library caller can choose an age-policy fallback.", tip: "Use checked only when enforced recovery is valuable." },
    { title: "Creating Runtime Exceptions", explain: "Extending RuntimeException avoids catch-or-declare while allowing centralized service/API policy.", code: "class OrderNotFoundException extends RuntimeException", diagram: "service → propagate → advice maps", real: "A Spring boundary returns a safe 404.", tip: "Unchecked failures still need deliberate handling." },
    { title: "Business Validations", explain: "Business exceptions name rule failures such as insufficient funds, unavailable stock, or a booking conflict.", code: "throw new ProductOutOfStockException(sku)", diagram: "validate → reject safely → no partial update", real: "Checkout does not charge for unavailable stock.", tip: "For routine alternatives, a result type may be clearer." },
    { title: "Exception Hierarchies", explain: "A shallow hierarchy groups related policy while specific leaf types preserve caller detail.", code: "ApplicationException → BusinessException / TechnicalException", diagram: "root → families → specific errors", real: "A handler groups domain errors separately from outages.", tip: "Add a parent only when it enables shared policy." },
    { title: "Error Codes", explain: "Stable codes support client behavior, monitoring, dashboards, and production support.", code: "BANK_101 · USER_201 · ORDER_301", diagram: "exception → code → trace ID → support", real: "Support searches a transaction by code and trace.", tip: "Keep codes stable and messages safe." },
    { title: "Spring Boot Integration", explain: "Services throw application-owned types; repositories preserve technical causes; web advice maps outcomes.", code: "throw new EmployeeNotFoundException(id)", diagram: "controller → service → repository", real: "An employee API distinguishes not-found from a database outage.", tip: "Keep HTTP types out of domain code." },
    { title: "Global Exception Handling", explain: "ControllerAdvice centralizes known exception-to-status mappings and safe API bodies.", code: "@ExceptionHandler(InsufficientBalanceException.class)", diagram: "exception → advice → status + safe body", real: "Controllers avoid duplicate catch blocks.", tip: "Log once with context and preserve causes." },
    { title: "REST API Responses", explain: "Return stable error code, safe message, timestamp, and trace identifier—not stack traces.", code: "{ errorCode, message, timestamp, traceId }", diagram: "domain error → response contract → client", real: "A mobile client displays a useful decline and support ID.", tip: "Never expose credentials, SQL, or PII." },
    { title: "Best Practices", explain: "Keep types focused, preserve causes, use codes intentionally, and map at clear boundaries.", code: "specific type + cause + safe code", diagram: "name → preserve → map → observe", real: "Operators diagnose without leaking internals.", tip: "A good exception design reduces ambiguity, not just code." }
  ];

  const interviews = [
    { q: "What is a user-defined exception?", answer: "An application-owned class extending an appropriate Throwable subtype to represent a failure with domain or application meaning that a standard Java type does not express clearly.", follow: "What may it extend?", trap: "A plain class is not throwable unless it inherits from Throwable." },
    { q: "Why create custom exceptions?", answer: "They improve readability, domain modeling, targeted handling, testing, monitoring, and API error mapping by giving a failure a stable type.", follow: "Should every validation rule get a class?", trap: "No. Add a type when it adds caller-visible meaning or policy." },
    { q: "How do you create a checked custom exception?", answer: "Extend Exception (not RuntimeException), add constructors, and call super(message) or super(message, cause). Callers must catch or declare it.", follow: "What changes if it extends RuntimeException?", trap: "The compiler no longer enforces catch-or-declare." },
    { q: "When would you use an unchecked custom exception?", answer: "When a domain/application failure should propagate without compiler boilerplate and can be mapped or handled at a suitable boundary; common in Spring Boot services.", follow: "Does unchecked mean unimportant?", trap: "No. It changes compiler enforcement, not the need for observability or safe response." },
    { q: "How do you preserve the root cause?", answer: "Provide a constructor accepting a Throwable and pass it to the superclass, e.g. super(message, cause).", follow: "Why is copying only getMessage() insufficient?", trap: "It loses original stack and diagnostic type." },
    { q: "How should exception hierarchies be designed?", answer: "Use shallow application/business/technical parents only where shared metadata or handling policy exists; keep specific leaf types for decisions.", follow: "Could BusinessException be checked?", trap: "Yes; parent choice determines all children’s compiler classification." },
    { q: "What belongs in an error code?", answer: "A stable, documented, non-sensitive identifier used by clients, monitoring, and support; pair it with safe message and trace context.", follow: "Can a code replace a type?", trap: "No. Types support code handling; codes support cross-process contracts and operations." },
    { q: "How does ControllerAdvice help?", answer: "It centralizes Spring MVC exception handling, maps known application types to status/response bodies, and avoids repeated controller catch logic.", follow: "Should it expose the exception message as-is?", trap: "Not always; infrastructure messages may contain sensitive details." },
    { q: "Business vs technical exception?", answer: "Business types describe domain outcomes; technical types describe storage/network/runtime integration problems. Translate at a boundary only when application meaning is added.", follow: "Should a database outage become NotFound?", trap: "No, an outage is not an empty lookup." },
    { q: "How do you design a REST error response?", answer: "Use a stable errorCode, safe message, timestamp, and traceId; keep stack traces and secrets in protected telemetry.", follow: "How does support investigate?", trap: "Use the trace identifier to find protected logs." },
    { q: "When should a checked exception be chosen?", answer: "When callers can meaningfully recover and compiler-enforced handling improves the API contract; avoid broad Exception declarations.", follow: "Is checked more severe?", trap: "No, checked is a compile-time classification." },
    { q: "How should production exceptions be logged?", answer: "Log once at the boundary with actionable context, trace/correlation ID, and protected cause details; avoid duplicate logs at every propagation layer.", follow: "What should not be logged?", trap: "Credentials, tokens, and unnecessary personal data." }
  ];

  function makeExample(name, body) {
    return `public class ${name} {\n${body.trim().split("\n").map(line => `    ${line}`).join("\n")}\n}`;
  }

  const examples = [
    { title: "Checked custom exception", code: makeExample("CheckedCustomExample", `static final class InvalidAgeException extends Exception {
    InvalidAgeException(String message) { super(message); }
}
static void check(int age) throws InvalidAgeException {
    if (age < 18) throw new InvalidAgeException("must be an adult");
}
public static void main(String[] args) {
    try { check(15); } catch (InvalidAgeException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Student registration", code: makeExample("StudentRegistrationExample", `static final class InvalidAgeException extends Exception {
    InvalidAgeException(int age) { super("age " + age + " is below registration minimum"); }
}
static String register(int age) throws InvalidAgeException {
    if (age < 16) throw new InvalidAgeException(age);
    return "registered";
}
public static void main(String[] args) {
    try { System.out.println(register(18)); } catch (InvalidAgeException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Unchecked custom exception", code: makeExample("UncheckedCustomExample", `static final class ProductNotFoundException extends RuntimeException {
    ProductNotFoundException(String sku) { super("product not found: " + sku); }
}
static String find(String sku) {
    if (!"P-1".equals(sku)) throw new ProductNotFoundException(sku);
    return "Notebook";
}
public static void main(String[] args) {
    try { System.out.println(find("P-9")); } catch (ProductNotFoundException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Bank withdrawal", code: makeExample("BankWithdrawalExample", `static final class InsufficientBalanceException extends RuntimeException {
    InsufficientBalanceException(int balance, int amount) { super("available=" + balance + ", requested=" + amount); }
}
static int withdraw(int balance, int amount) {
    if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
    if (amount > balance) throw new InsufficientBalanceException(balance, amount);
    return balance - amount;
}
public static void main(String[] args) {
    try { System.out.println(withdraw(1000, 500)); }
    catch (InsufficientBalanceException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "ATM with error code", code: makeExample("AtmErrorCodeExample", `static final class BankException extends RuntimeException {
    private final String code;
    BankException(String code, String message) { super(message); this.code = code; }
    String code() { return code; }
}
static void withdraw(int balance, int amount) {
    if (amount > balance) throw new BankException("BANK_101", "insufficient balance");
}
public static void main(String[] args) {
    try { withdraw(1000, 50000); } catch (BankException error) { System.out.println(error.code() + ": " + error.getMessage()); }
}`) },
    { title: "E-commerce stock", code: makeExample("EcommerceStockExample", `static final class ProductOutOfStockException extends RuntimeException {
    ProductOutOfStockException(String sku, int available) { super(sku + " available=" + available); }
}
static void reserve(String sku, int available, int quantity) {
    if (quantity > available) throw new ProductOutOfStockException(sku, available);
}
public static void main(String[] args) {
    try { reserve("SKU-1", 2, 4); } catch (ProductOutOfStockException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Hospital patient lookup", code: makeExample("HospitalLookupCustomExample", `static final class PatientNotFoundException extends RuntimeException {
    PatientNotFoundException(String id) { super("patient record not found"); }
}
static String patient(String id) {
    if (!"P-1".equals(id)) throw new PatientNotFoundException(id);
    return "record available";
}
public static void main(String[] args) {
    try { System.out.println(patient("P-8")); } catch (PatientNotFoundException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Airline seat reservation", code: makeExample("AirlineSeatExample", `static final class SeatUnavailableException extends RuntimeException {
    SeatUnavailableException(String flight, String seat) { super("seat " + seat + " unavailable on " + flight); }
}
static String reserve(String flight, String seat, boolean available) {
    if (!available) throw new SeatUnavailableException(flight, seat);
    return "reserved";
}
public static void main(String[] args) {
    try { System.out.println(reserve("F1", "12A", true)); }
    catch (SeatUnavailableException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "User already exists", code: makeExample("UserAlreadyExistsExample", `static final class UserAlreadyExistsException extends RuntimeException {
    UserAlreadyExistsException(String code, String email) { super(code + ": user already exists"); }
}
static void register(String email, boolean exists) {
    if (exists) throw new UserAlreadyExistsException("USER_201", email);
}
public static void main(String[] args) {
    try { register("ada@example.test", true); }
    catch (UserAlreadyExistsException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Application exception hierarchy", code: makeExample("ExceptionHierarchyExample", `static class ApplicationException extends RuntimeException {
    ApplicationException(String message) { super(message); }
}
static class BusinessException extends ApplicationException {
    BusinessException(String message) { super(message); }
}
static final class OrderNotFoundException extends BusinessException {
    OrderNotFoundException(String id) { super("order not found: " + id); }
}
public static void main(String[] args) {
    try { throw new OrderNotFoundException("O-2"); }
    catch (BusinessException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Business and technical families", code: makeExample("ExceptionFamiliesExample", `static class ApplicationException extends RuntimeException {
    ApplicationException(String message, Throwable cause) { super(message, cause); }
}
static final class BusinessException extends ApplicationException {
    BusinessException(String message) { super(message, null); }
}
static final class TechnicalException extends ApplicationException {
    TechnicalException(String message, Throwable cause) { super(message, cause); }
}
public static void main(String[] args) {
    try { throw new TechnicalException("database unavailable", new java.sql.SQLException("offline")); }
    catch (ApplicationException error) { System.out.println(error.getClass().getSimpleName()); }
}`) },
    { title: "Error codes", code: makeExample("ErrorCodeExample", `static final class ApiException extends RuntimeException {
    private final String code;
    ApiException(String code, String message) { super(message); this.code = code; }
    String code() { return code; }
}
public static void main(String[] args) {
    var error = new ApiException("ORDER_301", "order not found");
    System.out.println(error.code() + " " + error.getMessage());
}`) },
    { title: "Exception chaining", code: makeExample("ExceptionChainingExample", `static final class TransferFailedException extends RuntimeException {
    TransferFailedException(String message, Throwable cause) { super(message, cause); }
}
static void transfer() {
    try { throw new java.sql.SQLException("connection reset"); }
    catch (java.sql.SQLException cause) { throw new TransferFailedException("transfer failed", cause); }
}
public static void main(String[] args) {
    try { transfer(); }
    catch (TransferFailedException error) { System.out.println(error.getMessage() + ": " + error.getCause().getClass().getSimpleName()); }
}`) },
    { title: "Cause constructor", code: makeExample("CauseConstructorExample", `static final class DataFailure extends RuntimeException {
    DataFailure(String message, Throwable cause) { super(message, cause); }
}
public static void main(String[] args) {
    var original = new java.io.IOException("disk offline");
    var wrapped = new DataFailure("could not load report", original);
    System.out.println(wrapped.getCause().getMessage());
}`) },
    { title: "Spring service analogue", code: makeExample("SpringServiceAnalogueExample", `static final class EmployeeNotFoundException extends RuntimeException {
    EmployeeNotFoundException(long id) { super("employee not found: " + id); }
}
static String find(long id) {
    if (id != 1) throw new EmployeeNotFoundException(id);
    return "Ada";
}
public static void main(String[] args) {
    try { System.out.println(find(1)); }
    catch (EmployeeNotFoundException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Spring validation analogue", code: makeExample("SpringValidationAnalogueExample", `static final class InvalidUserException extends RuntimeException {
    InvalidUserException(String code, String message) { super(code + ": " + message); }
}
static void validate(String email) {
    if (email == null || !email.contains("@")) throw new InvalidUserException("USER_400", "valid email required");
}
public static void main(String[] args) {
    try { validate("ada@example.test"); System.out.println("valid"); }
    catch (InvalidUserException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Repository wrapping strategy", code: makeExample("RepositoryWrappingExample", `static final class EmployeeStoreException extends RuntimeException {
    EmployeeStoreException(String message, Throwable cause) { super(message, cause); }
}
static void save() {
    try { throw new java.sql.SQLException("constraint"); }
    catch (java.sql.SQLException cause) { throw new EmployeeStoreException("employee save failed", cause); }
}
public static void main(String[] args) {
    try { save(); }
    catch (EmployeeStoreException error) { System.out.println(error.getCause().getClass().getSimpleName()); }
}`) },
    { title: "Global handler analogue", code: makeExample("GlobalHandlerAnalogueExample", `static final class BusinessException extends RuntimeException {
    private final String code;
    BusinessException(String code, String message) { super(message); this.code = code; }
    String code() { return code; }
}
static String map(BusinessException error) {
    return "409 " + error.code() + " " + error.getMessage();
}
public static void main(String[] args) {
    System.out.println(map(new BusinessException("BANK_101", "withdrawal declined")));
}`) },
    { title: "REST API error response", code: makeExample("RestErrorResponseExample", `record ApiError(String errorCode, String message, String timestamp, String traceId) {}
public static void main(String[] args) {
    var body = new ApiError("BANK_101", "Insufficient balance", "2026-12-01T10:15:00", "TRACE-42");
    System.out.println(body.errorCode() + " " + body.traceId());
}`) },
    { title: "Custom API exception", code: makeExample("CustomApiExceptionExample", `static final class ApiException extends RuntimeException {
    private final String code;
    ApiException(String code, String message) { super(message); this.code = code; }
    String code() { return code; }
}
public static void main(String[] args) {
    try { throw new ApiException("PAYMENT_401", "payment rejected"); }
    catch (ApiException error) { System.out.println(error.code() + ": " + error.getMessage()); }
}`) },
    { title: "Constructor validation", code: makeExample("ConstructorValidationExample", `static final class Customer {
    private final String id;
    Customer(String id) { this.id = java.util.Objects.requireNonNull(id, "id"); }
    String id() { return id; }
}
public static void main(String[] args) {
    try { System.out.println(new Customer("C-1").id()); }
    catch (NullPointerException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Checked exception propagation", code: makeExample("CheckedPropagationCustomExample", `static final class ImportException extends Exception {
    ImportException(String message) { super(message); }
}
static void repository() throws ImportException { throw new ImportException("source unavailable"); }
static void service() throws ImportException { repository(); }
public static void main(String[] args) {
    try { service(); } catch (ImportException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Multiple exception handling", code: makeExample("MultipleExceptionHandlingExample", `static final class ImportException extends Exception {
    ImportException(String message) { super(message); }
}
static void importData() throws ImportException, java.io.IOException {
    throw new ImportException("invalid data");
}
public static void main(String[] args) {
    try { importData(); }
    catch (ImportException | java.io.IOException error) { System.out.println(error.getClass().getSimpleName()); }
}`) },
    { title: "Optional result", code: makeExample("OptionalCustomExample", `static java.util.Optional<String> findUser(int id) {
    return id == 1 ? java.util.Optional.of("Ada") : java.util.Optional.empty();
}
public static void main(String[] args) {
    System.out.println(findUser(2).orElse("no user"));
}`) },
    { title: "Structured logging context", code: makeExample("StructuredLoggingExample", `static final class PaymentException extends RuntimeException {
    private final String code;
    PaymentException(String code, String message) { super(message); this.code = code; }
    String code() { return code; }
}
public static void main(String[] args) {
    var error = new PaymentException("PAYMENT_401", "payment rejected");
    System.out.println("traceId=TR-1 code=" + error.code() + " type=" + error.getClass().getSimpleName());
}`) },
    { title: "Transaction rollback analogue", code: makeExample("TransactionRollbackAnalogueExample", `static final class TransferException extends RuntimeException {
    TransferException(String message) { super(message); }
}
static int transfer(int balance, int amount, boolean recipientExists) {
    if (!recipientExists) throw new TransferException("recipient not found");
    if (amount > balance) throw new TransferException("insufficient funds");
    return balance - amount;
}
public static void main(String[] args) {
    try { System.out.println(transfer(1000, 100, true)); }
    catch (TransferException error) { System.out.println("rolled back: " + error.getMessage()); }
}`) },
    { title: "Employee validation", code: makeExample("EmployeeValidationExample", `static final class InvalidEmployeeException extends RuntimeException {
    InvalidEmployeeException(String message) { super(message); }
}
static String create(String name) {
    if (name == null || name.isBlank()) throw new InvalidEmployeeException("employee name required");
    return "created " + name;
}
public static void main(String[] args) {
    try { System.out.println(create("Mina")); }
    catch (InvalidEmployeeException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Order not found", code: makeExample("OrderNotFoundExample", `static final class OrderNotFoundException extends RuntimeException {
    OrderNotFoundException(String code, String id) { super(code + ": order not found " + id); }
}
static String get(String id) {
    if (!"O-1".equals(id)) throw new OrderNotFoundException("ORDER_301", id);
    return id;
}
public static void main(String[] args) {
    try { System.out.println(get("O-2")); }
    catch (OrderNotFoundException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Payment decline", code: makeExample("PaymentDeclineExample", `static final class PaymentDeclinedException extends RuntimeException {
    PaymentDeclinedException(String code) { super("payment declined: " + code); }
}
static void charge(boolean approved) {
    if (!approved) throw new PaymentDeclinedException("PAYMENT_401");
}
public static void main(String[] args) {
    try { charge(false); } catch (PaymentDeclinedException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Configuration failure", code: makeExample("ConfigurationFailureExample", `static final class ConfigurationException extends RuntimeException {
    ConfigurationException(String message, Throwable cause) { super(message, cause); }
}
static String required(String value) {
    if (value == null || value.isBlank()) throw new ConfigurationException("required setting missing", null);
    return value;
}
public static void main(String[] args) {
    try { System.out.println(required("service-a")); }
    catch (ConfigurationException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Network adapter failure", code: makeExample("NetworkAdapterFailureExample", `static final class RemoteServiceException extends RuntimeException {
    RemoteServiceException(String message, Throwable cause) { super(message, cause); }
}
static void callRemote() {
    try { throw new java.net.ConnectException("refused"); }
    catch (java.io.IOException cause) { throw new RemoteServiceException("remote service unavailable", cause); }
}
public static void main(String[] args) {
    try { callRemote(); }
    catch (RemoteServiceException error) { System.out.println(error.getCause().getClass().getSimpleName()); }
}`) },
    { title: "Cache failure", code: makeExample("CacheFailureExample", `static final class CacheException extends RuntimeException {
    CacheException(String message, Throwable cause) { super(message, cause); }
}
static String readCache() {
    try { throw new IllegalStateException("client closed"); }
    catch (IllegalStateException cause) { throw new CacheException("cache lookup failed", cause); }
}
public static void main(String[] args) {
    try { readCache(); } catch (CacheException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Error-code response mapping", code: makeExample("ErrorCodeResponseMappingExample", `static final class BusinessException extends RuntimeException {
    private final String code;
    BusinessException(String code, String message) { super(message); this.code = code; }
    String code() { return code; }
}
record ApiError(String code, String message) {}
static ApiError map(BusinessException error) { return new ApiError(error.code(), error.getMessage()); }
public static void main(String[] args) {
    ApiError response = map(new BusinessException("USER_201", "account already exists"));
    System.out.println(response.code());
}`) },
    { title: "Bounded retry decision", code: makeExample("RetryDecisionExample", `static final class RemoteFailure extends RuntimeException {
    RemoteFailure(String message) { super(message); }
}
static String request(int attempts) {
    if (attempts > 3) throw new RemoteFailure("retry budget exhausted");
    return "response";
}
public static void main(String[] args) {
    try { System.out.println(request(2)); }
    catch (RemoteFailure error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Controller mapping analogue", code: makeExample("ControllerMappingAnalogueExample", `static final class UserAlreadyExistsException extends RuntimeException {
    UserAlreadyExistsException(String message) { super(message); }
}
static String status(RuntimeException error) {
    if (error instanceof UserAlreadyExistsException) return "409 USER_201";
    return "500 INTERNAL_ERROR";
}
public static void main(String[] args) {
    System.out.println(status(new UserAlreadyExistsException("duplicate")));
}`) },
    { title: "Checked and unchecked families", code: makeExample("ExceptionFamilyContractExample", `static class ApplicationException extends RuntimeException {
    ApplicationException(String message) { super(message); }
}
static final class BusinessRuleException extends ApplicationException {
    BusinessRuleException(String message) { super(message); }
}
static final class ImportException extends Exception {
    ImportException(String message) { super(message); }
}
public static void main(String[] args) {
    try { throw new BusinessRuleException("rule failed"); }
    catch (ApplicationException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Custom validation code", code: makeExample("CustomValidationCodeExample", `static final class InvalidQuantityException extends RuntimeException {
    private final String code;
    InvalidQuantityException(int quantity) { super("quantity must be positive"); this.code = "ORDER_302"; }
    String code() { return code; }
}
static void validate(int quantity) {
    if (quantity <= 0) throw new InvalidQuantityException(quantity);
}
public static void main(String[] args) {
    try { validate(-1); }
    catch (InvalidQuantityException error) { System.out.println(error.code() + ": " + error.getMessage()); }
}`) },
    { title: "API error timestamp", code: makeExample("ApiErrorTimestampExample", `record ApiError(String code, String message, java.time.Instant timestamp) {}
static ApiError map(String code, String message) {
    return new ApiError(code, message, java.time.Instant.parse("2026-12-01T10:15:00Z"));
}
public static void main(String[] args) {
    var error = map("ORDER_301", "Order not found");
    System.out.println(error.code() + " at " + error.timestamp());
}`) },
    { title: "Exception at a service boundary", code: makeExample("ServiceBoundaryExample", `static final class ServiceFailure extends RuntimeException {
    ServiceFailure(String message, Throwable cause) { super(message, cause); }
}
static String service() {
    try { throw new java.io.IOException("connection reset"); }
    catch (java.io.IOException cause) { throw new ServiceFailure("remote lookup failed", cause); }
}
public static void main(String[] args) {
    try { service(); }
    catch (ServiceFailure error) { System.out.println(error.getMessage() + " / " + error.getCause().getMessage()); }
}`) },
    { title: "Complete enterprise banking flow", code: makeExample("CompleteEnterpriseBankingExample", `static class ApplicationException extends RuntimeException {
    private final String code;
    ApplicationException(String code, String message, Throwable cause) { super(message, cause); this.code = code; }
    String code() { return code; }
}
static final class InsufficientBalanceException extends ApplicationException {
    InsufficientBalanceException() { super("BANK_101", "insufficient balance", null); }
}
static final class Account {
    private int balance;
    Account(int balance) {
        if (balance < 0) throw new IllegalArgumentException("balance cannot be negative");
        this.balance = balance;
    }
    int withdraw(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        if (amount > balance) throw new InsufficientBalanceException();
        balance -= amount;
        return balance;
    }
}
record ApiError(String errorCode, String message, String traceId) {}
public static void main(String[] args) {
    var account = new Account(1000);
    try { System.out.println(account.withdraw(50000)); }
    catch (ApplicationException error) {
        var response = new ApiError(error.code(), error.getMessage(), "TRACE-77");
        System.out.println(response.errorCode() + " " + response.message() + " " + response.traceId());
    }
}`) }
  ];

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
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

  restore(keys.quiz, completed.quiz);
  restore(keys.prediction, completed.prediction);
  restore(keys.design, completed.design);

  function updateProgress(message) {
    const score = completed.quiz.size;
    document.getElementById("custom-quiz-score").textContent = `${score} / ${quizzes.length}`;
    document.getElementById("custom-quiz-progress").value = score;
    document.getElementById("custom-xp").textContent =
      `${score * 10 + completed.prediction.size * 3 + completed.design.size * 5} XP`;
    document.getElementById("custom-challenge-count").textContent =
      `${completed.design.size} / ${designChallenges.length} design challenges`;
    const status = document.getElementById("custom-quiz-status");
    if (message) status.textContent = message;
    else if (!storageAvailable) status.textContent = "Progress is tracked for this visit, but browser storage is unavailable.";
    else if (score === quizzes.length) status.textContent = "All quiz checkpoints complete. Progress is saved on this device.";
  }

  function renderScenarios() {
    const grid = document.getElementById("scenario-grid");
    scenarios.forEach((scenario, index) => {
      const detailId = `custom-scenario-${index + 1}`;
      const card = document.createElement("article");
      card.className = "scenario-card";
      card.innerHTML = `<h3>${escapeHtml(scenario.title)}</h3><p>${escapeHtml(scenario.problem)}</p><button class="reveal-button scenario-reveal" type="button" aria-expanded="false" aria-controls="${detailId}">Reveal exception design</button><div class="challenge-answer" id="${detailId}" hidden><p><strong>Recommended:</strong> ${escapeHtml(scenario.answer)}</p></div>`;
      grid.append(card);
    });
  }

  function renderExamples() {
    const list = document.getElementById("example-list");
    examples.forEach((example, index) => {
      const card = document.createElement("article");
      card.className = "custom-example-card";
      card.innerHTML = `<div class="example-toolbar"><h3>${index + 1}. ${escapeHtml(example.title)}</h3><span class="example-label">Runnable · Java 17</span></div><button class="copy-code" type="button" data-copy-example="${index}">Copy code</button><pre><code class="language-java">${escapeHtml(example.code)}</code></pre>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderQuizzes() {
    const list = document.getElementById("quiz-list");
    quizzes.forEach((quiz, index) => {
      const done = completed.quiz.has(String(index));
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
      feedback.textContent = done ? "Completed checkpoint." : "Choose an answer.";
      card.append(heading, fieldset, feedback);
      list.append(card);
    });
  }

  function renderPredictions() {
    const list = document.getElementById("prediction-list");
    predictions.forEach((item, index) => {
      const done = completed.prediction.has(String(index));
      const card = document.createElement("article");
      card.className = `interactive-card${done ? " is-correct" : ""}`;
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><p>Predict the flow.</p><div class="prediction-options">${predictionChoices.map(([key, label]) => `<button type="button" data-prediction="${index}" data-answer="${key}" ${done ? "disabled" : ""}>${key}. ${escapeHtml(label)}</button>`).join("")}</div><p class="interactive-feedback${done ? " is-correct" : ""}" data-prediction-feedback="${index}" role="status" aria-live="polite">${done ? "Solved checkpoint." : "Choose a prediction."}</p>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderChallenges(listId, items, className, buttonClass, buttonText, answers) {
    const list = document.getElementById(listId);
    items.forEach((item, index) => {
      const answerId = `${className}-${index + 1}`;
      const card = document.createElement("article");
      card.className = "interactive-card";
      const code = item.code ? `<pre><code class="language-java">${escapeHtml(item.code)}</code></pre>` : "";
      const requirement = item.requirement ? `<p><strong>Requirement:</strong> ${escapeHtml(item.requirement)}</p>` : "";
      const answerContent = answers(item);
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title || (item.requirement ? "Design the exception" : "Choose the exception design"))}</h3>${requirement}${code}<button class="reveal-button ${buttonClass}" type="button" aria-expanded="false" aria-controls="${answerId}">${buttonText}</button><div class="challenge-answer" id="${answerId}" hidden>${answerContent}</div>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderDesignChallenges() {
    const list = document.getElementById("design-list");
    const choices = ["Checked Exception", "Runtime Exception", "Existing Java Exception"];
    designChallenges.forEach((item, index) => {
      const done = completed.design.has(String(index));
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. Choose the exception strategy</h3><p>${escapeHtml(item.prompt)}</p><div class="design-options">${choices.map(choice => `<button type="button" data-design="${index}" data-answer="${choice}" ${done ? "disabled" : ""}>${escapeHtml(choice)}</button>`).join("")}</div><p class="interactive-feedback" data-design-feedback="${index}" role="status" aria-live="polite">${done ? "Attempt saved." : "Choose an approach to reveal the reasoning."}</p>`;
      list.append(card);
    });
  }

  function renderSlides() {
    const container = document.getElementById("slide-container");
    const dots = document.getElementById("slide-dots");
    slides.forEach((slide, index) => {
      const article = document.createElement("article");
      const diagram = slide.diagram.split(/\s*(?:→|←)\s*/).filter(Boolean).map((part, partIndex) =>
        (partIndex ? '<span class="slide-diagram-arrow" aria-hidden="true">→</span>' : "") +
        `<span class="slide-diagram-node">${escapeHtml(part)}</span>`
      ).join("");
      article.className = `slide${index === 0 ? " active" : ""}`;
      article.id = `custom-slide-${index + 1}`;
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
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.q)}</h3><p><strong>Model answer:</strong> ${escapeHtml(item.answer)}</p><div class="interview-extra" hidden><p><strong>Follow-up:</strong> ${escapeHtml(item.follow)}</p><p><strong>Interviewer trap:</strong> ${escapeHtml(item.trap)}</p></div>`;
      list.append(card);
    });
  }

  function showSlide(index) {
    slideIndex = (index + slides.length) % slides.length;
    document.querySelectorAll("#slide-container .slide").forEach((slide, slideNumber) => {
      slide.hidden = slideNumber !== slideIndex;
      slide.classList.toggle("active", slideNumber === slideIndex);
    });
    document.querySelectorAll("#slide-dots button").forEach((dot, dotIndex) => {
      dot.setAttribute("aria-current", dotIndex === slideIndex ? "true" : "false");
    });
    document.getElementById("slide-counter").textContent = `Slide ${slideIndex + 1} of ${slides.length}`;
  }

  renderScenarios();
  renderExamples();
  renderQuizzes();
  renderPredictions();
  renderChallenges("detective-list", detective, "custom-detective", "detective-reveal", "Reveal full diagnosis", item =>
    `<p><strong>Root cause:</strong> ${escapeHtml(item.cause)}</p><p><strong>Correct exception type:</strong> ${escapeHtml(item.type)}</p><p><strong>Better exception name:</strong> ${escapeHtml(item.name)}</p><p><strong>Safe message:</strong> ${escapeHtml(item.message)}</p><p><strong>Prevention:</strong> ${escapeHtml(item.prevention)}</p>`
  );
  renderDesignChallenges();
  renderChallenges("debug-list", debugging, "custom-debug", "bug-reveal", "Reveal issue and fix", item =>
    `<p><strong>Issue:</strong> ${escapeHtml(item.issue)}</p><p><strong>Fix:</strong> ${escapeHtml(item.fix)}</p>`
  );
  renderSlides();
  renderInterviews();
  updateProgress();

  function toggleDisclosure(button, panel, revealText, hideText) {
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    panel.hidden = expanded;
    button.textContent = expanded ? revealText : hideText;
  }

  document.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const compareButton = target.closest("[data-exception-kind]");
    if (compareButton) {
      const kind = compareButton.dataset.exceptionKind;
      document.querySelectorAll(".compare-filter").forEach(button => button.setAttribute("aria-pressed", String(button === compareButton)));
      document.querySelectorAll("#custom-comparison [data-kind]").forEach(cell => {
        cell.dataset.highlight = String(kind !== "all" && cell.dataset.kind === kind);
      });
      document.getElementById("comparison-result").textContent =
        kind === "checked" ? "Checked types enforce caller acknowledgement at compile time." :
        kind === "unchecked" ? "Unchecked types propagate without a compiler catch-or-declare requirement." :
        "Both types can carry domain meaning; the difference is the compiler contract.";
      return;
    }

    const quizButton = target.closest("[data-quiz-choice]");
    if (quizButton) {
      const card = quizButton.closest(".quiz-question");
      const index = Number(card?.dataset.quizIndex);
      const quiz = quizzes[index];
      if (!quiz || completed.quiz.has(String(index))) return;
      const feedback = card.querySelector(".interactive-feedback");
      if (quizButton.dataset.quizChoice === quiz.answer) {
        completed.quiz.add(String(index));
        persist(keys.quiz, completed.quiz);
        card.classList.add("is-correct");
        feedback.className = "interactive-feedback is-correct";
        feedback.textContent = `Correct! ${quiz.explanation}`;
        card.querySelectorAll("[data-quiz-choice]").forEach(button => { button.disabled = true; });
        updateProgress(`Correct checkpoint ${completed.quiz.size} of ${quizzes.length}. ${quiz.explanation}`);
      } else {
        feedback.className = "interactive-feedback is-incorrect";
        feedback.textContent = `Not quite. ${quiz.explanation}`;
        updateProgress("Not quite—try another answer. Incorrect choices do not reduce your score.");
      }
      return;
    }

    const predictionButton = target.closest("[data-prediction]");
    if (predictionButton) {
      const index = Number(predictionButton.dataset.prediction);
      const item = predictions[index];
      if (!item || completed.prediction.has(String(index))) return;
      const card = predictionButton.closest(".interactive-card");
      const feedback = card.querySelector(`[data-prediction-feedback="${index}"]`);
      if (predictionButton.dataset.answer === item.answer) {
        completed.prediction.add(String(index));
        persist(keys.prediction, completed.prediction);
        card.classList.add("is-correct");
        feedback.classList.add("is-correct");
        feedback.textContent = `Correct! ${item.explanation}`;
        card.querySelectorAll("[data-prediction]").forEach(button => { button.disabled = true; });
        updateProgress(`Prediction ${completed.prediction.size} of ${predictions.length} solved.`);
      } else {
        feedback.classList.add("is-incorrect");
        feedback.textContent = `Not quite. ${item.explanation}`;
      }
      return;
    }

    const designButton = target.closest("[data-design]");
    if (designButton) {
      const index = Number(designButton.dataset.design);
      const item = designChallenges[index];
      if (!item || completed.design.has(String(index))) return;
      completed.design.add(String(index));
      persist(keys.design, completed.design);
      const correct = designButton.dataset.answer === item.answer;
      const card = designButton.closest(".interactive-card");
      const feedback = card.querySelector(`[data-design-feedback="${index}"]`);
      feedback.classList.add(correct ? "is-correct" : "is-incorrect");
      feedback.textContent = `${correct ? "Recommended." : `Recommended: ${item.answer}.`} ${item.reason}`;
      card.querySelectorAll("[data-design]").forEach(button => { button.disabled = true; });
      updateProgress(`${completed.design.size} of ${designChallenges.length} design challenges attempted.`);
      return;
    }

    const scenarioButton = target.closest(".scenario-reveal");
    const detectiveButton = target.closest(".detective-reveal");
    const bugButton = target.closest(".bug-reveal");
    const disclosureButton = scenarioButton || detectiveButton || bugButton;
    if (disclosureButton) {
      const panel = document.getElementById(disclosureButton.getAttribute("aria-controls"));
      toggleDisclosure(
        disclosureButton,
        panel,
        scenarioButton ? "Reveal exception design" : detectiveButton ? "Reveal full diagnosis" : "Reveal issue and fix",
        scenarioButton ? "Hide analysis" : detectiveButton ? "Hide diagnosis" : "Hide issue and fix"
      );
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
