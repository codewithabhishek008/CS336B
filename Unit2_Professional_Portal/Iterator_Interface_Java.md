# Iterator Interface in Java

## 1. Definition

The **Iterator interface** in Java is used to traverse or access
elements of a Collection one by one without knowing its internal
implementation.

In simple words, an Iterator helps us move through a collection and
access its elements sequentially.

**Real-life example:**

Suppose a teacher has a list of 5 students. The teacher wants to check
each student's name one by one. An Iterator works like a pointer that
moves from one student to the next.

## 2. Important Methods of Iterator

Java provides three commonly used methods:

  -----------------------------------------------------------------------
  Method                              Description
  ----------------------------------- -----------------------------------
  `hasNext()`                         Checks whether another element is
                                      available. Returns true or false.

  `next()`                            Returns the next element from the
                                      collection.

  `remove()`                          Removes the last element returned
                                      by the iterator (if supported).
  -----------------------------------------------------------------------

## 3. Simple Example

``` java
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

``` text
Amit
Rahul
Priya
Neha
```

## 4. How Iterator Works Internally

Consider this collection:

    Index Student
  ------- ---------
        0 Amit
        1 Rahul
        2 Priya
        3 Neha

The iterator is initially positioned before the first element.

-   `next()` returns `Amit` and moves forward.
-   The next call returns `Rahul`.
-   The next call returns `Priya`.
-   The next call returns `Neha`.
-   `hasNext()` returns `false` when no more elements remain.

**Working:**

1.  `iterator()` creates an Iterator object.
2.  `hasNext()` checks whether an element is available.
3.  `next()` retrieves the element and advances the iterator.
4.  The loop stops when no more elements are available.

## 5. Removing Elements Using Iterator

One important advantage of Iterator is that it allows safe removal of
elements during iteration.

**Scenario:** Remove all students whose names start with the letter `A`.

``` java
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

``` text
[Rahul, Priya]
```

**Important:** Calling `students.remove()` directly while traversing
with an Iterator can cause `ConcurrentModificationException`. Use
`itr.remove()` for removal through the iterator.

## 6. Iterator vs For-Each Loop

  -----------------------------------------------------------------------
  Iterator                            For-Each Loop
  ----------------------------------- -----------------------------------
  Uses `hasNext()` and `next()`       Uses simplified syntax

  Can remove elements using           Cannot directly remove elements
  `remove()`                          safely

  Explicit traversal control          Simple traversal

  Works with Collections              Works with arrays and `Iterable`
                                      objects
  -----------------------------------------------------------------------

Example of For-Each:

``` java
for (String name : students) {
    System.out.println(name);
}
```

## 7. Iterator vs ListIterator

Java also provides `ListIterator`, which is specifically designed for
List implementations.

  Iterator                 ListIterator
  ------------------------ ----------------------------------------------
  Forward traversal only   Forward and backward traversal
  Works with Collections   Works with Lists
  Supports `remove()`      Supports `add()`, `remove()`, and `set()`
  No index methods         Provides `nextIndex()` and `previousIndex()`

Example:

``` java
import java.util.*;

public class Main {
    public static void main(String[] args) {

        List<String> names = new ArrayList<>();

        names.add("Amit");
        names.add("Rahul");
        names.add("Priya");

        ListIterator<String> itr = names.listIterator();

        System.out.println("Forward Traversal:");
        while (itr.hasNext()) {
            System.out.println(itr.next());
        }

        System.out.println("Backward Traversal:");
        while (itr.hasPrevious()) {
            System.out.println(itr.previous());
        }
    }
}
```

## 8. Practice Questions

1.  Create an ArrayList of 5 employee names and display them using
    Iterator.
2.  Create a list of 10 integers and remove all even numbers using
    Iterator.
3.  Create a list of student names and search for a particular name
    using Iterator.
4.  Use ListIterator to traverse a list in both forward and backward
    directions.

## Key Takeaway

Iterator provides a standard way to traverse a Collection, one element
at a time, without depending on how that collection stores its data.
