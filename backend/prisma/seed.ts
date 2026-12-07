import bcrypt from 'bcryptjs';
import { Difficulty, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface SeedProblemSpec {
  title: string;
  slug: string;
  difficulty: Difficulty;
  topics: string[];
  descriptionMd: string;
  starterCodeJson: Record<string, string>;
  sqlSeedScript?: string;
  testCases: Array<{
    input: string;
    expectedOutput: string;
    isHidden: boolean;
    marksWeight: number;
  }>;
}

const STARTER_PROBLEMS: SeedProblemSpec[] = [
  {
    title: 'Two Sum (Standard I/O)',
    slug: 'two-sum-stdin',
    difficulty: 'EASY',
    topics: ['Arrays', 'Hashing'],
    descriptionMd:
      'Given `n`, `target`, and `n` integers on the next line, print the **0-based indices** `i j` of two numbers adding up to `target`.\n\n### Input Format\n- Line 1: `n target`\n- Line 2: `a0 a1 ... a(n-1)`\n\n### Constraints\n- `2 <= n <= 10^4`\n- Exactly one valid pair exists.',
    starterCodeJson: {
      PYTHON:
        'n, target = map(int, input().split())\narr = list(map(int, input().split()))\nseen = {}\nfor i, x in enumerate(arr):\n    if target - x in seen:\n        print(seen[target - x], i)\n        break\n    seen[x] = i\n',
      CPP:
        '#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    int n, target;\n    cin >> n >> target;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    unordered_map<int, int> seen;\n    for (int i = 0; i < n; i++) {\n        if (seen.count(target - a[i])) {\n            cout << seen[target - a[i]] << " " << i << "\\n";\n            return 0;\n        }\n        seen[a[i]] = i;\n    }\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), target = sc.nextInt();\n        Map<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt();\n            if (seen.containsKey(target - x)) {\n                System.out.println(seen.get(target - x) + " " + i);\n                return;\n            }\n            seen.put(x, i);\n        }\n    }\n}\n',
      C: '#include <stdio.h>\n\nint main() {\n    int n, target;\n    scanf("%d %d", &n, &target);\n    int a[1000];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    for (int i = 0; i < n; i++) {\n        for (int j = i + 1; j < n; j++) {\n            if (a[i] + a[j] == target) {\n                printf("%d %d\\n", i, j);\n                return 0;\n            }\n        }\n    }\n    return 0;\n}\n',
    },
    testCases: [
      { input: '4 9\n2 7 11 15\n', expectedOutput: '0 1', isHidden: false, marksWeight: 15 },
      { input: '3 6\n3 2 4\n', expectedOutput: '1 2', isHidden: false, marksWeight: 15 },
      { input: '2 6\n3 3\n', expectedOutput: '0 1', isHidden: true, marksWeight: 20 },
      { input: '5 -8\n-1 -2 -3 -4 -5\n', expectedOutput: '2 4', isHidden: true, marksWeight: 25 },
      { input: '4 0\n-3 4 3 90\n', expectedOutput: '0 2', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Valid Palindrome String',
    slug: 'valid-palindrome-check',
    difficulty: 'EASY',
    topics: ['Strings', 'Two Pointers'],
    descriptionMd:
      'Given a single line string `s`, print `YES` if it is a palindrome after converting all uppercase letters to lowercase and removing all non-alphanumeric characters; otherwise print `NO`.',
    starterCodeJson: {
      PYTHON:
        's = input().strip()\ncleaned = [ch.lower() for ch in s if ch.isalnum()]\nprint("YES" if cleaned == cleaned[::-1] else "NO")\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine();\n        StringBuilder sb = new StringBuilder();\n        for (char c : s.toCharArray()) {\n            if (Character.isLetterOrDigit(c)) sb.append(Character.toLowerCase(c));\n        }\n        String clean = sb.toString();\n        String rev = sb.reverse().toString();\n        System.out.println(clean.equals(rev) ? "YES" : "NO");\n    }\n}\n',
      CPP:
        '#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\n\nint main() {\n    string s, clean;\n    getline(cin, s);\n    for (char c : s) if (isalnum((unsigned char)c)) clean += tolower((unsigned char)c);\n    int l = 0, r = (int)clean.size() - 1;\n    while (l < r) {\n        if (clean[l++] != clean[r--]) { cout << "NO\\n"; return 0; }\n    }\n    cout << "YES\\n";\n    return 0;\n}\n',
    },
    testCases: [
      { input: 'A man, a plan, a canal: Panama\n', expectedOutput: 'YES', isHidden: false, marksWeight: 15 },
      { input: 'race a car\n', expectedOutput: 'NO', isHidden: false, marksWeight: 15 },
      { input: '0P\n', expectedOutput: 'NO', isHidden: true, marksWeight: 20 },
      { input: "Madam, in Eden, I'm Adam\n", expectedOutput: 'YES', isHidden: true, marksWeight: 25 },
      { input: 'a\n', expectedOutput: 'YES', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Balanced Parentheses',
    slug: 'balanced-parentheses',
    difficulty: 'EASY',
    topics: ['Strings', 'Stack'],
    descriptionMd:
      'Given a string `s` consisting only of `(`, `)`, `{`, `}`, `[`, `]`, print `VALID` if brackets close in the correct order, otherwise print `INVALID`.',
    starterCodeJson: {
      PYTHON:
        's = input().strip()\n# Use a stack to verify matching brackets\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        // Print VALID or INVALID\n    }\n}\n',
    },
    testCases: [
      { input: '({[]})\n', expectedOutput: 'VALID', isHidden: false, marksWeight: 15 },
      { input: '([)]\n', expectedOutput: 'INVALID', isHidden: false, marksWeight: 15 },
      { input: '(((\n', expectedOutput: 'INVALID', isHidden: true, marksWeight: 20 },
      { input: '{[]}()\n', expectedOutput: 'VALID', isHidden: true, marksWeight: 25 },
      { input: ']\n', expectedOutput: 'INVALID', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Binary Search Target Index',
    slug: 'binary-search-index',
    difficulty: 'EASY',
    topics: ['Searching', 'Binary Search'],
    descriptionMd:
      'Given a sorted array of `n` distinct integers and a `target`, print the **0-based index** of `target`, or `-1` if not found.\n\n### Input Format\n- Line 1: `n target`\n- Line 2: `n` sorted integers',
    starterCodeJson: {
      PYTHON:
        'n, target = map(int, input().split())\narr = list(map(int, input().split()))\n# Implement O(log n) binary search\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n, target;\n    cin >> n >> target;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    return 0;\n}\n',
    },
    testCases: [
      { input: '6 9\n-1 0 3 5 9 12\n', expectedOutput: '4', isHidden: false, marksWeight: 15 },
      { input: '6 2\n-1 0 3 5 9 12\n', expectedOutput: '-1', isHidden: false, marksWeight: 15 },
      { input: '1 5\n5\n', expectedOutput: '0', isHidden: true, marksWeight: 20 },
      { input: '5 10\n1 3 5 7 9\n', expectedOutput: '-1', isHidden: true, marksWeight: 25 },
      { input: '5 1\n1 2 3 4 5\n', expectedOutput: '0', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Climbing Stairs',
    slug: 'climbing-stairs',
    difficulty: 'EASY',
    topics: ['Dynamic Programming', 'Recursion'],
    descriptionMd:
      'You are climbing a staircase with `n` steps. Each time you can climb `1` or `2` steps. Print the total number of distinct ways to reach the top.\n\n### Constraints\n- `1 <= n <= 45`',
    starterCodeJson: {
      PYTHON: 'n = int(input().strip())\n# Print number of distinct ways\n',
    },
    testCases: [
      { input: '3\n', expectedOutput: '3', isHidden: false, marksWeight: 15 },
      { input: '5\n', expectedOutput: '8', isHidden: false, marksWeight: 15 },
      { input: '1\n', expectedOutput: '1', isHidden: true, marksWeight: 20 },
      { input: '10\n', expectedOutput: '89', isHidden: true, marksWeight: 25 },
      { input: '20\n', expectedOutput: '10946', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: "Maximum Subarray Sum (Kadane's)",
    slug: 'max-subarray-kadane',
    difficulty: 'MEDIUM',
    topics: ['Arrays', 'Dynamic Programming'],
    descriptionMd:
      'Given an integer `n` and an array of `n` integers (which may include negative values), find and print the largest sum of any contiguous non-empty subarray.\n\n### Input Format\n- Line 1: `n`\n- Line 2: `n` space-separated integers',
    starterCodeJson: {
      PYTHON:
        'n = int(input().strip())\narr = list(map(int, input().split()))\n# Implement Kadane algorithm\n',
    },
    testCases: [
      { input: '9\n-2 1 -3 4 -1 2 1 -5 4\n', expectedOutput: '6', isHidden: false, marksWeight: 15 },
      { input: '5\n5 4 -1 7 8\n', expectedOutput: '23', isHidden: false, marksWeight: 15 },
      { input: '4\n-5 -2 -9 -1\n', expectedOutput: '-1', isHidden: true, marksWeight: 20 },
      { input: '1\n-7\n', expectedOutput: '-7', isHidden: true, marksWeight: 25 },
      { input: '6\n1 -2 3 4 -1 2\n', expectedOutput: '8', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Minimum Coins Change',
    slug: 'coin-change-min',
    difficulty: 'MEDIUM',
    topics: ['Dynamic Programming'],
    descriptionMd:
      'Given `n` coin denominations and a target `amount`, print the fewest number of coins required to make up that amount. If it is impossible, print `-1`.\n\n### Input Format\n- Line 1: `n amount`\n- Line 2: `n` coin values',
    starterCodeJson: {
      PYTHON:
        'n, amount = map(int, input().split())\ncoins = list(map(int, input().split()))\n# Bottom-up DP\n',
    },
    testCases: [
      { input: '3 11\n1 2 5\n', expectedOutput: '3', isHidden: false, marksWeight: 15 },
      { input: '1 3\n2\n', expectedOutput: '-1', isHidden: false, marksWeight: 15 },
      { input: '1 0\n1\n', expectedOutput: '0', isHidden: true, marksWeight: 20 },
      { input: '4 6\n1 3 4 5\n', expectedOutput: '2', isHidden: true, marksWeight: 25 },
      { input: '2 7\n2 4\n', expectedOutput: '-1', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Connected Components in Graph',
    slug: 'connected-components-graph',
    difficulty: 'MEDIUM',
    topics: ['Graphs', 'DFS', 'BFS'],
    descriptionMd:
      'Given an undirected graph with `n` vertices (`0` to `n - 1`) and `m` edges, print the total number of connected components.\n\n### Input Format\n- Line 1: `n m`\n- Next `m` lines: `u v`',
    starterCodeJson: {
      PYTHON:
        'n, m = map(int, input().split())\nadj = [[] for _ in range(n)]\nfor _ in range(m):\n    u, v = map(int, input().split())\n    adj[u].append(v)\n    adj[v].append(u)\n# Count components via DFS/BFS\n',
    },
    testCases: [
      { input: '5 3\n0 1\n1 2\n3 4\n', expectedOutput: '2', isHidden: false, marksWeight: 15 },
      { input: '4 0\n', expectedOutput: '4', isHidden: false, marksWeight: 15 },
      { input: '5 4\n0 1\n1 2\n2 3\n3 4\n', expectedOutput: '1', isHidden: true, marksWeight: 20 },
      { input: '6 2\n0 5\n2 4\n', expectedOutput: '4', isHidden: true, marksWeight: 25 },
      { input: '1 0\n', expectedOutput: '1', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'High Salary Employees (SQL)',
    slug: 'top-paid-employees',
    difficulty: 'EASY',
    topics: ['SQL', 'Filtering'],
    descriptionMd:
      'Write a SQL query to return `name` and `salary` of employees earning strictly more than `75000`, ordered by `salary` descending.',
    starterCodeJson: {
      SQL: 'SELECT name, salary\nFROM employees\nWHERE salary > 75000\nORDER BY salary DESC;\n',
    },
    sqlSeedScript:
      "CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER);\nINSERT INTO employees VALUES (1, 'Aarav', 92000), (2, 'Meera', 68000), (3, 'Kabir', 85000);",
    testCases: [
      {
        input: '',
        expectedOutput: 'name | salary\nAarav | 92000\nKabir | 85000',
        isHidden: false,
        marksWeight: 40,
      },
      {
        input: "INSERT INTO employees VALUES (4, 'Neha', 99000);",
        expectedOutput: 'name | salary\nNeha | 99000\nAarav | 92000\nKabir | 85000',
        isHidden: true,
        marksWeight: 60,
      },
    ],
  },
  {
    title: 'Department Average Salary (SQL)',
    slug: 'dept-avg-salary',
    difficulty: 'MEDIUM',
    topics: ['SQL', 'Aggregation', 'Joins'],
    descriptionMd:
      'Given tables `departments(id, dept_name)` and `staff(id, name, dept_id, salary)`, return `dept_name` and `ROUND(AVG(salary), 2)` as `avg_salary` for departments with `AVG(salary) >= 80000`, ordered by `avg_salary` descending.',
    starterCodeJson: {
      SQL: 'SELECT d.dept_name, ROUND(AVG(s.salary), 2) AS avg_salary\nFROM departments d\nJOIN staff s ON s.dept_id = d.id\nGROUP BY d.id, d.dept_name\nHAVING AVG(s.salary) >= 80000\nORDER BY avg_salary DESC;\n',
    },
    sqlSeedScript:
      "CREATE TABLE departments (id INTEGER PRIMARY KEY, dept_name TEXT);\nCREATE TABLE staff (id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, salary INTEGER);\nINSERT INTO departments VALUES (1, 'Engineering'), (2, 'Product'), (3, 'Support');\nINSERT INTO staff VALUES (1, 'Aarav', 1, 90000), (2, 'Diya', 1, 110000), (3, 'Rohan', 2, 85000), (4, 'Ira', 2, 75000), (5, 'Karan', 3, 50000), (6, 'Tina', 3, 60000);",
    testCases: [
      {
        input: '',
        expectedOutput: 'dept_name | avg_salary\nEngineering | 100000.0\nProduct | 80000.0',
        isHidden: false,
        marksWeight: 40,
      },
      {
        input: "INSERT INTO staff VALUES (7, 'Vikram', 3, 160000);",
        expectedOutput:
          'dept_name | avg_salary\nEngineering | 100000.0\nSupport | 90000.0\nProduct | 80000.0',
        isHidden: true,
        marksWeight: 60,
      },
    ],
  },
];

async function main() {
  const college = await prisma.organization.upsert({
    where: { id: '11111111-1111-1111-1111-111111111111' },
    update: {},
    create: {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'CodeArena Demo College',
      type: 'COLLEGE',
    },
  });

  const company = await prisma.organization.upsert({
    where: { id: '22222222-2222-2222-2222-222222222222' },
    update: {},
    create: {
      id: '22222222-2222-2222-2222-222222222222',
      name: 'TechHire Corp',
      type: 'COMPANY',
    },
  });

  const passwordHash = await bcrypt.hash('Demo@123', 10);

  await prisma.user.upsert({
    where: { email: 'student@codearena.dev' },
    update: {},
    create: {
      name: 'Aarav Student',
      email: 'student@codearena.dev',
      passwordHash,
      role: 'STUDENT',
      orgId: college.id,
      streakCount: 5,
      rating: 1340,
    },
  });

  const faculty = await prisma.user.upsert({
    where: { email: 'faculty@codearena.dev' },
    update: {},
    create: {
      name: 'Prof. Sharma',
      email: 'faculty@codearena.dev',
      passwordHash,
      role: 'FACULTY',
      orgId: college.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'recruiter@codearena.dev' },
    update: {},
    create: {
      name: 'Riya Recruiter',
      email: 'recruiter@codearena.dev',
      passwordHash,
      role: 'RECRUITER',
      orgId: company.id,
    },
  });

  for (const spec of STARTER_PROBLEMS) {
    const existing = await prisma.problem.findUnique({ where: { slug: spec.slug } });
    if (!existing) {
      await prisma.problem.create({
        data: {
          title: spec.title,
          slug: spec.slug,
          difficulty: spec.difficulty,
          topics: spec.topics,
          descriptionMd: spec.descriptionMd,
          starterCodeJson: spec.starterCodeJson,
          sqlSeedScript: spec.sqlSeedScript ?? null,
          orgId: college.id,
          createdBy: faculty.id,
          testCases: { create: spec.testCases },
        },
      });
    }
  }

  const twoSumProblem = await prisma.problem.findUnique({ where: { slug: 'two-sum-stdin' } });
  const existingExam = await prisma.assessment.findFirst({
    where: { title: 'Sample DSA Lab Assessment' },
  });
  if (twoSumProblem && !existingExam) {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    await prisma.assessment.create({
      data: {
        title: 'Sample DSA Lab Assessment',
        type: 'EXAM',
        startTime: now,
        endTime: nextWeek,
        durationMins: 45,
        randomizeOrder: true,
        tabSwitchPolicy: 'WARN_AND_LOG',
        maxStrikes: 3,
        blockExternalPaste: true,
        orgId: college.id,
        createdBy: faculty.id,
        problems: {
          create: [{ problemId: twoSumProblem.id, maxMarks: 100, orderIndex: 0 }],
        },
      },
    });
  }

  const existingContest = await prisma.assessment.findFirst({
    where: { title: 'CodeArena Intercollege Spring Contest' },
  });
  if (twoSumProblem && !existingContest) {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    await prisma.assessment.create({
      data: {
        title: 'CodeArena Intercollege Spring Contest',
        type: 'CONTEST',
        startTime: now,
        endTime: nextWeek,
        durationMins: 90,
        randomizeOrder: false,
        tabSwitchPolicy: 'WARN_AND_LOG',
        maxStrikes: 5,
        blockExternalPaste: false,
        isIntercollege: true,
        teamMode: true,
        maxTeamSize: 3,
        orgId: college.id,
        createdBy: faculty.id,
        problems: {
          create: [{ problemId: twoSumProblem.id, maxMarks: 100, orderIndex: 0 }],
        },
      },
    });
  }

  console.log('Seed completed: users + 10 DSA/SQL problems + sample exam + contest ready.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
