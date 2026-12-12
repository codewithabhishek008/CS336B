
```
# List Interface in Java

## 1. Definition

The **List Interface** in Java is a child interface of the Collection interface. It is used to store and manage a group of objects while maintaining their insertion order.

Unlike Set, List allows duplicate elements and provides index-based access to elements.

**In simple words:** A List is an ordered collection where we can store duplicate values and access elements using their index positions.

### Real-Life Example

Consider a classroom attendance list:

| Index | Student Name |
|---|---|
| 0 | Amit |
| 1 | Rahul |
| 2 | Priya |
| 3 | Amit |
| 4 | Neha |

Notice that:
- Insertion order is maintained.
- Duplicate names are allowed.
- Each element has an index starting from 0.

---

## 2. List Interface Hierarchy

The List interface extends the Collection interface.

```text
              Iterable
                  |
              Collection
                  |
                 List
                  |
       ___________|___________
      |           |           |
  ArrayList   LinkedList    Vector
                              |
                            Stack
```

### **Important Implementation Classes**

| Class      | Description                                     |
| ---------- | ----------------------------------------------- |
| ArrayList  | Uses a dynamic array to store elements.         |
| LinkedList | Uses a doubly linked list.                      |
| Vector     | Synchronized dynamic array.                     |
| Stack      | Follows the LIFO (Last In First Out) principle. |

## **3. Important Features of List Interface**

1. Maintains insertion order.
2. Allows duplicate elements.
3. Allows null elements.
4. Supports index-based access.
5. Provides methods to insert, update, search, and remove elements.
6. Supports dynamic size.

## **4. Important Methods of List Interface**

List provides additional methods apart from the methods inherited from Collection.

| Method                                     | Description                                         |
| ------------------------------------------ | --------------------------------------------------- |
| `<span>add(E e)</span>`                  | Adds an element at the end.                         |
| `<span>add(int index, E e)</span>`       | Adds an element at a specified index.               |
| `<span>get(int index)</span>`            | Returns the element at a specified index.           |
| `<span>set(int index, E e)</span>`       | Updates an element at a specified index.            |
| `<span>remove(int index)</span>`         | Removes an element using its index.                 |
| `<span>remove(Object o)</span>`          | Removes the first occurrence of an element.         |
| `<span>indexOf(Object o)</span>`         | Returns the first occurrence index.                 |
| `<span>lastIndexOf(Object o)</span>`     | Returns the last occurrence index.                  |
| `<span>subList(int from, int to)</span>` | Returns a view of a portion of the list.            |
| `<span>listIterator()</span>`            | Returns a ListIterator for bidirectional traversal. |

## **5. Simple Example of List Interface**

```
import java.util.*;

public class Main {
    public static void main(String[] args) {

        List<String> students = new ArrayList<>();

        // Adding elements
        students.add("Amit");
        students.add("Rahul");
        students.add("Priya");
        students.add("Neha");
        students.add("Amit");

        // Displaying List
        System.out.println("Students: " + students);

        // Accessing element using index
        System.out.println("Element at index 2: "
                           + students.get(2));

        // Finding size
        System.out.println("Size: " + students.size());

        // Checking element
        System.out.println("Contains Rahul: "
                           + students.contains("Rahul"));
    }
}
```

### **Output**

```
Students: [Amit, Rahul, Priya, Neha, Amit]
Element at index 2: Priya
Size: 5
Contains Rahul: true
```

### **Understanding the Statement**

```
List<String> students = new ArrayList<>();
```

* `<span>List</span>` → Interface.
* `<span>String</span>` → Generic type; the List stores String objects.
* `<span>students</span>` → Reference variable.
* `<span>ArrayList</span>` → Implementation class.

**Important:** We can use LinkedList or Vector instead of ArrayList because they also implement the List interface.

## **6. Demonstrating List Methods**

Let's understand the important methods using a practical example.

**Scenario:** A college maintains a list of student names. We want to add, update, search, and remove students.

```
import java.util.*;

