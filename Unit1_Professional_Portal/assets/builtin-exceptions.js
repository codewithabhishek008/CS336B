(() => {
  const keys = {
    quiz: "java-builtin-exceptions-quizzes-v1",
    prediction: "java-builtin-exceptions-predictions-v1",
    decision: "java-builtin-exceptions-decisions-v1"
  };
  const completed = {
    quiz: new Set(),
    prediction: new Set(),
    decision: new Set()
  };
  let slideIndex = 0;
  let storageAvailable = true;

  const classifications = {
    checked: "Checked exceptions are Exception subtypes other than RuntimeException. The compiler requires catch-or-declare handling for calls that can throw them. Examples: IOException, SQLException, InterruptedException, ClassNotFoundException.",
    runtime: "RuntimeException subtypes are unchecked. They often indicate invalid arguments, invalid object state, or programming defects. Examples: NullPointerException, NumberFormatException, ArithmeticException, ClassCastException.",
    error: "Error represents serious JVM or environment conditions such as OutOfMemoryError. Errors are unchecked, but applications generally should not catch them as ordinary recoverable failures."
  };

  const scenarios = [
    { title: "ATM System", problem: "A customer enters an account number containing letters and requests cash.", answer: "NumberFormatException can result from parsing malformed numeric input. Validate the text and show a correction before starting a transaction." },
    { title: "Banking App", problem: "A transaction reads an account from a database, but the connection times out.", answer: "JDBC may report SQLException or a framework persistence exception. Preserve the cause, roll back safely, and do not represent the transaction as successful." },
    { title: "Hospital Platform", problem: "A patient profile is optional in a search result, but code dereferences the missing value.", answer: "A null dereference can cause NullPointerException. Model ordinary absence with Optional or a domain result and avoid leaking patient data." },
    { title: "Airline Reservation", problem: "A worker is sleeping while the application shuts down and cancellation is requested.", answer: "Thread.sleep can throw InterruptedException. Propagate it or restore the interrupt flag and exit promptly." },
    { title: "Payment Gateway", problem: "A payment amount is negative before it reaches the gateway adapter.", answer: "Reject the invalid precondition with IllegalArgumentException or a validation result before making an external call." },
    { title: "E-Commerce Platform", problem: "A product import reads a file that is missing in the deployed container.", answer: "FileNotFoundException is a specific IOException. Verify deployment paths and permissions; return a safe operational error." }
  ];

  const quizzes = [
    { prompt: "What are Java built-in exceptions?", choices: ["Predefined throwable types in the Java platform", "Only exceptions created by application teams", "Compiler warnings", "Special return values"], answer: "Predefined throwable types in the Java platform", explanation: "Java libraries provide standard exception classes for common failure conditions." },
    { prompt: "Which type is the root of Java's throwable hierarchy?", choices: ["Throwable", "Exception", "RuntimeException", "Object"], answer: "Throwable", explanation: "Throwable is the direct root under Object for objects that can be thrown." },
    { prompt: "Which two branches directly extend Throwable?", choices: ["Error and Exception", "RuntimeException and IOException", "Object and Exception", "Error and RuntimeException"], answer: "Error and Exception", explanation: "Error and Exception are Throwable's direct subclasses." },
    { prompt: "Which statement about checked exceptions is accurate?", choices: ["The compiler requires catch-or-declare handling", "They are always more severe", "They extend RuntimeException", "They happen only at compile time"], answer: "The compiler requires catch-or-declare handling", explanation: "Checked is a compile-time contract classification, not a severity scale." },
    { prompt: "Which one is unchecked?", choices: ["NullPointerException", "IOException", "SQLException", "ClassNotFoundException"], answer: "NullPointerException", explanation: "NullPointerException extends RuntimeException." },
    { prompt: "What causes integer `10 / 0`?", choices: ["ArithmeticException", "NumberFormatException", "IOException", "IllegalStateException"], answer: "ArithmeticException", explanation: "Integer division by zero causes ArithmeticException." },
    { prompt: "What happens when `Integer.parseInt(\"ABC\")` runs?", choices: ["NumberFormatException", "ClassCastException", "ArrayIndexOutOfBoundsException", "SQLException"], answer: "NumberFormatException", explanation: "The string does not represent a valid integer." },
    { prompt: "What does dereferencing a null reference usually cause?", choices: ["NullPointerException", "IllegalArgumentException", "IOException", "ClassNotFoundException"], answer: "NullPointerException", explanation: "A null reference points to no object to receive the instance operation." },
    { prompt: "An array has length 5. Which index is valid last?", choices: ["4", "5", "10", "-1"], answer: "4", explanation: "Valid array indexes are zero through length minus one." },
    { prompt: "When does ClassCastException occur?", choices: ["A runtime object is incompatible with the cast target", "An array is empty", "A file is missing", "An argument is negative"], answer: "A runtime object is incompatible with the cast target", explanation: "A cast does not change the object's actual runtime class." },
    { prompt: "Which exception usually signals an invalid argument value?", choices: ["IllegalArgumentException", "IllegalStateException", "IOException", "OutOfMemoryError"], answer: "IllegalArgumentException", explanation: "It identifies a value outside the method's accepted contract." },
    { prompt: "Which exception usually signals an invalid current object state?", choices: ["IllegalStateException", "IllegalArgumentException", "NumberFormatException", "FileNotFoundException"], answer: "IllegalStateException", explanation: "The call may be valid in general but invalid for the object's current state." },
    { prompt: "What may an immutable `List.of(...)` throw on `add`?", choices: ["UnsupportedOperationException", "ArrayStoreException", "IOException", "ArithmeticException"], answer: "UnsupportedOperationException", explanation: "The collection deliberately does not support mutation." },
    { prompt: "Which is a checked I/O exception?", choices: ["IOException", "NullPointerException", "ClassCastException", "IllegalStateException"], answer: "IOException", explanation: "IOException is checked and must be caught or declared." },
    { prompt: "FileNotFoundException is a subtype of which family?", choices: ["IOException", "RuntimeException", "Error", "SQLException"], answer: "IOException", explanation: "FileNotFoundException is a specific IOException subtype." },
    { prompt: "What should a thread generally do when it catches InterruptedException and cannot propagate it?", choices: ["Restore the interrupt flag or honor cancellation", "Ignore it silently", "Retry forever", "Convert it to NumberFormatException"], answer: "Restore the interrupt flag or honor cancellation", explanation: "Interruption is a cooperative cancellation signal." },
    { prompt: "What does ClassNotFoundException usually indicate?", choices: ["Dynamic lookup could not locate a named class", "A class failed to compile", "A null reference was dereferenced", "A database row was missing"], answer: "Dynamic lookup could not locate a named class", explanation: "It commonly points to a name, dependency, or class-loader configuration issue." },
    { prompt: "Where should you start when reading a stack trace?", choices: ["Exception type/message, then the first relevant application frame", "The last JDK frame only", "The build file", "The deepest dependency frame without context"], answer: "Exception type/message, then the first relevant application frame", explanation: "The type and message describe the failure; the first project frame points to application code to inspect." },
    { prompt: "What does a `Caused by` section usually provide?", choices: ["Lower-level cause details", "A guaranteed fix", "A compiler option", "The caller's HTTP status"], answer: "Lower-level cause details", explanation: "The cause chain can reveal the underlying I/O, database, or configuration problem." },
    { prompt: "Should ordinary missing search results always be exceptions?", choices: ["No, model expected absence with Optional or a result", "Yes, every time", "Only with checked exceptions", "Only in Spring"], answer: "No, model expected absence with Optional or a result", explanation: "Exceptions are usually clearer for exceptional failures than routine alternative outcomes." },
    { prompt: "Which API helps fail fast when a required reference is null?", choices: ["Objects.requireNonNull", "Integer.parseInt", "Arrays.sort", "Thread.sleep"], answer: "Objects.requireNonNull", explanation: "It checks a reference contract and can provide a useful message." },
    { prompt: "What is a safer alternative to a blind cast?", choices: ["Polymorphism or instanceof pattern matching", "Cast twice", "Catch Throwable", "Ignore the type"], answer: "Polymorphism or instanceof pattern matching", explanation: "They make the runtime type relationship explicit before accessing subtype behavior." },
    { prompt: "Which statement about Error is best?", choices: ["Usually not an ordinary application recovery condition", "Always catch and continue", "Checked by the compiler", "A subtype of RuntimeException"], answer: "Usually not an ordinary application recovery condition", explanation: "Error often signals serious JVM/environment problems that make safe recovery unreliable." },
    { prompt: "How do you preserve the original exception when translating it?", choices: ["Pass it as the cause", "Copy only its message", "Discard it", "Return null"], answer: "Pass it as the cause", explanation: "Preserving the cause retains its type and stack context for diagnosis." },
    { prompt: "What may Spring translate JDBC exceptions into?", choices: ["DataAccessException types", "ArrayIndexOutOfBoundsException", "ClassNotFoundException always", "No exception types"], answer: "DataAccessException types", explanation: "Spring's data access abstraction can translate technology-specific failures." },
    { prompt: "What does a stack frame identify?", choices: ["Class, method, and often source line", "Only the exception message", "A database table", "The variable's value in all cases"], answer: "Class, method, and often source line", explanation: "Frames show the call path through methods." },
    { prompt: "What is a good retry strategy for a transient integration failure?", choices: ["Bounded retries with backoff and idempotency where needed", "Retry forever immediately", "Catch and report success", "Repeat the payment without checking"], answer: "Bounded retries with backoff and idempotency where needed", explanation: "Retries need limits and duplicate-operation safety." },
    { prompt: "Should exception messages sent to end users include secrets or raw SQL?", choices: ["No, return safe details and keep diagnostics protected", "Yes, always", "Only in production", "Only for database failures"], answer: "No, return safe details and keep diagnostics protected", explanation: "User-facing messages should not leak credentials, personal data, or internals." },
    { prompt: "Which Java 17 feature can bind a checked runtime type in an instanceof condition?", choices: ["Pattern matching for instanceof", "try-with-resources", "varargs", "synchronized"], answer: "Pattern matching for instanceof", explanation: "Java 17 supports pattern matching for instanceof, reducing unsafe casts." },
    { prompt: "What should a debugger fix after seeing ArrayIndexOutOfBoundsException?", choices: ["The invalid index or boundary logic", "Only catch and ignore the error", "The package name", "The JVM heap size"], answer: "The invalid index or boundary logic", explanation: "Repair the source condition rather than hiding the symptom." }
  ];

  const predictionChoices = [
    ["A", "Normal output"],
    ["B", "Compile-time error"],
    ["C", "Runtime exception"]
  ];

  const predictions = [
    { title: "Null string dereference", code: "String str = null;\nSystem.out.println(str.length());", answer: "C", exception: "NullPointerException", explanation: "str is null, so length() has no receiver object." },
    { title: "Integer division by zero", code: "System.out.println(10 / 0);", answer: "C", exception: "ArithmeticException", explanation: "Integer division by zero is an arithmetic runtime failure." },
    { title: "Floating-point division by zero", code: "System.out.println(10.0 / 0.0);", answer: "A", exception: "", explanation: "Floating-point division follows IEEE 754 and prints Infinity, not ArithmeticException." },
    { title: "Malformed number", code: "System.out.println(Integer.parseInt(\"ABC\"));", answer: "C", exception: "NumberFormatException", explanation: "ABC is not a valid decimal integer representation." },
    { title: "Valid integer text", code: "System.out.println(Integer.parseInt(\"123\"));", answer: "A", exception: "", explanation: "The string contains valid integer digits and prints 123." },
    { title: "Past the array end", code: "int[] values = {1, 2};\nSystem.out.println(values[2]);", answer: "C", exception: "ArrayIndexOutOfBoundsException", explanation: "For length 2, valid indexes are 0 and 1." },
    { title: "Negative array size", code: "int[] values = new int[-1];", answer: "C", exception: "NegativeArraySizeException", explanation: "An array length cannot be negative." },
    { title: "Incompatible cast", code: "Object value = \"text\";\nInteger count = (Integer) value;", answer: "C", exception: "ClassCastException", explanation: "The runtime object is a String, not an Integer." },
    { title: "Pattern match", code: "Object value = \"text\";\nif (value instanceof String text) System.out.println(text.length());", answer: "A", exception: "", explanation: "The pattern matches and prints the string length." },
    { title: "Immutable list mutation", code: "var names = java.util.List.of(\"Ada\");\nnames.add(\"Grace\");", answer: "C", exception: "UnsupportedOperationException", explanation: "List.of returns an unmodifiable list." },
    { title: "Checked file read", code: "java.nio.file.Files.readString(java.nio.file.Path.of(\"missing.txt\"));", answer: "B", exception: "", explanation: "readString declares IOException; the method must catch or declare it." },
    { title: "Checked sleep", code: "Thread.sleep(1);", answer: "B", exception: "", explanation: "sleep may throw InterruptedException, which is checked." },
    { title: "Wrong catch for parse", code: "try { Integer.parseInt(\"x\"); }\ncatch (java.io.IOException error) { }", answer: "C", exception: "NumberFormatException", explanation: "IOException does not catch NumberFormatException, which propagates at runtime." },
    { title: "Null array reference", code: "int[] values = null;\nSystem.out.println(values[0]);", answer: "C", exception: "NullPointerException", explanation: "The array reference itself is null before the index is considered." },
    { title: "Last valid array index", code: "int[] values = {8, 9};\nSystem.out.println(values[1]);", answer: "A", exception: "", explanation: "Index 1 is the last valid index for a length-2 array." },
    { title: "Exact integer overflow", code: "System.out.println(Math.addExact(Integer.MAX_VALUE, 1));", answer: "C", exception: "ArithmeticException", explanation: "addExact throws when the sum overflows the int range." },
    { title: "Substring with invalid start", code: "System.out.println(\"abc\".substring(-1));", answer: "C", exception: "StringIndexOutOfBoundsException", explanation: "The start index is outside the string's valid range." },
    { title: "Short-circuit null guard", code: "String value = null;\nSystem.out.println(value == null || value.isEmpty());", answer: "A", exception: "", explanation: "The left operand is true, so || does not evaluate value.isEmpty()." },
    { title: "Checked class lookup", code: "Class.forName(\"missing.Driver\");", answer: "B", exception: "", explanation: "Class.forName declares checked ClassNotFoundException." },
    { title: "Numeric cast from string", code: "Object value = \"3\";\nNumber number = (Number) value;", answer: "C", exception: "ClassCastException", explanation: "A String is not a Number; casting does not parse the value." },
    { title: "Negative value to sqrt", code: "System.out.println(Math.sqrt(-1));", answer: "A", exception: "", explanation: "The floating-point result is NaN, not a Java exception." },
    { title: "Out-of-range byte literal", code: "byte value = 128;", answer: "B", exception: "", explanation: "The integer constant is outside the byte range, so assignment fails at compile time." },
    { title: "Map lookup and null", code: "var values = java.util.Map.of(\"a\", 1);\nSystem.out.println(values.get(\"b\").intValue());", answer: "C", exception: "NullPointerException", explanation: "The missing key returns null, and intValue() dereferences it." },
    { title: "Number parsing with whitespace", code: "System.out.println(Integer.parseInt(\" 7 \"));", answer: "C", exception: "NumberFormatException", explanation: "parseInt does not trim surrounding whitespace automatically." },
    { title: "Safe guarded parse", code: "String text = \"8\";\nif (text != null && !text.isBlank()) System.out.println(Integer.parseInt(text));", answer: "A", exception: "", explanation: "The reference is non-null and the text is a valid integer." }
  ];

  const detective = [
    { title: "Null account label", code: "String label = account.getLabel();\nSystem.out.println(label.trim());", type: "Possible NullPointerException", cause: "getLabel() returned null and trim() dereferenced it.", prevention: "Define whether label is required; validate it or model absence explicitly." },
    { title: "Divide by zero", code: "int average = total / count;", type: "ArithmeticException", cause: "count is zero for integer division.", prevention: "Validate count or define the empty-collection result before dividing." },
    { title: "Bad amount text", code: "int amount = Integer.parseInt(\"12x\");", type: "NumberFormatException", cause: "The text is not a valid integer.", prevention: "Validate user input and return a field-level correction." },
    { title: "Loop uses inclusive upper bound", code: "for (int i = 0; i <= items.length; i++) use(items[i]);", type: "ArrayIndexOutOfBoundsException", cause: "The final iteration uses index items.length.", prevention: "Use i < items.length or enhanced for." },
    { title: "Assumed subclass", code: "Object raw = \"invoice\";\nInteger id = (Integer) raw;", type: "ClassCastException", cause: "Runtime object is String, not Integer.", prevention: "Use an appropriate type, polymorphism, or instanceof pattern matching." },
    { title: "Negative quantity", code: "inventory.reserve(-4);", type: "IllegalArgumentException", cause: "A quantity violates the method's positive-value precondition.", prevention: "Validate at the public boundary and document the accepted range." },
    { title: "Closed stream reused", code: "reader.close();\nreader.readLine();", type: "IllegalStateException or IOException, depending on API", cause: "The resource lifecycle ended before another read.", prevention: "Keep resource scope explicit with try-with-resources and do not reuse closed resources." },
    { title: "Mutating a constant list", code: "var roles = List.of(\"reader\");\nroles.add(\"admin\");", type: "UnsupportedOperationException", cause: "The list returned by List.of is unmodifiable.", prevention: "Use a mutable copy when mutation is required; otherwise keep it immutable." },
    { title: "Missing config file", code: "new FileInputStream(\"/app/config/app.properties\");", type: "FileNotFoundException", cause: "The file cannot be opened at the configured path or permissions.", prevention: "Check deployment packaging, path, and access rights." },
    { title: "Socket read failed", code: "InputStream.read(); // peer closed connection", type: "IOException", cause: "The stream operation failed due to connection or I/O state.", prevention: "Use timeouts, resource cleanup, and a defined retry/failure policy." },
    { title: "Constraint violation", code: "statement.executeUpdate(); // duplicate unique key", type: "SQLException", cause: "The database rejected the write due to a constraint.", prevention: "Validate domain uniqueness where useful and handle transaction failure without partial success." },
    { title: "Task cancelled", code: "Thread.sleep(1000); // cancellation requested", type: "InterruptedException", cause: "Another thread interrupted the blocking task.", prevention: "Propagate or restore the interrupt flag and stop work cooperatively." },
    { title: "Missing plugin dependency", code: "Class.forName(\"com.acme.Plugin\");", type: "ClassNotFoundException", cause: "The configured class is absent or not visible to the loader.", prevention: "Verify class name, packaged dependency, and loader configuration." },
    { title: "Dereference after lookup", code: "Customer customer = map.get(id);\nreturn customer.name();", type: "Possible NullPointerException", cause: "The map contains no mapping for id.", prevention: "Use Optional, explicit not-found handling, or require a mapping before access." },
    { title: "Bad substring range", code: "\"order\".substring(2, 9);", type: "StringIndexOutOfBoundsException", cause: "The end index exceeds the string length.", prevention: "Validate range invariants and prefer safer parsing APIs." },
    { title: "Overflow was hidden", code: "int cents = dollars * 100;", type: "Possible silent integer overflow", cause: "The result may exceed the int range; ordinary multiplication wraps.", prevention: "Use long/BigDecimal as appropriate or Math.multiplyExact when overflow must be detected." },
    { title: "Wrong workflow phase", code: "payment.refund(); // payment is still pending", type: "IllegalStateException", cause: "The operation is invalid for the current lifecycle state.", prevention: "Model valid state transitions and check state before side effects." },
    { title: "Array allocated from untrusted size", code: "byte[] payload = new byte[requestedSize];", type: "NegativeArraySizeException or resource exhaustion", cause: "The supplied size may be negative or unreasonable.", prevention: "Validate non-negative bounds and cap sizes before allocation." },
    { title: "Ignored interruption", code: "try { queue.take(); } catch (InterruptedException ignored) { }", type: "InterruptedException swallowed", cause: "Cancellation was discarded, so the task may not stop promptly.", prevention: "Propagate it or restore the interrupt flag and return." },
    { title: "Index from unchecked request", code: "return results.get(requestedPage);", type: "IndexOutOfBoundsException", cause: "Requested page index is outside the result list.", prevention: "Validate pagination bounds and handle empty/out-of-range requests explicitly." }
  ];

  const decisions = [
    { prompt: "A form field contains letters, but code parses it with Integer.parseInt.", answer: "NumberFormatException", reason: "The text is not a valid integer representation; validate input and show a field error." },
    { prompt: "A required account reference is null and code invokes account.balance().", answer: "NullPointerException", reason: "An instance method is being called through a null reference; validate the boundary or invariant." },
    { prompt: "A config file read operation cannot open the requested path.", answer: "IOException", reason: "File opening failures are I/O errors; FileNotFoundException is a more specific subtype for missing/unopenable files." },
    { prompt: "A public method receives a negative quantity where only positive values are allowed.", answer: "IllegalArgumentException", reason: "The caller supplied a value outside the method's accepted argument contract." },
    { prompt: "A list is created with List.of and a later operation attempts to add an item.", answer: "UnsupportedOperationException", reason: "The immutable list does not support mutation." },
    { prompt: "An array of length four is accessed at index four.", answer: "ArrayIndexOutOfBoundsException", reason: "Valid array indexes end at length minus one, which is three here." },
    { prompt: "An object actually references a String but code casts it to Integer.", answer: "ClassCastException", reason: "The runtime object's type is incompatible with the cast target." },
    { prompt: "A database driver reports a failed insert because a constraint was violated.", answer: "SQLException", reason: "JDBC reports database operation failures through SQLException; a framework may translate it." },
    { prompt: "A required driver class name is loaded reflectively but is absent from the runtime classpath.", answer: "ClassNotFoundException", reason: "Dynamic class lookup cannot find the requested class." },
    { prompt: "A worker catches InterruptedException and must stop its blocking task.", answer: "InterruptedException", reason: "Treat interruption as cancellation; propagate it or restore the interrupt status." },
    { prompt: "Integer arithmetic attempts 15 divided by zero.", answer: "ArithmeticException", reason: "Integral division by zero raises ArithmeticException." },
    { prompt: "A payment is refunded before the transaction has reached a refundable state.", answer: "IllegalStateException", reason: "The operation is not valid for the object's current lifecycle state." },
    { prompt: "A mandatory constructor argument is null and must be rejected immediately.", answer: "NullPointerException", reason: "Objects.requireNonNull conventionally throws NullPointerException for a null required reference." },
    { prompt: "An uploaded stream fails while being read because the connection drops.", answer: "IOException", reason: "The stream operation failed due to an I/O condition." },
    { prompt: "A parsed page number is negative but the request contract requires zero or greater.", answer: "IllegalArgumentException", reason: "The supplied value violates the accepted argument range." },
    { prompt: "A search result is absent, represented as Optional.empty, then code calls get() without checking.", answer: "NoSuchElementException", reason: "Optional.get throws when the Optional is empty; check presence or use an explicit fallback." },
    { prompt: "A file export reports that the configured output location cannot be written.", answer: "IOException", reason: "The file write/open failure is an I/O problem; verify path and permissions." },
    { prompt: "A String is cast to a custom Payment class without checking its runtime type.", answer: "ClassCastException", reason: "The runtime value cannot be converted to Payment by a cast." },
    { prompt: "An operation tries to read from a resource after its lifecycle has been closed.", answer: "IllegalStateException", reason: "The call is invalid for the current resource state; specific APIs may also report an IOException." },
    { prompt: "An input amount has a valid numeric form, but the business API requires amount greater than zero.", answer: "IllegalArgumentException", reason: "The numeric value violates the API's precondition even though parsing succeeded." },
    { prompt: "A collection is an immutable view and a service calls clear().", answer: "UnsupportedOperationException", reason: "The collection intentionally does not support the requested mutation." },
    { prompt: "A host name cannot be resolved during a network operation.", answer: "IOException", reason: "Network resolution/connectivity errors surface through I/O exception types." },
    { prompt: "A public API receives a negative array-size request and validates size before allocation.", answer: "IllegalArgumentException", reason: "Reject the invalid requested size at the method boundary instead of allocating an invalid array." },
    { prompt: "A required service collaborator was not initialized and is dereferenced.", answer: "NullPointerException", reason: "The reference has no object; constructor injection and invariant checks prevent this." },
    { prompt: "A required repository lookup returns null and the caller immediately invokes a method on that result.", answer: "NullPointerException", reason: "Validate required results or represent absence explicitly before dereferencing." }
  ];

  const debugging = [
    { title: "Parsing untrusted age", code: "int age = Integer.parseInt(request.getParameter(\"age\"));", issue: "Malformed text can throw NumberFormatException before the request receives a useful response.", fix: "Validate and parse at the request boundary; report a safe field-level error." },
    { title: "Null profile", code: "return customer.getProfile().getName();", issue: "Either lookup in the chain may be null, causing NullPointerException.", fix: "Model absence explicitly, validate required relationships, or use safe navigation through Optional." },
    { title: "Off-by-one array loop", code: "for (int i = 0; i <= values.length; i++) total += values[i];", issue: "The final iteration indexes values.length, which is one past the end.", fix: "Use i < values.length or an enhanced for-loop." },
    { title: "Division by empty count", code: "int mean = sum / count;", issue: "A zero count causes ArithmeticException.", fix: "Handle the empty case before division and define its intended result." },
    { title: "Blind cast", code: "Payment payment = (Payment) value;", issue: "An incompatible runtime value causes ClassCastException.", fix: "Use polymorphism or check with instanceof pattern matching before the cast." },
    { title: "Mutating immutable list", code: "List<String> roles = List.of(\"reader\");\nroles.add(\"writer\");", issue: "List.of returns an unmodifiable list; add throws UnsupportedOperationException.", fix: "Create a mutable copy if mutation is part of the requirement." },
    { title: "Invalid negative amount", code: "void deposit(int amount) { balance += amount; }", issue: "Negative values violate the domain precondition and silently corrupt balance.", fix: "Reject amount <= 0 with IllegalArgumentException before changing state." },
    { title: "Call after close", code: "connection.close();\nconnection.commit();", issue: "The operation is attempted after the resource is closed; the driver may report IllegalStateException or SQLException.", fix: "Define resource ownership and keep use inside a try-with-resources scope." },
    { title: "Wrong path assumption", code: "Files.readString(Path.of(\"config/app.json\"));", issue: "Relative paths depend on the process working directory and may be absent in deployment.", fix: "Use an explicit configuration/resource location and handle IOException." },
    { title: "Swallowed database failure", code: "try { save(); } catch (SQLException ignored) { }\nreturn \"saved\";", issue: "The method reports success after persistence failed.", fix: "Rollback/propagate or translate the failure; return an accurate outcome." },
    { title: "Lost cause", code: "catch (SQLException error) { throw new IllegalStateException(error.getMessage()); }", issue: "The original exception type and stack are discarded.", fix: "Pass error as the cause: new IllegalStateException(message, error)." },
    { title: "Ignored interruption", code: "try { Thread.sleep(1000); } catch (InterruptedException ignored) { }", issue: "The task discards its cancellation request.", fix: "Propagate InterruptedException or restore the interrupt flag and stop." },
    { title: "Missing dynamic class", code: "Class.forName(config.getDriver());", issue: "The configured class may not exist at runtime and the checked exception is unhandled.", fix: "Catch or declare ClassNotFoundException at the configuration boundary; verify dependency packaging." },
    { title: "Bad substring bounds", code: "String prefix = code.substring(0, 20);", issue: "Short values cause StringIndexOutOfBoundsException.", fix: "Check length or use a safe truncation helper." },
    { title: "Unsafe array size", code: "byte[] upload = new byte[request.contentLength()];", issue: "A negative or enormous request size can fail allocation or exhaust memory.", fix: "Validate the size range and enforce upload limits before allocating." },
    { title: "Unbounded retry", code: "while (true) { try { gateway.charge(); break; } catch (IOException e) { } }", issue: "A permanent outage can cause an infinite tight loop and duplicate payment attempts.", fix: "Use bounded retry/backoff, timeouts, and idempotency keys." },
    { title: "Wrong exception for bad state", code: "void commit() { if (status != READY) throw new IllegalArgumentException(); }", issue: "The method argument may be valid; the object state is the problem.", fix: "Use IllegalStateException and model allowed state transitions." },
    { title: "Returning Optional.get blindly", code: "return findCustomer(id).get();", issue: "An empty Optional causes NoSuchElementException.", fix: "Use orElseThrow with a meaningful outcome or branch on presence." },
    { title: "Catch Throwable", code: "try { process(); } catch (Throwable failure) { return null; }", issue: "This catches serious Errors and hides programming failures behind null.", fix: "Catch only expected exception types that this layer can handle." },
    { title: "Missing file treated as empty", code: "try { return readConfig(); } catch (IOException e) { return \"{}\"; }", issue: "A missing/broken configuration silently becomes a success-shaped default.", fix: "Use a documented default only when intended; otherwise fail clearly and preserve diagnostics." },
    { title: "Unsafe integer overflow", code: "int cents = dollars * 100;", issue: "Overflow silently wraps and may corrupt a monetary value.", fix: "Use long/BigDecimal appropriately or Math.multiplyExact and define the failure response." },
    { title: "Database constraint conflict", code: "insertUser(email); // duplicate email", issue: "The database can reject the insert with SQLException despite a prior check due to concurrency.", fix: "Enforce a database constraint, handle the conflict, and keep transaction behavior consistent." },
    { title: "Unchecked null collaborator", code: "this.repository = repository;\nrepository.save(entity);", issue: "A null dependency causes NullPointerException at use time.", fix: "Require a non-null dependency in the constructor and use dependency injection." },
    { title: "Parsing whitespace", code: "int page = Integer.parseInt(input); // input is \" 2 \"", issue: "parseInt does not trim whitespace and throws NumberFormatException.", fix: "Normalize and validate input according to the API contract before parsing." },
    { title: "Unsafe class-loader assumption", code: "Class.forName(\"com.example.Plugin\");", issue: "The plugin may be absent or invisible to the active loader, causing ClassNotFoundException.", fix: "Validate deployment/class-loader configuration and report a safe startup diagnostic." }
  ];

  const slides = [
    { title: "Why Built-in Exceptions Exist", explain: "Java gives common failures standard names so applications and libraries can communicate consistently.", code: "NumberFormatException → input is not a number", diagram: "failure → standard type → diagnosis", real: "Reject an invalid account identifier at the request boundary.", tip: "Name the exception and explain why it matches." },
    { title: "The Exception Hierarchy", explain: "Throwable branches to Error and Exception; RuntimeException is the unchecked branch within Exception.", code: "Throwable → Exception → RuntimeException", diagram: "Throwable → Error / Exception → families", real: "Classify IOException as checked and NPE as unchecked.", tip: "Classification follows inheritance, not severity." },
    { title: "Checked Exceptions", explain: "A checked exception requires the caller to catch it or declare it onward.", code: "readFile() throws IOException", diagram: "API → caller handles or propagates", real: "A report exporter lets its caller handle an unavailable file.", tip: "throws declares; it does not catch." },
    { title: "Unchecked Exceptions", explain: "RuntimeException subtypes often reveal invalid input, state, or a programming defect.", code: "IllegalArgumentException / NPE / NumberFormatException", diagram: "bad input or state → runtime signal", real: "Validate a page number before indexing.", tip: "Prevent defects at their source instead of catching everything." },
    { title: "NullPointerException", explain: "A null reference points to no object; invoking an instance operation through it fails.", code: "Objects.requireNonNull(id, \"id\");", diagram: "reference → null → no object", real: "Model an optional customer lookup with Optional.", tip: "Validate required references at boundaries." },
    { title: "NumberFormatException", explain: "Parsing fails when text does not fit the requested number format.", code: "Integer.parseInt(userText)", diagram: "text → validate → parse / explain", real: "Show a field-level error for an invalid amount.", tip: "Do not use exceptions as routine bulk-data parsing control flow." },
    { title: "IOException", explain: "I/O can fail because paths, permissions, storage, or network streams fail.", code: "try (var in = Files.newInputStream(path)) { ... }", diagram: "open → read/write → close safely", real: "Import a customer CSV from a configured path.", tip: "Use try-with-resources and preserve the cause." },
    { title: "SQLException", explain: "Database operations may fail because of connectivity, SQL, driver, or constraint issues.", code: "catch (SQLException e) { rollback(); }", diagram: "repository → transaction → safe mapping", real: "Handle a unique-key conflict without claiming success.", tip: "Inspect cause/SQLState in protected diagnostics." },
    { title: "Enterprise Debugging", explain: "Use the exception type, message, cause chain, and first relevant application frame to find evidence.", code: "type → cause → file:line → fix boundary", diagram: "evidence → source → prevention", real: "Trace a failed payment to its upstream timeout.", tip: "Log once at the boundary with useful context." },
    { title: "Key Takeaways", explain: "Recognize standard types, prevent predictable failures, and handle only what you can recover from.", code: "validate · preserve cause · respond safely", diagram: "prevent → diagnose → recover", real: "Keep the banking service available without false success.", tip: "Use standard types first; custom types add domain meaning." }
  ];

  const interviews = [
    { q: "What are built-in exceptions?", a: "Predefined Throwable subclasses in the Java platform that describe common abnormal conditions. They provide a standard vocabulary for JDK APIs, applications, and frameworks.", follow: "Name some checked and unchecked examples.", trap: "Built-in does not mean every occurrence should be caught." },
    { q: "What is NullPointerException?", a: "An unchecked exception that occurs when code uses a null reference as though it referred to an object, such as calling an instance method through it.", follow: "How do you prevent it?", trap: "Optional is not a universal replacement for every nullable field." },
    { q: "What causes ArithmeticException?", a: "Integer division or remainder by zero, and some exact arithmetic operations when overflow is detected.", follow: "What does 10.0 / 0.0 produce?", trap: "Floating-point arithmetic yields Infinity or NaN rather than ArithmeticException for division by zero." },
    { q: "Checked vs unchecked exceptions?", a: "Checked exceptions are Exception subtypes other than RuntimeException and require catch-or-declare handling. RuntimeException and Error branches are unchecked.", follow: "Does checked mean more severe?", trap: "No, it is a compiler classification." },
    { q: "Why does NumberFormatException happen?", a: "A parsing method such as Integer.parseInt receives text that cannot be represented in the requested numeric format.", follow: "How would you handle form input?", trap: "Validate at the boundary and return a useful field-level message." },
    { q: "IllegalArgumentException vs IllegalStateException?", a: "IllegalArgumentException signals an unacceptable method argument; IllegalStateException signals that the object's current state does not permit the operation.", follow: "Give a lifecycle example.", trap: "Do not use IllegalArgumentException for every rejected operation." },
    { q: "Explain the exception hierarchy.", a: "Throwable is the root under Object. Error and Exception extend it. RuntimeException extends Exception; other Exception subtypes are checked.", follow: "Where does IOException belong?", trap: "Error is not a subtype of Exception." },
    { q: "How does exception propagation work?", a: "At runtime, the JVM searches for a compatible handler in the current method, then unwinds to callers until one is found or the uncaught boundary is reached.", follow: "What is a stack frame?", trap: "A throws declaration is not the runtime handler." },
    { q: "How do you prevent NPE?", a: "Validate required values at boundaries, establish invariants in constructors, use Optional for expected absence, and avoid dereferencing untrusted references without checks.", follow: "What does requireNonNull do?", trap: "It fails fast; it does not fix a caller's business logic by itself." },
    { q: "How should Spring Boot handle data exceptions?", a: "Keep persistence failures in the data/service layer, preserve causes, and map known application outcomes to safe HTTP responses at a web boundary such as ControllerAdvice.", follow: "Should a raw stack trace go to the client?", trap: "No; protect diagnostics and avoid leaking internals." },
    { q: "How do you read a stack trace?", a: "Read exception type and message, inspect caused-by sections, then find the first relevant application frame and trace caller frames to learn how the bad value arrived.", follow: "What does File.java:18 indicate?", trap: "The first frame is not always your source; skip library frames to locate the application boundary." },
    { q: "When should an exception be retried?", a: "Only when the failure is plausibly transient, the operation is safe to repeat or idempotent, and retries are bounded with backoff and timeouts.", follow: "Can a payment timeout be retried blindly?", trap: "No; the remote outcome may be unknown and a duplicate charge is possible." }
  ];

  function makeExample(name, body) {
    return `public class ${name} {\n${body.trim().split("\n").map(line => `    ${line}`).join("\n")}\n}`;
  }

  const examples = [
    { title: "ArithmeticException", code: makeExample("ArithmeticExceptionExample", `public static void main(String[] args) {
    try { System.out.println(10 / 0); }
    catch (ArithmeticException error) { System.out.println(error.getClass().getSimpleName()); }
}`) },
    { title: "NullPointerException", code: makeExample("NullPointerExceptionExample", `public static void main(String[] args) {
    String name = null;
    try { System.out.println(name.length()); }
    catch (NullPointerException error) { System.out.println("name is missing"); }
}`) },
    { title: "NumberFormatException", code: makeExample("NumberFormatExceptionExample", `public static void main(String[] args) {
    try { System.out.println(Integer.parseInt("ABC")); }
    catch (NumberFormatException error) { System.out.println("Enter digits only"); }
}`) },
    { title: "ArrayIndexOutOfBoundsException", code: makeExample("ArrayBoundsExample", `public static void main(String[] args) {
    int[] values = {1, 2, 3};
    try { System.out.println(values[3]); }
    catch (ArrayIndexOutOfBoundsException error) { System.out.println("index outside array"); }
}`) },
    { title: "ClassCastException", code: makeExample("ClassCastExceptionExample", `public static void main(String[] args) {
    Object value = "text";
    try { Integer count = (Integer) value; System.out.println(count); }
    catch (ClassCastException error) { System.out.println("runtime type was String"); }
}`) },
    { title: "IllegalArgumentException", code: makeExample("IllegalArgumentExample", `static int quantity(int value) {
    if (value <= 0) throw new IllegalArgumentException("quantity must be positive");
    return value;
}
public static void main(String[] args) {
    try { System.out.println(quantity(-2)); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "IllegalStateException", code: makeExample("IllegalStateExample", `static final class Session {
    private boolean closed;
    void read() { if (closed) throw new IllegalStateException("session closed"); }
    void close() { closed = true; }
}
public static void main(String[] args) {
    Session session = new Session(); session.close();
    try { session.read(); } catch (IllegalStateException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "UnsupportedOperationException", code: makeExample("UnsupportedOperationExample", `public static void main(String[] args) {
    var names = java.util.List.of("Ada", "Grace");
    try { names.add("Linus"); }
    catch (UnsupportedOperationException error) { System.out.println("read-only list"); }
}`) },
    { title: "IOException", code: makeExample("IOExceptionExample", `static String read() throws java.io.IOException {
    throw new java.io.IOException("simulated stream failure");
}
public static void main(String[] args) {
    try { System.out.println(read()); }
    catch (java.io.IOException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "FileNotFoundException", code: makeExample("FileNotFoundExample", `static void open() throws java.io.FileNotFoundException {
    throw new java.io.FileNotFoundException("settings.properties");
}
public static void main(String[] args) {
    try { open(); } catch (java.io.FileNotFoundException error) { System.out.println("configuration missing"); }
}`) },
    { title: "SQLException", code: makeExample("SQLExceptionExample", `static void query() throws java.sql.SQLException {
    throw new java.sql.SQLException("simulated constraint failure", "23000");
}
public static void main(String[] args) {
    try { query(); } catch (java.sql.SQLException error) { System.out.println("SQLState=" + error.getSQLState()); }
}`) },
    { title: "InterruptedException", code: makeExample("InterruptedExample", `static void waitForWork() throws InterruptedException {
    throw new InterruptedException("cancel requested");
}
public static void main(String[] args) {
    try { waitForWork(); }
    catch (InterruptedException error) {
        Thread.currentThread().interrupt();
        System.out.println("cancellation respected");
    }
}`) },
    { title: "ClassNotFoundException", code: makeExample("ClassNotFoundExample", `public static void main(String[] args) {
    try { Class.forName("missing.example.Driver"); }
    catch (ClassNotFoundException error) { System.out.println("check runtime dependency"); }
}`) },
    { title: "Banking validation", code: makeExample("BankingValidationExample", `static int withdraw(int balance, int amount) {
    if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
    if (amount > balance) throw new IllegalStateException("insufficient funds");
    return balance - amount;
}
public static void main(String[] args) {
    try { System.out.println(withdraw(500, 100)); }
    catch (IllegalArgumentException | IllegalStateException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "ATM example", code: makeExample("AtmExample", `static int parseAmount(String text) {
    try { return Integer.parseInt(text); }
    catch (NumberFormatException error) { throw new IllegalArgumentException("amount must be digits", error); }
}
public static void main(String[] args) {
    try { System.out.println("approved " + parseAmount("250")); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Hospital lookup", code: makeExample("HospitalLookupExample", `static java.util.Optional<String> findPatient(int id) {
    return id == 1 ? java.util.Optional.of("Patient record") : java.util.Optional.empty();
}
public static void main(String[] args) {
    System.out.println(findPatient(2).orElse("No matching patient"));
}`) },
    { title: "Student portal", code: makeExample("StudentPortalExample", `static String grade(int score) {
    if (score < 0 || score > 100) throw new IllegalArgumentException("score must be 0..100");
    return score >= 50 ? "Pass" : "Retry";
}
public static void main(String[] args) {
    try { System.out.println(grade(72)); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Airline reservation", code: makeExample("AirlineReservationExample", `static final class SeatUnavailableException extends RuntimeException {
    SeatUnavailableException(String seat) { super("seat unavailable: " + seat); }
}
static String reserve(String seat, boolean available) {
    if (!available) throw new SeatUnavailableException(seat);
    return "reserved " + seat;
}
public static void main(String[] args) {
    try { System.out.println(reserve("12A", true)); }
    catch (SeatUnavailableException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "E-commerce quantity", code: makeExample("EcommerceQuantityExample", `static int total(int quantity, int unitPrice) {
    if (quantity <= 0 || unitPrice < 0) throw new IllegalArgumentException("invalid order values");
    return Math.multiplyExact(quantity, unitPrice);
}
public static void main(String[] args) {
    try { System.out.println(total(3, 125)); }
    catch (ArithmeticException | IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Payment gateway timeout", code: makeExample("PaymentGatewayExample", `static String charge() throws java.io.IOException {
    throw new java.io.IOException("simulated gateway timeout");
}
public static void main(String[] args) {
    try { System.out.println(charge()); }
    catch (java.io.IOException error) { System.out.println("payment outcome unknown; check status before retry"); }
}`) },
    { title: "Input validation", code: makeExample("InputValidationExample", `static int parsePositive(String text) {
    try {
        int value = Integer.parseInt(text.trim());
        if (value <= 0) throw new IllegalArgumentException("value must be positive");
        return value;
    } catch (NumberFormatException error) {
        throw new IllegalArgumentException("enter digits only", error);
    }
}
public static void main(String[] args) {
    try { System.out.println(parsePositive("12")); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Optional example", code: makeExample("OptionalExample", `static java.util.Optional<String> findName(int id) {
    return id == 7 ? java.util.Optional.of("Ada") : java.util.Optional.empty();
}
public static void main(String[] args) {
    System.out.println(findName(8).orElse("unknown"));
}`) },
    { title: "Objects.requireNonNull", code: makeExample("RequireNonNullExample", `static String normalize(String value) {
    return java.util.Objects.requireNonNull(value, "value").trim();
}
public static void main(String[] args) {
    try { System.out.println(normalize(null)); }
    catch (NullPointerException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Array validation", code: makeExample("ArrayValidationExample", `static int at(int[] values, int index) {
    if (values == null) throw new IllegalArgumentException("values required");
    if (index < 0 || index >= values.length) throw new IndexOutOfBoundsException("index");
    return values[index];
}
public static void main(String[] args) {
    try { System.out.println(at(new int[]{4, 8}, 1)); }
    catch (IndexOutOfBoundsException | IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Safe casting", code: makeExample("SafeCastingExample", `static int textLength(Object value) {
    if (value instanceof String text) return text.length();
    return 0;
}
public static void main(String[] args) {
    System.out.println(textLength("Java"));
}`) },
    { title: "File upload size validation", code: makeExample("FileUploadExample", `static byte[] accept(byte[] upload, int maxBytes) {
    java.util.Objects.requireNonNull(upload, "upload");
    if (upload.length > maxBytes) throw new IllegalArgumentException("upload too large");
    return upload.clone();
}
public static void main(String[] args) {
    try { System.out.println(accept(new byte[]{1, 2, 3}, 10).length); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "CSV import", code: makeExample("CsvImportExample", `static int parseRow(String row) throws java.io.IOException {
    try { return Integer.parseInt(row.trim()); }
    catch (NumberFormatException error) { throw new java.io.IOException("invalid CSV field: " + row, error); }
}
public static void main(String[] args) {
    try { System.out.println(parseRow("42")); }
    catch (java.io.IOException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "REST API response analogue", code: makeExample("RestApiAnalogueExample", `record ApiError(int status, String code, String message) {}
static ApiError map(RuntimeException error) {
    if (error instanceof IllegalArgumentException) return new ApiError(400, "INVALID_INPUT", "Check the request.");
    return new ApiError(500, "INTERNAL_ERROR", "Request could not be completed.");
}
public static void main(String[] args) {
    ApiError response = map(new IllegalArgumentException("internal detail"));
    System.out.println(response.status() + " " + response.code());
}`) },
    { title: "Database access", code: makeExample("DatabaseExample", `static void save() throws java.sql.SQLException {
    throw new java.sql.SQLException("simulated database outage", "08001");
}
public static void main(String[] args) {
    try { save(); }
    catch (java.sql.SQLException error) { System.out.println("database unavailable; state=" + error.getSQLState()); }
}`) },
    { title: "Spring controller analogue", code: makeExample("SpringControllerAnalogueExample", `static String status(RuntimeException error) {
    if (error instanceof IllegalArgumentException) return "400 Bad Request";
    if (error instanceof java.util.NoSuchElementException) return "404 Not Found";
    return "500 Internal Server Error";
}
public static void main(String[] args) {
    System.out.println(status(new IllegalArgumentException("bad input")));
}`) },
    { title: "Spring service analogue", code: makeExample("SpringServiceAnalogueExample", `static String createUser(String email) {
    if (email == null || !email.contains("@")) throw new IllegalArgumentException("valid email required");
    return "created";
}
public static void main(String[] args) {
    try { System.out.println(createUser("ada@example.test")); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Repository analogue", code: makeExample("RepositoryAnalogueExample", `static java.util.Optional<String> find(int id) {
    return id == 3 ? java.util.Optional.of("record") : java.util.Optional.empty();
}
public static void main(String[] args) {
    System.out.println(find(9).orElse("not found"));
}`) },
    { title: "Validation example", code: makeExample("ValidationExample", `record Age(int value) {
    Age { if (value < 0 || value > 130) throw new IllegalArgumentException("age out of range"); }
}
public static void main(String[] args) {
    try { System.out.println(new Age(35)); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Enterprise logging", code: makeExample("EnterpriseLoggingExample", `static void load() throws java.io.IOException { throw new java.io.IOException("storage unavailable"); }
public static void main(String[] args) {
    try { load(); }
    catch (java.io.IOException error) {
        System.out.println("requestId=REQ-42");
        System.out.println("failure=" + error.getClass().getSimpleName());
    }
}`) },
    { title: "Modern Java guard", code: makeExample("ModernJavaExample", `record Customer(String name) {
    Customer { java.util.Objects.requireNonNull(name, "name"); }
}
static java.util.Optional<Customer> lookup(int id) {
    return id == 1 ? java.util.Optional.of(new Customer("Ada")) : java.util.Optional.empty();
}
public static void main(String[] args) {
    lookup(1).map(Customer::name).ifPresent(System.out::println);
}`) },
    { title: "Stream processing", code: makeExample("StreamProcessingExample", `public static void main(String[] args) {
    var values = java.util.List.of("2", "5", "8");
    int sum = values.stream().mapToInt(Integer::parseInt).sum();
    System.out.println(sum);
}`) },
    { title: "Record validation", code: makeExample("RecordValidationExample", `record Money(int cents) {
    Money { if (cents < 0) throw new IllegalArgumentException("cents cannot be negative"); }
}
public static void main(String[] args) {
    try { System.out.println(new Money(250)); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Enterprise error translation", code: makeExample("EnterpriseErrorHandlingExample", `static final class DataFailure extends RuntimeException {
    DataFailure(String message, Throwable cause) { super(message, cause); }
}
static void repository() throws java.sql.SQLException { throw new java.sql.SQLException("driver detail"); }
static void service() {
    try { repository(); }
    catch (java.sql.SQLException cause) { throw new DataFailure("could not load record", cause); }
}
public static void main(String[] args) {
    try { service(); }
    catch (DataFailure error) { System.out.println(error.getMessage() + ": " + error.getCause().getClass().getSimpleName()); }
}`) },
    { title: "Debugging example", code: makeExample("DebuggingExample", `static int parsePage(String text) {
    try { return Integer.parseInt(text); }
    catch (NumberFormatException cause) { throw new IllegalArgumentException("page must be a whole number", cause); }
}
public static void main(String[] args) {
    try { System.out.println(parsePage("3")); }
    catch (IllegalArgumentException error) { System.out.println(error.getMessage()); }
}`) },
    { title: "Complete banking simulator", code: makeExample("CompleteBankingSimulator", `static final class Account {
    private int balance;
    Account(int balance) {
        if (balance < 0) throw new IllegalArgumentException("balance cannot be negative");
        this.balance = balance;
    }
    int withdraw(int amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        if (amount > balance) throw new IllegalStateException("insufficient funds");
        balance -= amount;
        return balance;
    }
}
static int parseId(String text) {
    try {
        int id = Integer.parseInt(text);
        if (id <= 0) throw new IllegalArgumentException("account ID must be positive");
        return id;
    } catch (NumberFormatException cause) {
        throw new IllegalArgumentException("account ID must contain digits", cause);
    }
}
public static void main(String[] args) {
    var accounts = java.util.Map.of(123, new Account(5_000));
    try {
        Account account = accounts.get(parseId("123"));
        if (account == null) throw new IllegalArgumentException("customer not found");
        System.out.println("remaining=" + account.withdraw(750));
    } catch (IllegalArgumentException | IllegalStateException error) {
        System.out.println("declined: " + error.getMessage());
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
  restore(keys.decision, completed.decision);

  function updateProgress(message) {
    const score = completed.quiz.size;
    document.getElementById("builtin-quiz-score").textContent = `${score} / ${quizzes.length}`;
    document.getElementById("builtin-quiz-progress").value = score;
    document.getElementById("builtin-xp").textContent =
      `${score * 10 + completed.prediction.size * 3 + completed.decision.size * 5} XP`;
    document.getElementById("builtin-challenge-count").textContent =
      `${completed.decision.size} / ${decisions.length} design decisions`;
    const status = document.getElementById("builtin-quiz-status");
    if (message) status.textContent = message;
    else if (!storageAvailable) status.textContent = "Progress is tracked for this visit, but browser storage is unavailable.";
    else if (score === quizzes.length) status.textContent = "All quiz checkpoints complete. Progress is saved on this device.";
  }

  function renderScenarios() {
    const grid = document.getElementById("scenario-grid");
    scenarios.forEach((scenario, index) => {
      const detailsId = `builtin-scenario-${index + 1}`;
      const card = document.createElement("article");
      card.className = "scenario-card";
      card.innerHTML = `<h3>${escapeHtml(scenario.title)}</h3><p>${escapeHtml(scenario.problem)}</p><button class="reveal-button scenario-reveal" type="button" aria-expanded="false" aria-controls="${detailsId}">Reveal likely exceptions</button><div class="scenario-details" id="${detailsId}" hidden><p><strong>Exception clue:</strong> ${escapeHtml(scenario.answer)}</p></div>`;
      grid.append(card);
    });
  }

  function renderExamples() {
    const list = document.getElementById("example-list");
    examples.forEach((example, index) => {
      const card = document.createElement("article");
      card.className = "builtin-example-card";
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
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><p>What happens?</p><div class="prediction-options">${predictionChoices.map(([key, label]) => `<button type="button" data-prediction="${index}" data-answer="${key}" ${done ? "disabled" : ""}>${key}. ${escapeHtml(label)}</button>`).join("")}</div><p class="interactive-feedback${done ? " is-correct" : ""}" data-prediction-feedback="${index}" role="status" aria-live="polite">${done ? "Solved checkpoint." : "Choose a prediction."}</p>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderDetective() {
    const list = document.getElementById("detective-list");
    detective.forEach((item, index) => {
      const answerId = `builtin-detective-${index + 1}`;
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><button class="reveal-button detective-reveal" type="button" aria-expanded="false" aria-controls="${answerId}">Reveal diagnosis</button><div class="detective-answer" id="${answerId}" hidden><p><strong>Exception / issue:</strong> ${escapeHtml(item.type)}</p><p><strong>Root cause:</strong> ${escapeHtml(item.cause)}</p><p><strong>Prevention:</strong> ${escapeHtml(item.prevention)}</p></div>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
  }

  function renderDecisions() {
    const list = document.getElementById("decision-list");
    decisions.forEach((item, index) => {
      const done = completed.decision.has(String(index));
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. Identify the likely exception</h3><p>${escapeHtml(item.prompt)}</p><div class="decision-options">${["NullPointerException", "NumberFormatException", "IOException", "IllegalArgumentException"].map(choice => `<button type="button" data-decision="${index}" data-answer="${choice}" ${done ? "disabled" : ""}>${choice}</button>`).join("")}</div><p class="interactive-feedback" data-decision-feedback="${index}" role="status" aria-live="polite">${done ? "Attempt saved." : "Choose an exception to reveal the reasoning."}</p>`;
      list.append(card);
    });
  }

  function renderDebugging() {
    const list = document.getElementById("debugging-list");
    debugging.forEach((item, index) => {
      const answerId = `builtin-bug-${index + 1}`;
      const card = document.createElement("article");
      card.className = "interactive-card";
      card.innerHTML = `<h3>${index + 1}. ${escapeHtml(item.title)}</h3><pre><code class="language-java">${escapeHtml(item.code)}</code></pre><button class="reveal-button bug-reveal" type="button" aria-expanded="false" aria-controls="${answerId}">Reveal issue and fix</button><div class="detective-answer" id="${answerId}" hidden><p><strong>Issue:</strong> ${escapeHtml(item.issue)}</p><p><strong>Fix:</strong> ${escapeHtml(item.fix)}</p></div>`;
      list.append(card);
    });
    if (window.Prism) window.Prism.highlightAllUnder(list);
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
      article.id = `builtin-slide-${index + 1}`;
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
  renderDetective();
  renderDecisions();
  renderDebugging();
  renderSlides();
  renderInterviews();
  updateProgress();

  function setDisclosure(button, panel, openText, closedText) {
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    panel.hidden = expanded;
    button.textContent = expanded ? openText : closedText;
  }

  document.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const hierarchyButton = target.closest("[data-hierarchy]");
    if (hierarchyButton) {
      const family = hierarchyButton.dataset.hierarchy;
      document.querySelectorAll(".hierarchy-filter").forEach(button => button.setAttribute("aria-pressed", String(button === hierarchyButton)));
      const tree = document.getElementById("exception-tree");
      tree.dataset.active = family === "all" ? "" : family;
      const messages = {
        all: "The hierarchy starts at Throwable: Error and Exception are its direct branches.",
        checked: "Checked examples include IOException, SQLException, InterruptedException, and ClassNotFoundException. They require catch-or-declare handling.",
        runtime: "RuntimeException is unchecked. NullPointerException, NumberFormatException, and IllegalArgumentException are examples.",
        error: "Error types such as OutOfMemoryError are unchecked and are generally not ordinary application recovery conditions."
      };
      document.getElementById("hierarchy-result").textContent = messages[family];
      return;
    }

    const classificationButton = target.closest("[data-classification]");
    if (classificationButton) {
      document.querySelectorAll(".classification-tab").forEach(button => button.setAttribute("aria-pressed", String(button === classificationButton)));
      document.getElementById("classification-result").textContent = classifications[classificationButton.dataset.classification];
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
        feedback.textContent = `Correct! ${item.explanation}${item.exception ? ` Exception: ${item.exception}.` : ""}`;
        card.querySelectorAll("[data-prediction]").forEach(button => { button.disabled = true; });
        updateProgress(`Prediction ${completed.prediction.size} of ${predictions.length} solved.`);
      } else {
        feedback.classList.add("is-incorrect");
        feedback.textContent = `Not quite. ${item.explanation}${item.exception ? ` The exception is ${item.exception}.` : ""}`;
      }
      return;
    }

    const decisionButton = target.closest("[data-decision]");
    if (decisionButton) {
      const index = Number(decisionButton.dataset.decision);
      const item = decisions[index];
      if (!item || completed.decision.has(String(index))) return;
      completed.decision.add(String(index));
      persist(keys.decision, completed.decision);
      const correct = decisionButton.dataset.answer === item.answer;
      const card = decisionButton.closest(".interactive-card");
      const feedback = card.querySelector(`[data-decision-feedback="${index}"]`);
      feedback.classList.add(correct ? "is-correct" : "is-incorrect");
      feedback.textContent = `${correct ? "Correct." : `Expected ${item.answer}.`} ${item.reason}`;
      card.querySelectorAll("[data-decision]").forEach(button => { button.disabled = true; });
      updateProgress(`${completed.decision.size} of ${decisions.length} design decisions attempted.`);
      return;
    }

    const scenarioButton = target.closest(".scenario-reveal");
    const detectiveButton = target.closest(".detective-reveal");
    const bugButton = target.closest(".bug-reveal");
    const disclosureButton = scenarioButton || detectiveButton || bugButton;
    if (disclosureButton) {
      const panel = document.getElementById(disclosureButton.getAttribute("aria-controls"));
      setDisclosure(
        disclosureButton,
        panel,
        scenarioButton ? "Reveal likely exceptions" : detectiveButton ? "Reveal diagnosis" : "Reveal issue and fix",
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
