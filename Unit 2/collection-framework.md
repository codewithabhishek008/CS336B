# **Java Collection Framework Hierarchy**

The Java Collection Framework hierarchy represents the relationship between different **interfaces, abstract classes, and implementation classes** used to store and manipulate objects.

## **1. Collection Framework Hierarchy Diagram**

![1797072836873](image/collection-framework/1797072836873.png)

**2. Hierarchy Explained**

The Java Collection Framework can be divided into two major branches:

### **A. Collection Interface**

`Collection` is the root interface of the main collection hierarchy. It extends the `Iterable` interface.

It has three major sub-interfaces:

**1. List Interface**

* Maintains insertion order.
* Allows duplicate elements.
* Supports index-based operations.

Implementation classes:

* ArrayList
* LinkedList
* Vector

  * Stack

**2. Set Interface**

* Does not allow duplicate elements.
* Generally used for storing unique values.

Implementation classes:

* HashSet

  * LinkedHashSet
* SortedSet

  * NavigableSet

    * TreeSet

**3. Queue Interface**

* Used for processing elements in a particular order.
* Commonly follows FIFO.

Implementation classes:

* PriorityQueue
* LinkedList
* ArrayDeque

### **B. Map Interface**

Map is a separate branch of the Collection Framework. It does not extend the Collection interface.

It stores elements in key-value pairs.

Important implementations:

* HashMap

  * LinkedHashMap
* SortedMap

  * NavigableMap

    * TreeMap
* Hashtable

## **3. Important Hierarchy in Text Format**

```
Iterable (Interface)
    |
    Collection (Interface)
        |
        |---- List (Interface)
        |       |
        |       |---- ArrayList
        |       |---- LinkedList
        |       |---- Vector
        |               |
        |               |---- Stack
        |
        |---- Set (Interface)
        |       |
        |       |---- HashSet
        |       |       |
        |       |       |---- LinkedHashSet
        |       |
        |       |---- SortedSet
        |               |
        |               |---- NavigableSet
        |                       |
        |                       |---- TreeSet
        |
        |---- Queue (Interface)
                |
                |---- PriorityQueue
                |---- Deque
                        |
                        |---- ArrayDeque
                        |---- LinkedList


Map (Interface)  [Separate hierarchy]
    |
    |---- HashMap
    |       |
    |       |---- LinkedHashMap
    |
    |---- Hashtable
    |
    |---- SortedMap
            |
            |---- NavigableMap
                    |
                    |---- TreeMap
```

## **4. Interface vs Implementation Class**

This is an important distinction students should understand.

| Interface | Implementation Class |
| --------- | -------------------- |
| List      | ArrayList            |
| List      | LinkedList           |
| List      | Vector               |
| Set       | HashSet              |
| Set       | TreeSet              |
| Queue     | PriorityQueue        |
| Deque     | ArrayDeque           |
| Map       | HashMap              |
| Map       | TreeMap              |

For example:

```
List<String> students = new ArrayList<>();

Set<Integer> numbers = new HashSet<>();

Queue<String> waiting = new LinkedList<>();

Map<Integer, String> data = new HashMap<>();
```

Here:

* `List`, `Set`, `Queue`, and `Map` are interfaces.
* `ArrayList`, `HashSet`, `LinkedList`, and `HashMap` are implementation classes.

## **5. Important Points for Exams**

1. `Iterable` is the top-level interface of the main Collection hierarchy.
2. `Collection` extends `Iterable`.
3. List, Set and Queue extend Collection.
4. Map does not extend Collection.
5. ArrayList implements List.
6. HashSet implements Set.
7. PriorityQueue implements Queue.
8. TreeSet implements NavigableSet.
9. LinkedList implements both List and Deque.
10. Stack extends Vector.

**Remember this simple concept:**

* List → Ordered data with duplicates.
* Set → Unique data.
* Queue → Processing data.
* Map → Key-value data.