public class Main {
    public static void main(String[] args) {

        List<String> students = new ArrayList<>();

        // Adding elements
        students.add("Amit");
        students.add("Rahul");
        students.add("Priya");
        students.add("Neha");

        System.out.println("Original List: " + students);

        // Adding element at a specific index
        students.add(1, "Rohan");

        System.out.println("After Adding: " + students);

        // Accessing element
        System.out.println("Student at index 2: "
                           + students.get(2));

        // Updating element
        students.set(2, "Karan");

        System.out.println("After Updating: " + students);

        // Finding index
        System.out.println("Index of Priya: "
                           + students.indexOf("Priya"));

        // Removing element
        students.remove("Neha");

        System.out.println("After Removing: " + students);

        // Displaying size
        System.out.println("Total Students: " + students.size());
    }
}
```

### **Output**

```
Original List: [Amit, Rahul, Priya, Neha]
After Adding: [Amit, Rohan, Rahul, Priya, Neha]
Student at index 2: Rahul
After Updating: [Amit, Rohan, Karan, Priya, Neha]
Index of Priya: 3
After Removing: [Amit, Rohan, Karan, Priya]
Total Students: 4
```

## **7. Difference Between ArrayList, LinkedList, Vector and Stack**

| Feature            | ArrayList            | LinkedList                    | Vector           | Stack           |
| ------------------ | -------------------- | ----------------------------- | ---------------- | --------------- |
| Internal Structure | Dynamic Array        | Doubly Linked List            | Dynamic Array    | Dynamic Array   |
| Insertion Order    | Maintained           | Maintained                    | Maintained       | Maintained      |
| Duplicates         | Allowed              | Allowed                       | Allowed          | Allowed         |
| Synchronization    | No                   | No                            | Yes              | Yes             |
| Random Access      | Fast                 | Slow                          | Fast             | Fast            |
| Special Purpose    | General-purpose List | Frequent insertions/deletions | Thread-safe List | LIFO operations |

**Note:** Stack extends Vector. For modern stack-based programming, Java generally recommends using `<span>Deque</span>` with `<span>ArrayDeque</span>`.

## **8. ArrayList vs LinkedList**

### **ArrayList**

* Internally uses a dynamic array.
* Fast access using index.
* Insertion or deletion in the middle may require shifting elements.
* Suitable when searching and accessing elements frequently.

### **LinkedList**

* Internally uses a doubly linked list.
* Does not require shifting elements during insertion or deletion.
* Accessing an element by index requires traversal.
* Suitable for frequent insertions and deletions at the ends.

### **Example**

```
import java.util.*;

public class Main {
    public static void main(String[] args) {

        // ArrayList
        List<Integer> list1 = new ArrayList<>();

        list1.add(10);
        list1.add(20);
        list1.add(30);

        // LinkedList
        List<Integer> list2 = new LinkedList<>();

        list2.add(100);
        list2.add(200);
        list2.add(300);

        System.out.println("ArrayList: " + list1);
        System.out.println("LinkedList: " + list2);
    }
}
```

### **Output**

```
ArrayList: [10, 20, 30]
LinkedList: [100, 200, 300]
```

## **9. Traversing a List**

We can traverse a List using different approaches.

### **A. Using For Loop**

```
for (int i = 0; i < students.size(); i++) {
    System.out.println(students.get(i));
}
```

### **B. Using For-Each Loop**

```
for (String name : students) {
    System.out.println(name);
}
```

### **C. Using Iterator**

```
Iterator<String> itr = students.iterator();

while (itr.hasNext()) {
    System.out.println(itr.next());
}
```

### **D. Using forEach() with Lambda Expression**

```
students.forEach(name -> System.out.println(name));
```

## **10. Practical Scenario: Student Marks Management**

**Problem:** A teacher wants to maintain student marks and perform the following operations:

1. Add marks of five students.
2. Display all marks.
3. Update the marks of a student.
4. Remove a student's marks.
5. Find the highest marks.

### **Solution**

```
import java.util.*;

public class StudentMarks {
    public static void main(String[] args) {

        List<Integer> marks = new ArrayList<>();

        // Adding marks
        marks.add(85);
        marks.add(90);
        marks.add(78);
        marks.add(95);
        marks.add(88);

        System.out.println("Original Marks: " + marks);

        // Updating marks at index 2
        marks.set(2, 82);

        System.out.println("Updated Marks: " + marks);

        // Removing marks at index 1
        marks.remove(1);

        System.out.println("After Removal: " + marks);

        // Finding highest marks
        System.out.println("Highest Marks: "
                           + Collections.max(marks));

        // Finding lowest marks
        System.out.println("Lowest Marks: "
                           + Collections.min(marks));
    }
}
```

### **Output**

```
Original Marks: [85, 90, 78, 95, 88]
Updated Marks: [85, 90, 82, 95, 88]
After Removal: [85, 82, 95, 88]
Highest Marks: 95
Lowest Marks: 82
```

## **11. Important Points for Exams and Interviews**

1. List is an interface available in the `<span>java.util</span>` package.
2. List extends the Collection interface.
3. List maintains insertion order.
4. List allows duplicate elements.
5. List supports index-based operations.
6. ArrayList, LinkedList, and Vector implement List.
7. Stack extends Vector.
8. List supports both Iterator and ListIterator.
9. ArrayList is not synchronized by default.
10. LinkedList implements both List and Deque.

## **12. Practice Questions**

1. Create an ArrayList of 10 integer values and display all elements.
2. Create a List of student names and insert a new name at index 2.
3. Write a program to find the first and last occurrence of a duplicate element using `<span>indexOf()</span>` and `<span>lastIndexOf()</span>`.
4. Write a program to update an element at a particular index using `<span>set()</span>`.
5. Write a program to find the maximum and minimum values from an ArrayList.
6. Create two Lists and merge them using `<span>addAll()</span>`.
7. Write a program to remove all even numbers from an ArrayList.
8. Sort a List of student names in alphabetical order.
9. Reverse a List using the Collections utility class.
10. Create a List of integers and display only those values greater than 50.

## **Key Takeaway**

The List interface is used whenever we need an ordered collection that supports duplicate elements and index-based access.

**Remember:**

* List → Ordered elements.
* Duplicates → Allowed.
* Index-based access → Supported.
* Popular implementations → ArrayList, LinkedList, Vector, Stack.

```

```
