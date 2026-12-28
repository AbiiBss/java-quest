export const LESSONS = [
  {
    id: 'hello-world',
    title: 'Hello, World & main()',
    shortTitle: 'Hello, World',
    summary:
      'Every standalone Java program starts inside a class and runs the main method first. Think of main as the front door of your app.',
    keyPoints: [
      'A Java file name must match its public class name (Main.java -> public class Main).',
      'public static void main(String[] args) is the entry point the JVM calls.',
      'System.out.println(...) prints text and moves to a new line.',
    ],
    example: {
      caption: 'Your very first runnable Java program',
      code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
        System.out.print("Day ");
        System.out.println(1);
    }
}`,
    },
    exercises: [
      {
        id: 'hello-1',
        type: 'output',
        xp: 20,
        prompt: 'What does this code print?',
        code: `System.out.print("Java ");
System.out.println("Rocks");
System.out.print("!");`,
        options: ['Java\nRocks\n!', 'Java Rocks\n!', 'Java Rocks!', 'Java\nRocks!'],
        answerIndex: 1,
        explanation:
          'print() stays on the same line, while println() adds a newline after printing "Rocks".',
      },
      {
        id: 'hello-2',
        type: 'bug',
        xp: 20,
        prompt: 'Why will this program fail to run?',
        code: `public class Main {
    public static void start(String[] args) {
        System.out.println("Go!");
    }
}`,
        options: [
          'System.out.println needs single quotes',
          'The entry method must be named main, not start',
          'String[] args cannot be used inside a class',
          'Classes cannot be declared public',
        ],
        answerIndex: 1,
        explanation:
          'The JVM specifically looks for public static void main(String[] args) to start execution.',
      },
      {
        id: 'hello-3',
        type: 'fill',
        xp: 20,
        prompt: 'Fill in the missing keyword to declare the class.',
        code: `public ___ Main {
    public static void main(String[] args) {
        System.out.println("Hi");
    }
}`,
        options: ['def', 'function', 'class', 'struct'],
        answerIndex: 2,
        explanation: 'Java uses the class keyword to define a class.',
      },
    ],
  },
  {
    id: 'variables-types',
    title: 'Variables & Primitive Types',
    shortTitle: 'Variables & Types',
    summary:
      'Java is statically typed: every variable must declare what kind of value it holds before you use it.',
    keyPoints: [
      'Use int for whole numbers, double for decimals, boolean for true/false, and char for a single character.',
      'String is a reference type (notice the capital S) and uses double quotes.',
      'Use final to create a constant whose value cannot be reassigned.',
    ],
    example: {
      caption: 'Common Java variables and a constant',
      code: `int age = 21;
double score = 9.5;
char grade = 'A';
boolean passed = true;
String name = "Alex";
final int MAX_LEVEL = 10;`,
    },
    exercises: [
      {
        id: 'var-1',
        type: 'bug',
        xp: 20,
        prompt: 'Which line causes a compile error?',
        code: `int count = 5;
double price = 12.99;
boolean ready = "true";
char initial = 'J';`,
        options: [
          'int count = 5;',
          'double price = 12.99;',
          'boolean ready = "true";',
          "char initial = 'J';",
        ],
        answerIndex: 2,
        explanation:
          'A boolean must be assigned true or false without quotes. "true" is a String.',
      },
      {
        id: 'var-2',
        type: 'fill',
        xp: 20,
        prompt: 'Choose the keyword that prevents a variable from being changed.',
        code: `___ double PI = 3.14159;`,
        options: ['const', 'final', 'static', 'fixed'],
        answerIndex: 1,
        explanation: 'In Java, final makes a variable constant after its first assignment.',
      },
      {
        id: 'var-3',
        type: 'output',
        xp: 20,
        prompt: 'What gets printed?',
        code: `int a = 3;
int b = 4;
a = b + 2;
System.out.println(a);`,
        options: ['3', '4', '6', '9'],
        answerIndex: 2,
        explanation: 'b is 4, so b + 2 evaluates to 6, which replaces the old value of a.',
      },
    ],
  },
  {
    id: 'operators',
    title: 'Operators & Expressions',
    shortTitle: 'Operators',
    summary:
      'Operators let you calculate numbers, compare values, and combine boolean conditions.',
    keyPoints: [
      'Integer division drops the remainder: 7 / 2 is 3, while 7 % 2 is 1.',
      'Use == to compare primitive values, and .equals() to compare String contents.',
      'Logical operators: && (AND), || (OR), ! (NOT).',
    ],
    example: {
      caption: 'Arithmetic, modulo, and comparisons',
      code: `int total = 7;
int half = total / 2;      // 3
int remainder = total % 2; // 1
boolean isOdd = remainder != 0;
boolean inRange = total >= 1 && total <= 10;`,
    },
    exercises: [
      {
        id: 'op-1',
        type: 'output',
        xp: 20,
        prompt: 'What does this print?',
        code: `System.out.println(9 / 2);
System.out.println(9 % 2);`,
        options: ['4.5 and 1', '4 and 1', '4 and 0', '5 and 1'],
        answerIndex: 1,
        explanation:
          'Both 9 and 2 are ints, so 9 / 2 performs integer division (4) and 9 % 2 gives the remainder (1).',
      },
      {
        id: 'op-2',
        type: 'fill',
        xp: 20,
        prompt: 'Fill in the operator that means "both conditions must be true".',
        code: `if (age >= 18 ___ hasTicket) {
    System.out.println("Welcome");
}`,
        options: ['||', '&&', '!=', '=='],
        answerIndex: 1,
        explanation: '&& is logical AND: it evaluates to true only when both sides are true.',
      },
      {
        id: 'op-3',
        type: 'bug',
        xp: 20,
        prompt: 'What is the subtle bug in comparing these Strings?',
        code: `String word = new String("java");
if (word == "java") {
    System.out.println("Match");
}`,
        options: [
          'Strings must use single quotes',
          '== checks object reference, not text content; use .equals()',
          'if statements cannot compare Strings',
          'new String() is invalid syntax',
        ],
        answerIndex: 1,
        explanation:
          'In Java, == compares references for objects. Always use word.equals("java") to compare text.',
      },
    ],
  },
  {
    id: 'conditionals',
    title: 'Conditionals (if / else / switch)',
    shortTitle: 'Conditionals',
    summary:
      'Branching statements let your program choose different paths based on conditions.',
    keyPoints: [
      'Always wrap the condition of an if statement in parentheses: if (x > 0).',
      'Use else if to test multiple mutually exclusive cases in order.',
      'Modern switch expressions with -> do not fall through between cases.',
    ],
    example: {
      caption: 'Choosing a label with if / else if / else',
      code: `int score = 82;
if (score >= 90) {
    System.out.println("Excellent");
} else if (score >= 70) {
    System.out.println("Good");
} else {
    System.out.println("Keep practicing");
}`,
    },
    exercises: [
      {
        id: 'cond-1',
        type: 'output',
        xp: 20,
        prompt: 'What gets printed?',
        code: `int temp = 15;
if (temp > 25) {
    System.out.println("Hot");
} else if (temp > 10) {
    System.out.println("Mild");
} else {
    System.out.println("Cold");
}`,
        options: ['Hot', 'Mild', 'Cold', 'MildCold'],
        answerIndex: 1,
        explanation: '15 > 25 is false, so Java checks 15 > 10 which is true and prints "Mild".',
      },
      {
        id: 'cond-2',
        type: 'bug',
        xp: 20,
        prompt: 'Why does this code fail to compile?',
        code: `int x = 5;
if (x = 5) {
    System.out.println("Five");
}`,
        options: [
          'x must be a double',
          '= is assignment; use == for comparison',
          'Missing else block',
          'System.out.println must return a boolean',
        ],
        answerIndex: 1,
        explanation: 'An if condition requires a boolean. x = 5 assigns 5 (an int) instead of comparing.',
      },
      {
        id: 'cond-3',
        type: 'fill',
        xp: 20,
        prompt: 'Complete the fallback branch of a switch statement.',
        code: `switch (day) {
    case 1 -> System.out.println("Mon");
    ___ -> System.out.println("Other");
}`,
        options: ['else', 'otherwise', 'default', 'catch'],
        answerIndex: 2,
        explanation: 'switch uses default to handle any value that did not match a case.',
      },
    ],
  },
  {
    id: 'loops',
    title: 'Loops (for & while)',
    shortTitle: 'Loops',
    summary:
      'Loops repeat a block of code while a condition stays true, saving you from copy-pasting lines.',
    keyPoints: [
      'Use a for loop when you know how many times to repeat.',
      'Use a while loop when you repeat until a condition changes.',
      'break exits a loop immediately; continue skips to the next iteration.',
    ],
    example: {
      caption: 'Counting from 1 to 5 with a for loop',
      code: `for (int i = 1; i <= 5; i++) {
    System.out.println("Step " + i);
}`,
    },
    exercises: [
      {
        id: 'loop-1',
        type: 'output',
        xp: 20,
        prompt: 'How many times does "Hi" get printed?',
        code: `for (int i = 0; i < 4; i++) {
    System.out.println("Hi");
}`,
        options: ['3', '4', '5', 'Infinite'],
        answerIndex: 1,
        explanation: 'i takes the values 0, 1, 2, and 3 — four iterations in total.',
      },
      {
        id: 'loop-2',
        type: 'bug',
        xp: 20,
        prompt: 'What happens when this loop runs?',
        code: `int n = 3;
while (n > 0) {
    System.out.println(n);
}`,
        options: [
          'Prints 3, 2, 1',
          'Prints nothing',
          'Runs forever because n never changes',
          'Fails to compile',
        ],
        answerIndex: 2,
        explanation: 'n stays 3 on every iteration, so n > 0 is always true. You need n--; inside the loop.',
      },
      {
        id: 'loop-3',
        type: 'fill',
        xp: 20,
        prompt: 'Choose the keyword that skips the rest of the current iteration.',
        code: `for (int i = 0; i < 5; i++) {
    if (i == 2) ___;
    System.out.println(i);
}`,
        options: ['skip', 'next', 'continue', 'pass'],
        answerIndex: 2,
        explanation: 'continue jumps straight to the next iteration of the loop without printing 2.',
      },
    ],
  },
  {
    id: 'arrays',
    title: 'Arrays',
    shortTitle: 'Arrays',
    summary:
      'An array stores multiple values of the same type in a fixed-size, zero-indexed row.',
    keyPoints: [
      'Indexes start at 0, so the last element is at nums[nums.length - 1].',
      'Use .length (no parentheses!) to get an array’s size.',
      'Enhanced for-each loops (for (int n : nums)) are great for reading every element.',
    ],
    example: {
      caption: 'Creating and iterating over an array',
      code: `int[] scores = {10, 20, 30};
System.out.println(scores[0]); // 10
for (int score : scores) {
    System.out.println(score);
}`,
    },
    exercises: [
      {
        id: 'arr-1',
        type: 'output',
        xp: 20,
        prompt: 'What does this print?',
        code: `String[] pets = {"cat", "dog", "fox"};
System.out.println(pets[1] + " " + pets.length);`,
        options: ['cat 3', 'dog 3', 'dog 2', 'cat 2'],
        answerIndex: 1,
        explanation: 'Index 1 is the second item ("dog"), and the array contains 3 items.',
      },
      {
        id: 'arr-2',
        type: 'bug',
        xp: 20,
        prompt: 'What error occurs when this runs?',
        code: `int[] nums = {5, 10, 15};
System.out.println(nums[3]);`,
        options: [
          'Prints 0',
          'Prints 15',
          'ArrayIndexOutOfBoundsException',
          'NullPointerException',
        ],
        answerIndex: 2,
        explanation: 'Valid indexes for a 3-element array are 0, 1, and 2. Index 3 is out of bounds.',
      },
      {
        id: 'arr-3',
        type: 'fill',
        xp: 20,
        prompt: 'Fill in the property that returns the number of items in an array.',
        code: `int size = items.___;`,
        options: ['size()', 'length()', 'length', 'count'],
        answerIndex: 2,
        explanation: 'Arrays use the .length field (no parentheses). Strings use .length().',
      },
    ],
  },
  {
    id: 'methods',
    title: 'Methods',
    shortTitle: 'Methods',
    summary:
      'Methods group reusable logic under a clear name. They can take parameters and optionally return a value.',
    keyPoints: [
      'A method signature declares its return type, name, and parameter list.',
      'Use void when a method does not return a value.',
      'Calling a method with return sends a value back to the caller.',
    ],
    example: {
      caption: 'Defining and calling a helper method',
      code: `public class Main {
    static int add(int a, int b) {
        return a + b;
    }

    public static void main(String[] args) {
        System.out.println(add(3, 5)); // 8
    }
}`,
    },
    exercises: [
      {
        id: 'meth-1',
        type: 'output',
        xp: 20,
        prompt: 'What does this print?',
        code: `static int doubleIt(int n) {
    return n * 2;
}
// inside main:
System.out.println(doubleIt(6) + 1);`,
        options: ['12', '13', '14', '6'],
        answerIndex: 1,
        explanation: 'doubleIt(6) returns 12, and 12 + 1 prints 13.',
      },
      {
        id: 'meth-2',
        type: 'fill',
        xp: 20,
        prompt: 'Which return type means "this method returns nothing"?',
        code: `static ___ sayHi() {
    System.out.println("Hi!");
}`,
        options: ['null', 'none', 'void', 'empty'],
        answerIndex: 2,
        explanation: 'Java uses void when a method performs an action without returning a value.',
      },
      {
        id: 'meth-3',
        type: 'bug',
        xp: 20,
        prompt: 'Why will this method not compile?',
        code: `static int square(int n) {
    int result = n * n;
}`,
        options: [
          'Parameters cannot be named n',
          'Missing return statement for return type int',
          'int cannot be multiplied by itself',
          'static methods cannot have parameters',
        ],
        answerIndex: 1,
        explanation: 'A method declared to return int must return an int value on every path.',
      },
    ],
  },
  {
    id: 'oop-basics',
    title: 'OOP Basics: Classes & Objects',
    shortTitle: 'OOP Basics',
    summary:
      'A class is a blueprint; an object is a concrete instance built from that blueprint with its own state and behavior.',
    keyPoints: [
      'Fields store an object’s data; methods define what it can do.',
      'A constructor initializes a new object when you call new ClassName(...).',
      'The keyword this refers to the current object instance.',
    ],
    example: {
      caption: 'A simple Dog class and an instance',
      code: `public class Dog {
    String name;

    Dog(String name) {
        this.name = name;
    }

    void bark() {
        System.out.println(name + " says woof!");
    }
}`,
    },
    exercises: [
      {
        id: 'oop-1',
        type: 'fill',
        xp: 25,
        prompt: 'Fill in the keyword used to create a new object from a class.',
        code: `Dog buddy = ___ Dog("Buddy");`,
        options: ['make', 'create', 'new', 'init'],
        answerIndex: 2,
        explanation: 'The new keyword allocates memory and invokes the class constructor.',
      },
      {
        id: 'oop-2',
        type: 'output',
        xp: 25,
        prompt: 'What gets printed?',
        code: `class Counter {
    int value = 0;
    void inc() { value++; }
}
// inside main:
Counter c = new Counter();
c.inc();
c.inc();
System.out.println(c.value);`,
        options: ['0', '1', '2', '3'],
        answerIndex: 2,
        explanation: 'Calling c.inc() twice increments c.value from 0 to 2.',
      },
      {
        id: 'oop-3',
        type: 'bug',
        xp: 25,
        prompt: 'Why does the field stay null after calling this constructor?',
        code: `class User {
    String name;
    User(String name) {
        name = name;
    }
}`,
        options: [
          'Constructors cannot take Strings',
          'Missing this.name = name; so the parameter assigns to itself',
          'Fields cannot be named name',
          'Missing return statement in the constructor',
        ],
        answerIndex: 1,
        explanation:
          'Without this., name refers to the parameter shadowing the field. Use this.name = name;.',
      },
    ],
  },
  {
    id: 'strings',
    title: 'Strings & StringBuilder',
    shortTitle: 'Strings',
    summary:
      'Strings in Java are immutable: every modification returns a new String object. For repeated edits inside loops, StringBuilder is much faster.',
    keyPoints: [
      'Always compare String contents with .equals(), not == (which compares references).',
      'Useful methods: .length(), .toUpperCase(), .substring(start, end), and .trim().',
      'Use StringBuilder and .append() when building strings step by step.',
    ],
    example: {
      caption: 'Common String methods and StringBuilder',
      code: `String word = "  java  ".trim().toUpperCase(); // "JAVA"
boolean same = word.equals("JAVA");          // true

StringBuilder sb = new StringBuilder();
sb.append("Hi").append(", ").append(word);
System.out.println(sb.toString());`,
    },
    exercises: [
      {
        id: 'str-1',
        type: 'output',
        xp: 25,
        prompt: 'What does this code print?',
        code: `String s = "JavaQuest";
System.out.println(s.substring(0, 4));`,
        options: ['Java', 'JavaQ', 'avaQ', 'Quest'],
        answerIndex: 0,
        explanation:
          'substring(start, end) includes the start index (0) and excludes the end index (4), returning "Java".',
      },
      {
        id: 'str-2',
        type: 'bug',
        xp: 25,
        prompt: 'What is the subtle bug in this String comparison?',
        code: `String a = new String("ok");
String b = new String("ok");
if (a == b) {
    System.out.println("Match");
}`,
        options: [
          'String cannot be created with new',
          '== compares object references; use a.equals(b) to compare text',
          'if statements require a semicolon',
          'Both variables must be declared final',
        ],
        answerIndex: 1,
        explanation:
          'a and b are two separate String objects, so a == b is false. Always use .equals() for String content.',
      },
      {
        id: 'str-3',
        type: 'fill',
        xp: 25,
        prompt: 'Fill in the class used for efficient mutable text building.',
        code: `___ sb = new StringBuilder();
sb.append("Hello");
sb.append("!");`,
        options: ['String', 'CharList', 'StringBuilder', 'TextBuffer'],
        answerIndex: 2,
        explanation:
          'StringBuilder lets you append and edit characters without creating a new String every time.',
      },
    ],
  },
  {
    id: 'collections',
    title: 'Collections: ArrayList & HashMap',
    shortTitle: 'Collections',
    summary:
      'Unlike fixed-size arrays, collections grow dynamically. Use ArrayList for ordered lists and HashMap for fast key-value lookups.',
    keyPoints: [
      'ArrayList uses .add(), .get(i), .size(), and .remove(i).',
      'HashMap stores key-value pairs using .put(key, value) and .get(key).',
      'Generics use wrapper types (Integer, Double, Boolean) instead of primitives.',
    ],
    example: {
      caption: 'Dynamic list and key-value map',
      code: `ArrayList<String> langs = new ArrayList<>();
langs.add("Java");
langs.add("Kotlin");
System.out.println(langs.size()); // 2

HashMap<String, Integer> scores = new HashMap<>();
scores.put("Alex", 95);
System.out.println(scores.get("Alex")); // 95`,
    },
    exercises: [
      {
        id: 'col-1',
        type: 'fill',
        xp: 25,
        prompt: 'Fill in the generic type required for an ArrayList of whole numbers.',
        code: `ArrayList<___> nums = new ArrayList<>();
nums.add(10);`,
        options: ['int', 'Integer', 'num', 'number'],
        answerIndex: 1,
        explanation:
          'Java generics only accept reference types, so use the wrapper class Integer instead of primitive int.',
      },
      {
        id: 'col-2',
        type: 'output',
        xp: 25,
        prompt: 'What gets printed?',
        code: `HashMap<String, Integer> map = new HashMap<>();
map.put("xp", 40);
map.put("xp", 90);
System.out.println(map.get("xp"));`,
        options: ['40', '90', '130', 'null'],
        answerIndex: 1,
        explanation:
          'Calling put() with an existing key replaces its previous value, so "xp" becomes 90.',
      },
      {
        id: 'col-3',
        type: 'bug',
        xp: 25,
        prompt: 'Why will this line fail to compile?',
        code: `ArrayList<String> items = new ArrayList<>();
items.add("Book");
System.out.println(items.length);`,
        options: [
          'ArrayList cannot hold Strings',
          'ArrayList uses .size(), not .length',
          'items.add() requires an index',
          'new ArrayList<>() must include a number',
        ],
        answerIndex: 1,
        explanation:
          'Arrays use the .length field, Strings use .length(), and collections like ArrayList use .size().',
      },
    ],
  },
  {
    id: 'exceptions',
    title: 'Exceptions: try, catch & finally',
    shortTitle: 'Exceptions',
    summary:
      'Exceptions signal unexpected runtime problems like dividing by zero or accessing a missing index. Handling them keeps your app from crashing.',
    keyPoints: [
      'Wrap risky code in a try block and handle errors in catch (Exception e).',
      'The finally block runs whether an exception happened or not.',
      'Throw your own errors with throw new IllegalArgumentException("...").',
    ],
    example: {
      caption: 'Catching division by zero safely',
      code: `try {
    int result = 10 / 0;
    System.out.println(result);
} catch (ArithmeticException e) {
    System.out.println("Cannot divide by zero");
} finally {
    System.out.println("Done");
}`,
    },
    exercises: [
      {
        id: 'exc-1',
        type: 'output',
        xp: 25,
        prompt: 'What does this code print?',
        code: `try {
    int x = 5 / 0;
    System.out.println("A");
} catch (ArithmeticException e) {
    System.out.println("B");
} finally {
    System.out.println("C");
}`,
        options: ['A then C', 'B only', 'B then C', 'A, B, C'],
        answerIndex: 2,
        explanation:
          '5 / 0 throws immediately, skipping "A". catch prints "B", and finally always prints "C".',
      },
      {
        id: 'exc-2',
        type: 'fill',
        xp: 25,
        prompt: 'Fill in the block that always runs after try/catch.',
        code: `try {
    riskyTask();
} catch (Exception e) {
    handle(e);
} ___ {
    cleanup();
}`,
        options: ['always', 'after', 'finally', 'ensure'],
        answerIndex: 2,
        explanation:
          'The finally block executes regardless of whether an exception was thrown or caught.',
      },
      {
        id: 'exc-3',
        type: 'bug',
        xp: 25,
        prompt: 'What happens if you dereference a null String?',
        code: `String user = null;
System.out.println(user.length());`,
        options: [
          'It prints 0',
          'It prints null',
          'It throws NullPointerException at runtime',
          'It will not compile',
        ],
        answerIndex: 2,
        explanation:
          'Calling any method on a null reference throws a NullPointerException at runtime.',
      },
    ],
  },
  {
    id: 'oop-part-2',
    title: 'OOP Part 2: Inheritance & Interfaces',
    shortTitle: 'Inheritance',
    summary:
      'Inheritance lets a class reuse and customize behavior from a parent class, while interfaces define contracts that classes promise to implement.',
    keyPoints: [
      'Use extends for class inheritance (a class can extend only one parent).',
      'Use implements for interfaces (a class can implement multiple interfaces).',
      'Add @Override when replacing a parent method so the compiler checks your signature.',
    ],
    example: {
      caption: 'Extending a class and overriding a method',
      code: `class Animal {
    String speak() {
        return "...";
    }
}

class Cat extends Animal {
    @Override
    String speak() {
        return "Meow";
    }
}`,
    },
    exercises: [
      {
        id: 'oop2-1',
        type: 'fill',
        xp: 25,
        prompt: 'Fill in the keyword used to inherit from a parent class.',
        code: `class Dog ___ Animal {
    void bark() {}
}`,
        options: ['inherits', 'implements', 'extends', 'uses'],
        answerIndex: 2,
        explanation:
          'In Java, classes inherit from another class with extends and adopt an interface with implements.',
      },
      {
        id: 'oop2-2',
        type: 'output',
        xp: 25,
        prompt: 'What does this polymorphic call print?',
        code: `Animal pet = new Cat();
System.out.println(pet.speak());`,
        options: ['...', 'Meow', 'Animal', 'Compile error'],
        answerIndex: 1,
        explanation:
          'Java calls the overridden method of the actual object type (Cat) at runtime, printing "Meow".',
      },
      {
        id: 'oop2-3',
        type: 'bug',
        xp: 25,
        prompt: 'Why is this class declaration invalid in Java?',
        code: `class Duck extends Bird, Swimmer {
    // ...
}`,
        options: [
          'Classes cannot have empty bodies',
          'A Java class cannot extend multiple classes; use interfaces instead',
          'Class names must start with a lowercase letter',
          'extends must be replaced with super',
        ],
        answerIndex: 1,
        explanation:
          'Java does not support multiple class inheritance. Instead, extend one class and implement interfaces.',
      },
    ],
  },
];

export function getAllExercises() {
  const all = [];
  for (const lesson of LESSONS) {
    for (const exercise of lesson.exercises) {
      all.push({ lesson, exercise });
    }
  }
  return all;
}

export function getExerciseById(exerciseId) {
  for (const lesson of LESSONS) {
    const exercise = lesson.exercises.find((ex) => ex.id === exerciseId);
    if (exercise) {
      return { lesson, exercise };
    }
  }
  return null;
}
