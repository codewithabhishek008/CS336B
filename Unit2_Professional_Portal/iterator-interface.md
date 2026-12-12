
# **Iterator Interface in Java**

## **1. Definition**

The **Iterator interface** in Java is used to traverse or access elements of a Collection one by one without knowing its internal implementation.

In simple words, an Iterator helps us move through a collection and access its elements sequentially.

**Real-life example:**

Suppose a teacher has a list of 5 students. The teacher wants to check each student's name one by one. An Iterator works like a pointer that moves from one student to the next.

## **2. Important Methods of Iterator**

Java provides three commonly used methods:

| Method                     | Description                                                         |
| -------------------------- | ------------------------------------------------------------------- |
| `<span>hasNext()</span>` | Checks whether another element is available. Returns true or false. |
| `<span>next()</span>`    | Returns the next element from the collection.                       |
| `<span>remove()</span>`  | Removes the last element returned by the iterator (if supported).   |

## **3. Simple Example**

```
import java.util.*;

public class Main {
    public static void main(String[] args) {

        ArrayList<String> students = new ArrayList<>();

        students.add("Amit");
        students.add("Rahul");
        students.add("Priya");
        students.add("Neha");

        // Creating Iterator
        Iterator<String> itr = students.iterator();

        // Traversing Collection
        while (itr.hasNext()) {
            String name = itr.next();
            System.out.println(name);
        }
    }
}
```

**Output:**

```
Amit
Rahul
Priya
Neha
```

## **4. How Iterator Works Internally**

Consider this collection:

## **Student Collection**

**Amit**

Index 0

**Rahul**

Index 1

**Priya**

Index 2

**Neha**

Index 3

Iterator position

Moves forward →

Initially, the iterator is positioned before the first element.

next() → Amit → Rahul → Priya → Neha

Working:

1. `<span>iterator()</span>` creates an Iterator object.
2. `<span>hasNext()</span>` checks whether an element is available.
3. `<span>next()</span>` retrieves the element and advances the iterator.
4. The loop stops when no more elements are available.

## **5. Removing Elements Using Iterator**

One important advantage of Iterator is that it allows safe removal of elements during iteration.

**Scenario:** Remove all students whose names start with the letter 'A'.

```
import java.util.*;

public class Main {
    public static void main(String[] args) {

        ArrayList<String> students = new ArrayList<>();

        students.add("Amit");
        students.add("Rahul");
        students.add("Ankit");
        students.add("Priya");

        Iterator<String> itr = students.iterator();

        while (itr.hasNext()) {

            String name = itr.next();

            if (name.startsWith("A")) {
                itr.remove();
            }
        }

        System.out.println(students);
    }
}
```

**Output:**

```
[Rahul, Priya]
```

**Important:** Calling `<span>students.remove()</span>` directly while traversing with an Iterator can cause `<span>ConcurrentModificationException</span>`. Use `<span>itr.remove()</span>` for removal through the iterator.

## **6. Iterator vs For-Each Loop**

| Iterator                                                   | For-Each Loop                          |
| ---------------------------------------------------------- | -------------------------------------- |
| Uses `<span>hasNext()</span>`and `<span>next()</span>` | Uses simplified syntax                 |
| Can remove elements using `<span>remove()</span>`        | Cannot directly remove elements safely |
| Explicit traversal control                                 | Simple traversal                       |
| Works with Collections                                     | Works with arrays and Iterables        |

Example of For-Each:

```
for (String name : students) {
    System.out.println(name);
}
```

## **7. Iterator vs ListIterator**

Java also provides `<span>ListIterator</span>`, which is specifically designed for List implementations.

| Iterator               | ListIterator                             |
| ---------------------- | ---------------------------------------- |
| Forward traversal only | Forward and backward traversal           |
| Works with Collection  | Works with List                          |
| Supports remove()      | Supports add(), remove(), set()          |
| No index methods       | Provides nextIndex() and previousIndex() |

Example:

```
List<String> names = new ArrayList<>();

names.add("Amit");
names.add("Rahul");
names.add("Priya");

ListIterator<String> itr = names.listIterator();

while (itr.hasNext()) {
    System.out.println(itr.next());
}

while (itr.hasPrevious()) {
    System.out.println(itr.previous());
}
```

## **8. Practice Questions**

1. Create an ArrayList of 5 employee names and display them using Iterator.
2. Create a list of 10 integers and remove all even numbers using Iterator.
3. Create a list of student names and search for a particular name using Iterator.
4. Use ListIterator to traverse a list in both forward and backward directions.

**Key takeaway for students:** Iterator provides a standard way to traverse a Collection, one element at a time, without depending on how that collection stores its data.
