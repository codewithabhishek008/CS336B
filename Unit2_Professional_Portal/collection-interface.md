
# **Collection Interface in Java**

## **1. Definition**

The **Collection Interface** is the root interface of the Java Collection Framework. It provides a common set of methods to store, add, remove, search, and manipulate groups of objects.

In simple words, the Collection interface provides common operations that can be performed on different types of collections, such as List, Set, and Queue.

**Hierarchy:**

```
             Iterable (Interface)
                    |
                    |
             Collection (Interface)
                    |
          __________|__________
         |          |          |
        List       Set       Queue
         |          |          |
     ArrayList   HashSet   PriorityQueue
     LinkedList  TreeSet   LinkedList
     Vector
```

**Note:** Map is also part of the Java Collection Framework, but it does not extend the Collection interface.

## **2. Important Methods of Collection Interface**

The Collection interface provides several commonly used methods.

| Method               | Description                                                   |
| -------------------- | ------------------------------------------------------------- |
| `add(E e)`         | Adds an element to the collection.                            |
| `addAll()`         | Adds all elements from another collection.                    |
| `remove(Object o)` | Removes a specified element.                                  |
| `removeAll()`      | Removes elements that are also present in another collection. |
| `retainAll()`      | Retains only the elements present in another collection.      |
| `contains()`       | Checks whether an element exists.                             |
| `containsAll()`    | Checks whether all specified elements exist.                  |
| `size()`           | Returns the number of elements.                               |
| `isEmpty()`        | Checks whether the collection is empty.                       |
| `clear()`          | Removes all elements.                                         |
| `iterator()`       | Returns an Iterator for traversing elements.                  |
| `toArray()`        | Converts the collection into an array.                        |
| `forEach()`        | Performs an operation on each element.                        |

## **3. Simple Example of Collection Interface**

We can create a reference of the Collection interface and assign an object of its implementation class.

```
import java.util.*;

public class Main {
    public static void main(String[] args) {

        Collection<String> students = new ArrayList<>();

        // Adding elements
        students.add("Amit");
        students.add("Rahul");
        students.add("Priya");
        students.add("Neha");

        // Display collection
        System.out.println(students);

        // Check element
        System.out.println(students.contains("Rahul"));

        // Collection size
        System.out.println(students.size());

        // Remove element
        students.remove("Amit");

        // Display updated collection
        System.out.println(students);
    }
}
```

**Output:**

```
[Amit, Rahul, Priya, Neha]
true
4
[Rahul, Priya, Neha]
```

### **Understanding the Statement**

```
Collection<String> students = new ArrayList<>();
```

* `Collection` → Interface.
* `String` → Generic type, indicating that the collection stores String objects.
* `students` → Reference variable.
* `ArrayList` → Implementation class.

**Important:** We can replace `ArrayList` with `HashSet` or another compatible implementation, depending on our requirements.

## **4. Demonstrating Collection Methods**

Let's understand some important methods through a practical example.

**Scenario:** A college maintains two lists of students. We want to perform different operations on them.

```
import java.util.*;

public class Main {
    public static void main(String[] args) {

        Collection<String> group1 = new ArrayList<>();

        group1.add("Amit");
        group1.add("Rahul");
        group1.add("Priya");

        Collection<String> group2 = new ArrayList<>();

        group2.add("Priya");
        group2.add("Neha");

        // addAll()
        group1.addAll(group2);

        System.out.println("After addAll: " + group1);

        // contains()
        System.out.println("Contains Rahul: "
                           + group1.contains("Rahul"));

        // remove()
        group1.remove("Amit");

        System.out.println("After remove: " + group1);

        // size()
        System.out.println("Size: " + group1.size());

        // retainAll()
        group1.retainAll(group2);

        System.out.println("After retainAll: " + group1);

        // clear()
        group1.clear();

        System.out.println("After clear: " + group1);

        // isEmpty()
        System.out.println("Is Empty: " + group1.isEmpty());
    }
}
```

**Output:**

```
After addAll: [Amit, Rahul, Priya, Priya, Neha]
Contains Rahul: true
After remove: [Rahul, Priya, Priya, Neha]
Size: 4
After retainAll: [Priya, Priya, Neha]
After clear: []
Is Empty: true
```

## **5. Collection Interface vs Collections Class**

This is a frequently asked interview question.

| Collection                                       | Collections                                            |
| ------------------------------------------------ | ------------------------------------------------------ |
| It is an interface.                              | It is a utility class.                                 |
| Part of `java.util`package.                    | Part of `java.util`package.                          |
| Provides methods for managing groups of objects. | Provides utility methods for manipulating collections. |
| Implemented by ArrayList, HashSet, etc.          | Provides static methods.                               |

Example of Collections class:

```
import java.util.*;

public class Main {
    public static void main(String[] args) {

        List<Integer> numbers = new ArrayList<>();

        numbers.add(40);
        numbers.add(10);
        numbers.add(30);
        numbers.add(20);

        // Sorting
        Collections.sort(numbers);

        System.out.println(numbers);

        // Finding maximum
        System.out.println(Collections.max(numbers));

        // Finding minimum
        System.out.println(Collections.min(numbers));

        // Reversing
        Collections.reverse(numbers);

        System.out.println(numbers);
    }
}
```

**Output:**

```
[10, 20, 30, 40]
40
10
[40, 30, 20, 10]
```

## **6. Important Points for Exams**

1. Collection is an interface available in the `java.util` package.
2. Collection extends the Iterable interface.
3. List, Set, and Queue extend the Collection interface.
4. Collection supports generic programming.
5. Collection allows us to perform common operations on groups of objects.
6. Map does not extend Collection.
7. Collections is a separate utility class, not an interface.

## **7. Practice Questions**

1. Create a Collection of 10 integer values and display all elements.
2. Write a program to check whether a particular student name exists in a Collection.
3. Create two collections and merge them using `addAll()`.
4. Write a program to find common elements between two collections using `retainAll()`.
5. Write a program to remove all elements from a Collection using `clear()`.

**Key takeaway:** The Collection interface provides a common programming structure for working with groups of objects. Instead of writing separate logic for every data structure, we can use common methods such as `add()`, `remove()`, `contains()`, and `size()`.
