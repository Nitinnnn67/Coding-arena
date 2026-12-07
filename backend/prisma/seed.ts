import path from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { Difficulty, PrismaClient } from '@prisma/client';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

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
  // ===================== ARRAYS =====================
  {
    title: 'Two Sum (Standard I/O)',
    slug: 'two-sum-stdin',
    difficulty: 'EASY',
    topics: ['Arrays', 'Hashing'],
    descriptionMd:
      'Given an integer `n`, a `target` sum, and an array of `n` integers, find and print the **0-based indices** `i j` (`i < j`) of the two numbers that add up to `target`.\n\n### Input Format\n- Line 1: Two space-separated integers `n` and `target`\n- Line 2: `n` space-separated integers\n\n### Output Format\n- Print two space-separated integers `i j`.\n\n### Constraints\n- `2 <= n <= 10^4`\n- Exactly one valid solution exists.\n\n### Example\n```text\nInput:\n4 9\n2 7 11 15\n\nOutput:\n0 1\n```\nBecause `2 + 7 = 9`.',
    starterCodeJson: {
      PYTHON:
        'n, target = map(int, input().split())\narr = list(map(int, input().split()))\n# Print i j\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n, target;\n    cin >> n >> target;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), target = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n    }\n}\n',
      C: '#include <stdio.h>\n\nint main() {\n    int n, target;\n    scanf("%d %d", &n, &target);\n    return 0;\n}\n',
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
    title: 'Rotate Array Right by K Steps',
    slug: 'rotate-array-right',
    difficulty: 'EASY',
    topics: ['Arrays', 'Two Pointers'],
    descriptionMd:
      'Given an array of `n` integers and a non-negative integer `k`, rotate the array to the right by `k` steps.\n\n### Input Format\n- Line 1: Two integers `n` and `k`\n- Line 2: `n` space-separated integers\n\n### Output Format\n- Print the rotated array as `n` space-separated integers.\n\n### Constraints\n- `1 <= n <= 10^5`\n- `0 <= k <= 10^9`\n\n### Example\n```text\nInput:\n7 3\n1 2 3 4 5 6 7\n\nOutput:\n5 6 7 1 2 3 4\n```',
    starterCodeJson: {
      PYTHON:
        'n, k = map(int, input().split())\narr = list(map(int, input().split()))\n# Rotate right by k\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n; long long k;\n    cin >> n >> k;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long k = sc.nextLong();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n    }\n}\n',
    },
    testCases: [
      { input: '7 3\n1 2 3 4 5 6 7\n', expectedOutput: '5 6 7 1 2 3 4', isHidden: false, marksWeight: 15 },
      { input: '4 2\n-1 -100 3 99\n', expectedOutput: '3 99 -1 -100', isHidden: false, marksWeight: 15 },
      { input: '5 7\n10 20 30 40 50\n', expectedOutput: '40 50 10 20 30', isHidden: true, marksWeight: 20 },
      { input: '1 5\n42\n', expectedOutput: '42', isHidden: true, marksWeight: 25 },
      { input: '4 0\n1 2 3 4\n', expectedOutput: '1 2 3 4', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Product of Array Except Self',
    slug: 'product-except-self',
    difficulty: 'MEDIUM',
    topics: ['Arrays', 'Prefix Sum'],
    descriptionMd:
      'Given an integer array `nums` of size `n`, print an array `ans` where `ans[i]` equals the product of all elements of `nums` except `nums[i]`. Solve in **O(n)** time without using the division operator.\n\n### Input Format\n- Line 1: Integer `n`\n- Line 2: `n` space-separated integers\n\n### Output Format\n- Print `n` space-separated integers.\n\n### Constraints\n- `2 <= n <= 10^5`\n- Product fits in a 32-bit signed integer.\n\n### Example\n```text\nInput:\n4\n1 2 3 4\n\nOutput:\n24 12 8 6\n```',
    starterCodeJson: {
      PYTHON:
        'n = int(input().strip())\nnums = list(map(int, input().split()))\n# Prefix and suffix products\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    vector<long long> nums(n);\n    for (int i = 0; i < n; i++) cin >> nums[i];\n    return 0;\n}\n',
    },
    testCases: [
      { input: '4\n1 2 3 4\n', expectedOutput: '24 12 8 6', isHidden: false, marksWeight: 15 },
      { input: '5\n-1 1 0 -3 3\n', expectedOutput: '0 0 9 0 0', isHidden: false, marksWeight: 15 },
      { input: '2\n5 10\n', expectedOutput: '10 5', isHidden: true, marksWeight: 20 },
      { input: '4\n0 0 2 3\n', expectedOutput: '0 0 0 0', isHidden: true, marksWeight: 25 },
      { input: '3\n2 3 4\n', expectedOutput: '12 8 6', isHidden: true, marksWeight: 25 },
    ],
  },

  // ===================== STRINGS =====================
  {
    title: 'Valid Palindrome String',
    slug: 'valid-palindrome-check',
    difficulty: 'EASY',
    topics: ['Strings', 'Two Pointers'],
    descriptionMd:
      'Given a string `s`, print `YES` if it is a palindrome after converting all uppercase letters to lowercase and removing all non-alphanumeric characters; otherwise print `NO`.\n\n### Input Format\n- Line 1: A single line string `s`\n\n### Output Format\n- Print `YES` or `NO`.\n\n### Constraints\n- `1 <= |s| <= 10^5`',
    starterCodeJson: {
      PYTHON:
        's = input().strip()\n# Filter alphanumeric characters and check palindrome\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine();\n    }\n}\n',
      CPP:
        '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string s;\n    getline(cin, s);\n    return 0;\n}\n',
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
    title: 'Valid Anagram Check',
    slug: 'valid-anagram-check',
    difficulty: 'EASY',
    topics: ['Strings', 'Hashing'],
    descriptionMd:
      'Given two lowercase strings `s` and `t`, print `YES` if `t` is an anagram of `s`, and `NO` otherwise.\n\n### Input Format\n- Line 1: String `s`\n- Line 2: String `t`\n\n### Output Format\n- Print `YES` or `NO`.\n\n### Constraints\n- `1 <= |s|, |t| <= 10^5`',
    starterCodeJson: {
      PYTHON:
        's = input().strip()\nt = input().strip()\n# Compare character frequencies\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next(), t = sc.next();\n    }\n}\n',
    },
    testCases: [
      { input: 'anagram\nnagaram\n', expectedOutput: 'YES', isHidden: false, marksWeight: 15 },
      { input: 'rat\ncar\n', expectedOutput: 'NO', isHidden: false, marksWeight: 15 },
      { input: 'listen\nsilent\n', expectedOutput: 'YES', isHidden: true, marksWeight: 20 },
      { input: 'aabb\nabab\n', expectedOutput: 'YES', isHidden: true, marksWeight: 25 },
      { input: 'abc\nabcd\n', expectedOutput: 'NO', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    slug: 'longest-unique-substring',
    difficulty: 'MEDIUM',
    topics: ['Strings', 'Sliding Window', 'Hashing'],
    descriptionMd:
      'Given a string `s`, find and print the length of the **longest substring** without repeating characters.\n\n### Input Format\n- Line 1: String `s` (no spaces)\n\n### Output Format\n- Print a single integer representing the maximum length.\n\n### Constraints\n- `1 <= |s| <= 10^5`\n\n### Example\n```text\nInput:\nabcabcbb\n\nOutput:\n3\n```\nThe answer is `"abc"`, with length `3`.',
    starterCodeJson: {
      PYTHON:
        's = input().strip()\n# Sliding window with last-seen index map\n',
      CPP:
        '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string s;\n    cin >> s;\n    return 0;\n}\n',
    },
    testCases: [
      { input: 'abcabcbb\n', expectedOutput: '3', isHidden: false, marksWeight: 15 },
      { input: 'bbbbb\n', expectedOutput: '1', isHidden: false, marksWeight: 15 },
      { input: 'pwwkew\n', expectedOutput: '3', isHidden: true, marksWeight: 20 },
      { input: 'dvdf\n', expectedOutput: '3', isHidden: true, marksWeight: 25 },
      { input: 'abcdef\n', expectedOutput: '6', isHidden: true, marksWeight: 25 },
    ],
  },

  // ===================== LINKED LISTS =====================
  {
    title: 'Reverse a Singly Linked List',
    slug: 'reverse-linked-list-io',
    difficulty: 'EASY',
    topics: ['Linked Lists', 'Recursion'],
    descriptionMd:
      'Given `n` node values of a singly linked list, build the linked list, reverse its pointers in-place, and print the reversed list values.\n\n### Input Format\n- Line 1: Integer `n` (number of nodes)\n- Line 2: `n` space-separated node values from head to tail\n\n### Output Format\n- Print `n` space-separated integers representing the reversed linked list.\n\n### Constraints\n- `1 <= n <= 10^4`',
    starterCodeJson: {
      PYTHON:
        'class ListNode:\n    def __init__(self, val=0, nxt=None):\n        self.val = val\n        self.next = nxt\n\nn = int(input().strip())\nvals = list(map(int, input().split()))\n# Build linked list, reverse pointers, and print\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    static class Node { int val; Node next; Node(int v) { val = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n    }\n}\n',
    },
    testCases: [
      { input: '5\n1 2 3 4 5\n', expectedOutput: '5 4 3 2 1', isHidden: false, marksWeight: 15 },
      { input: '2\n10 20\n', expectedOutput: '20 10', isHidden: false, marksWeight: 15 },
      { input: '1\n99\n', expectedOutput: '99', isHidden: true, marksWeight: 20 },
      { input: '4\n-3 0 7 2\n', expectedOutput: '2 7 0 -3', isHidden: true, marksWeight: 25 },
      { input: '6\n9 8 7 6 5 4\n', expectedOutput: '4 5 6 7 8 9', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Remove Nth Node From End of Linked List',
    slug: 'remove-nth-from-end-ll',
    difficulty: 'MEDIUM',
    topics: ['Linked Lists', 'Two Pointers'],
    descriptionMd:
      'Given a singly linked list of `len` nodes and an integer `k`, remove the `k`-th node from the **end** of the list in one pass (fast & slow pointers) and print the remaining list. If the resulting list is empty, print `EMPTY`.\n\n### Input Format\n- Line 1: Two integers `len` and `k`\n- Line 2: `len` space-separated node values\n\n### Output Format\n- Remaining space-separated node values, or `EMPTY` if no nodes remain.\n\n### Constraints\n- `1 <= k <= len <= 10^4`',
    starterCodeJson: {
      PYTHON:
        'length, k = map(int, input().split())\nvals = list(map(int, input().split()))\n# Use dummy head + fast/slow pointers\n',
    },
    testCases: [
      { input: '5 2\n1 2 3 4 5\n', expectedOutput: '1 2 3 5', isHidden: false, marksWeight: 15 },
      { input: '2 1\n10 20\n', expectedOutput: '10', isHidden: false, marksWeight: 15 },
      { input: '3 3\n7 8 9\n', expectedOutput: '8 9', isHidden: true, marksWeight: 20 },
      { input: '4 1\n5 6 7 8\n', expectedOutput: '5 6 7', isHidden: true, marksWeight: 25 },
      { input: '1 1\n42\n', expectedOutput: 'EMPTY', isHidden: true, marksWeight: 25 },
    ],
  },

  // ===================== TREES =====================
  {
    title: 'BST Construction & Inorder Traversal',
    slug: 'bst-inorder-traversal',
    difficulty: 'EASY',
    topics: ['Trees', 'Recursion'],
    descriptionMd:
      'Insert `n` distinct integers one by one into a **Binary Search Tree (BST)** and print its **inorder traversal**.\n\n### Input Format\n- Line 1: Integer `n`\n- Line 2: `n` space-separated distinct integers\n\n### Output Format\n- Print `n` space-separated integers representing the inorder traversal.\n\n### Constraints\n- `1 <= n <= 5000`',
    starterCodeJson: {
      PYTHON:
        'class TreeNode:\n    def __init__(self, val):\n        self.val = val\n        self.left = None\n        self.right = None\n\nn = int(input().strip())\nvals = list(map(int, input().split()))\n# Insert into BST and print inorder traversal\n',
    },
    testCases: [
      { input: '5\n5 3 7 1 4\n', expectedOutput: '1 3 4 5 7', isHidden: false, marksWeight: 15 },
      { input: '4\n10 5 15 12\n', expectedOutput: '5 10 12 15', isHidden: false, marksWeight: 15 },
      { input: '1\n42\n', expectedOutput: '42', isHidden: true, marksWeight: 20 },
      { input: '6\n8 3 10 1 6 14\n', expectedOutput: '1 3 6 8 10 14', isHidden: true, marksWeight: 25 },
      { input: '5\n-5 -10 0 3 -2\n', expectedOutput: '-10 -5 -2 0 3', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Maximum Depth of Binary Tree',
    slug: 'binary-tree-max-depth',
    difficulty: 'EASY',
    topics: ['Trees', 'BFS', 'DFS'],
    descriptionMd:
      'Given a binary tree encoded in level-order of `n` integers (where `-1` represents a `null` node), find and print its **maximum depth** (number of nodes along the longest path from root to leaf).\n\n### Input Format\n- Line 1: Integer `n`\n- Line 2: `n` space-separated integers (`-1` for null)\n\n### Output Format\n- Print a single integer representing the maximum depth.\n\n### Example\n```text\nInput:\n7\n3 9 20 -1 -1 15 7\n\nOutput:\n3\n```',
    starterCodeJson: {
      PYTHON:
        'from collections import deque\n\nn = int(input().strip())\narr = list(map(int, input().split()))\n# Build tree from level-order and compute max depth\n',
    },
    testCases: [
      { input: '7\n3 9 20 -1 -1 15 7\n', expectedOutput: '3', isHidden: false, marksWeight: 15 },
      { input: '3\n1 -1 2\n', expectedOutput: '2', isHidden: false, marksWeight: 15 },
      { input: '1\n5\n', expectedOutput: '1', isHidden: true, marksWeight: 20 },
      { input: '7\n1 2 3 4 -1 -1 5\n', expectedOutput: '3', isHidden: true, marksWeight: 25 },
      { input: '5\n1 2 -1 3 -1\n', expectedOutput: '3', isHidden: true, marksWeight: 25 },
    ],
  },

  // ===================== GRAPHS =====================
  {
    title: 'Connected Components in Graph',
    slug: 'connected-components-graph',
    difficulty: 'MEDIUM',
    topics: ['Graphs', 'DFS', 'BFS'],
    descriptionMd:
      'Given an undirected graph with `n` vertices (`0` to `n - 1`) and `m` edges, print the total number of **connected components**.\n\n### Input Format\n- Line 1: Two integers `n` and `m`\n- Next `m` lines: Two integers `u v` denoting an undirected edge\n\n### Output Format\n- Print a single integer (number of connected components).\n\n### Constraints\n- `1 <= n <= 10^4`, `0 <= m <= 5 * 10^4`',
    starterCodeJson: {
      PYTHON:
        'n, m = map(int, input().split())\nadj = [[] for _ in range(n)]\nfor _ in range(m):\n    u, v = map(int, input().split())\n    adj[u].append(v)\n    adj[v].append(u)\n# Count components using DFS or BFS\n',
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
    title: 'Shortest Path in Unweighted Graph (BFS)',
    slug: 'shortest-path-unweighted-bfs',
    difficulty: 'MEDIUM',
    topics: ['Graphs', 'BFS'],
    descriptionMd:
      'Given an undirected unweighted graph with `n` vertices (`0` to `n - 1`), `m` edges, a source `src`, and a destination `dst`, print the minimum number of edges needed to reach `dst` from `src`. If `dst` is unreachable, print `-1`.\n\n### Input Format\n- Line 1: Four integers `n m src dst`\n- Next `m` lines: `u v` edges\n\n### Output Format\n- Minimum distance integer or `-1`.',
    starterCodeJson: {
      PYTHON:
        'from collections import deque\n\nn, m, src, dst = map(int, input().split())\nadj = [[] for _ in range(n)]\nfor _ in range(m):\n    u, v = map(int, input().split())\n    adj[u].append(v)\n    adj[v].append(u)\n# Run BFS from src\n',
    },
    testCases: [
      { input: '6 6 0 5\n0 1\n0 2\n1 3\n2 3\n3 4\n4 5\n', expectedOutput: '4', isHidden: false, marksWeight: 15 },
      { input: '4 2 0 3\n0 1\n1 2\n', expectedOutput: '-1', isHidden: false, marksWeight: 15 },
      { input: '4 4 0 2\n0 1\n1 2\n0 3\n3 2\n', expectedOutput: '2', isHidden: true, marksWeight: 20 },
      { input: '3 0 1 1\n', expectedOutput: '0', isHidden: true, marksWeight: 25 },
      { input: '5 4 0 4\n0 1\n0 2\n1 4\n2 3\n', expectedOutput: '2', isHidden: true, marksWeight: 25 },
    ],
  },

  // ===================== SORTING =====================
  {
    title: 'Kth Largest Element in Array',
    slug: 'kth-largest-element',
    difficulty: 'MEDIUM',
    topics: ['Sorting', 'Arrays'],
    descriptionMd:
      'Given an integer array of size `n` and an integer `k`, print the **k-th largest** element in the array (sorted order, not distinct).\n\n### Input Format\n- Line 1: `n k`\n- Line 2: `n` space-separated integers\n\n### Output Format\n- Print the `k`-th largest integer.\n\n### Constraints\n- `1 <= k <= n <= 10^5`',
    starterCodeJson: {
      PYTHON:
        'n, k = map(int, input().split())\narr = list(map(int, input().split()))\n# Sort or use a min-heap\n',
    },
    testCases: [
      { input: '6 2\n3 2 1 5 6 4\n', expectedOutput: '5', isHidden: false, marksWeight: 15 },
      { input: '9 4\n3 2 3 1 2 4 5 5 6\n', expectedOutput: '4', isHidden: false, marksWeight: 15 },
      { input: '1 1\n10\n', expectedOutput: '10', isHidden: true, marksWeight: 20 },
      { input: '5 5\n7 10 4 3 20\n', expectedOutput: '3', isHidden: true, marksWeight: 25 },
      { input: '4 1\n-5 -2 -9 -1\n', expectedOutput: '-1', isHidden: true, marksWeight: 25 },
    ],
  },
  {
    title: 'Sort Colors (Dutch National Flag)',
    slug: 'sort-colors-dutch-flag',
    difficulty: 'MEDIUM',
    topics: ['Sorting', 'Two Pointers', 'Arrays'],
    descriptionMd:
      'Given an array of `n` integers consisting only of `0`, `1`, and `2`, sort them **in-place** in a single pass (`O(n)` time, `O(1)` extra space) and print the sorted array.\n\n### Input Format\n- Line 1: `n`\n- Line 2: `n` integers from `{0, 1, 2}`\n\n### Output Format\n- Print `n` sorted integers separated by spaces.',
    starterCodeJson: {
      PYTHON:
        'n = int(input().strip())\narr = list(map(int, input().split()))\n# Dutch National Flag 3-way partition\n',
    },
    testCases: [
      { input: '6\n2 0 2 1 1 0\n', expectedOutput: '0 0 1 1 2 2', isHidden: false, marksWeight: 15 },
      { input: '3\n2 0 1\n', expectedOutput: '0 1 2', isHidden: false, marksWeight: 15 },
      { input: '1\n1\n', expectedOutput: '1', isHidden: true, marksWeight: 20 },
      { input: '5\n2 2 1 0 0\n', expectedOutput: '0 0 1 2 2', isHidden: true, marksWeight: 25 },
      { input: '4\n1 1 1 1\n', expectedOutput: '1 1 1 1', isHidden: true, marksWeight: 25 },
    ],
  },

  // ===================== SEARCHING =====================
  {
    title: 'Binary Search Target Index',
    slug: 'binary-search-index',
    difficulty: 'EASY',
    topics: ['Searching', 'Binary Search'],
    descriptionMd:
      'Given a sorted array of `n` distinct integers and a `target`, print the **0-based index** of `target`, or `-1` if not found in **O(log n)** time.\n\n### Input Format\n- Line 1: `n target`\n- Line 2: `n` sorted integers\n\n### Output Format\n- Print index or `-1`.',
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
    title: 'Search in Rotated Sorted Array',
    slug: 'search-rotated-sorted-array',
    difficulty: 'MEDIUM',
    topics: ['Searching', 'Binary Search', 'Arrays'],
    descriptionMd:
      'An ascending sorted array of `n` distinct integers was rotated at an unknown pivot. Given `target`, print its **0-based index** in **O(log n)** time, or `-1` if not present.\n\n### Input Format\n- Line 1: `n target`\n- Line 2: `n` space-separated integers\n\n### Output Format\n- Print index or `-1`.',
    starterCodeJson: {
      PYTHON:
        'n, target = map(int, input().split())\narr = list(map(int, input().split()))\n# Modified binary search\n',
    },
    testCases: [
      { input: '7 0\n4 5 6 7 0 1 2\n', expectedOutput: '4', isHidden: false, marksWeight: 15 },
      { input: '7 3\n4 5 6 7 0 1 2\n', expectedOutput: '-1', isHidden: false, marksWeight: 15 },
      { input: '1 0\n1\n', expectedOutput: '-1', isHidden: true, marksWeight: 20 },
      { input: '5 4\n4 5 1 2 3\n', expectedOutput: '0', isHidden: true, marksWeight: 25 },
      { input: '5 2\n3 4 5 1 2\n', expectedOutput: '4', isHidden: true, marksWeight: 25 },
    ],
  },

  // ===================== DYNAMIC PROGRAMMING =====================
  {
    title: 'Climbing Stairs',
    slug: 'climbing-stairs',
    difficulty: 'EASY',
    topics: ['Dynamic Programming', 'Recursion'],
    descriptionMd:
      'You are climbing a staircase with `n` steps. Each time you can climb either `1` or `2` steps. Print the total number of distinct ways to reach the top.\n\n### Input Format\n- Single integer `n`\n\n### Constraints\n- `1 <= n <= 45`',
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
    topics: ['Dynamic Programming', 'Arrays'],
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
      'Given `n` coin denominations and a target `amount`, print the fewest number of coins required to make up that amount. If impossible, print `-1`.\n\n### Input Format\n- Line 1: `n amount`\n- Line 2: `n` coin denominations',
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
    title: '0/1 Knapsack Maximum Value',
    slug: 'knapsack-01-max-value',
    difficulty: 'HARD',
    topics: ['Dynamic Programming'],
    descriptionMd:
      'Given `n` items with weights `wt[i]` and values `val[i]`, and a knapsack of capacity `W`, determine the **maximum total value** that can be carried without exceeding `W`. Each item can be chosen at most once.\n\n### Input Format\n- Line 1: `n W`\n- Line 2: `n` space-separated weights\n- Line 3: `n` space-separated values\n\n### Output Format\n- Print a single integer (maximum achievable value).\n\n### Constraints\n- `1 <= n <= 200`, `1 <= W <= 5000`',
    starterCodeJson: {
      PYTHON:
        'n, W = map(int, input().split())\nwt = list(map(int, input().split()))\nval = list(map(int, input().split()))\n# 1D or 2D DP\n',
    },
    testCases: [
      { input: '3 50\n10 20 30\n60 100 120\n', expectedOutput: '220', isHidden: false, marksWeight: 15 },
      { input: '4 7\n1 3 4 5\n1 4 5 7\n', expectedOutput: '9', isHidden: false, marksWeight: 15 },
      { input: '3 4\n4 5 1\n1 2 3\n', expectedOutput: '3', isHidden: true, marksWeight: 20 },
      { input: '2 3\n4 5\n10 20\n', expectedOutput: '0', isHidden: true, marksWeight: 25 },
      { input: '4 10\n2 3 4 5\n3 4 5 6\n', expectedOutput: '13', isHidden: true, marksWeight: 25 },
    ],
  },

  // ===================== STACK =====================
  {
    title: 'Balanced Parentheses',
    slug: 'balanced-parentheses',
    difficulty: 'EASY',
    topics: ['Stack', 'Strings'],
    descriptionMd:
      'Given a string `s` consisting only of `(`, `)`, `{`, `}`, `[`, `]`, print `VALID` if brackets close in the correct order, otherwise print `INVALID`.\n\n### Input Format\n- Line 1: String `s`\n\n### Output Format\n- Print `VALID` or `INVALID`.',
    starterCodeJson: {
      PYTHON:
        's = input().strip()\n# Use a stack to verify matching brackets\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n    }\n}\n',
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
    title: 'Next Greater Element',
    slug: 'next-greater-element',
    difficulty: 'MEDIUM',
    topics: ['Stack', 'Arrays'],
    descriptionMd:
      'For each element `arr[i]` in an array of size `n`, find the **first greater element to its right**. If no greater element exists, output `-1` for that position.\n\n### Input Format\n- Line 1: Integer `n`\n- Line 2: `n` space-separated integers\n\n### Output Format\n- Print `n` space-separated integers.\n\n### Example\n```text\nInput:\n4\n4 5 2 25\n\nOutput:\n5 25 25 -1\n```',
    starterCodeJson: {
      PYTHON:
        'n = int(input().strip())\narr = list(map(int, input().split()))\n# Monotonic decreasing stack\n',
    },
    testCases: [
      { input: '4\n4 5 2 25\n', expectedOutput: '5 25 25 -1', isHidden: false, marksWeight: 15 },
      { input: '4\n13 7 6 12\n', expectedOutput: '-1 12 12 -1', isHidden: false, marksWeight: 15 },
      { input: '1\n5\n', expectedOutput: '-1', isHidden: true, marksWeight: 20 },
      { input: '5\n5 4 3 2 1\n', expectedOutput: '-1 -1 -1 -1 -1', isHidden: true, marksWeight: 25 },
      { input: '5\n1 2 3 4 5\n', expectedOutput: '2 3 4 5 -1', isHidden: true, marksWeight: 25 },
    ],
  },

  // ===================== SQL =====================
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
  {
    title: 'Merge Two Sorted Arrays',
    slug: 'merge-two-sorted-arrays',
    difficulty: 'EASY',
    topics: ['Arrays', 'Sorting', 'Two Pointers'],
    descriptionMd:
      'Given two non-decreasing sorted integer arrays `A` of size `n` and `B` of size `m`, merge them into a single non-decreasing sorted array and print all elements separated by single spaces.\n\n### Input Format\n- First line: two integers `n` and `m`\n- Second line: `n` space-separated integers for `A`\n- Third line: `m` space-separated integers for `B`\n\n### Output Format\nPrint `n + m` space-separated integers representing the merged sorted array.\n\n### Constraints\n- `1 <= n, m <= 10^5`\n- `-10^9 <= A[i], B[j] <= 10^9`\n\n### Example\n**Input**\n```\n3 3\n1 3 5\n2 4 6\n```\n**Output**\n```\n1 2 3 4 5 6\n```',
    starterCodeJson: {
      PYTHON:
        'import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    n, m = int(data[0]), int(data[1])\n    a = list(map(int, data[2:2+n]))\n    b = list(map(int, data[2+n:2+n+m]))\n    # Write your solution here\n\nsolve()\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, m;\n    cin >> n >> m;\n    vector<int> a(n), b(m);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    for (int i = 0; i < m; i++) cin >> b[i];\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        int[] a = new int[n], b = new int[m];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        for (int i = 0; i < m; i++) b[i] = sc.nextInt();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n#include <stdlib.h>\n\nint main() {\n    int n, m;\n    if (scanf("%d %d", &n, &m) != 2) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: '3 3\n1 3 5\n2 4 6\n', expectedOutput: '1 2 3 4 5 6', isHidden: false, marksWeight: 20 },
      { input: '2 3\n10 20\n1 2 3\n', expectedOutput: '1 2 3 10 20', isHidden: false, marksWeight: 20 },
      { input: '1 1\n5\n5\n', expectedOutput: '5 5', isHidden: true, marksWeight: 20 },
      { input: '3 2\n-5 -1 4\n-3 10\n', expectedOutput: '-5 -3 -1 4 10', isHidden: true, marksWeight: 20 },
      { input: '4 1\n1 2 3 4\n0\n', expectedOutput: '0 1 2 3 4', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'Trapping Rain Water',
    slug: 'trapping-rain-water',
    difficulty: 'HARD',
    topics: ['Arrays', 'Two Pointers', 'Stack'],
    descriptionMd:
      'Given `n` non-negative integers representing an elevation map where the width of each bar is `1`, compute how much water it can trap after raining.\n\n### Input Format\n- First line: integer `n`\n- Second line: `n` space-separated integers `height[0..n-1]`\n\n### Output Format\nPrint a single integer representing total units of trapped water.\n\n### Constraints\n- `1 <= n <= 10^5`\n- `0 <= height[i] <= 10^5`\n\n### Example\n**Input**\n```\n12\n0 1 0 2 1 0 1 3 2 1 2 1\n```\n**Output**\n```\n6\n```',
    starterCodeJson: {
      PYTHON:
        'import sys\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n = data[0]\n    h = data[1:1+n]\n    # Write your solution here\n\nsolve()\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n;\n    cin >> n;\n    vector<int> h(n);\n    for (int i = 0; i < n; i++) cin >> h[i];\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] h = new int[n];\n        for (int i = 0; i < n; i++) h[i] = sc.nextInt();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n\nint main() {\n    int n;\n    if (scanf("%d", &n) != 1) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: '12\n0 1 0 2 1 0 1 3 2 1 2 1\n', expectedOutput: '6', isHidden: false, marksWeight: 20 },
      { input: '6\n4 2 0 3 2 5\n', expectedOutput: '9', isHidden: false, marksWeight: 20 },
      { input: '3\n1 2 3\n', expectedOutput: '0', isHidden: true, marksWeight: 20 },
      { input: '4\n3 0 0 3\n', expectedOutput: '6', isHidden: true, marksWeight: 20 },
      { input: '5\n5 1 2 1 5\n', expectedOutput: '11', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'Longest Palindromic Substring Length',
    slug: 'longest-palindromic-substring-len',
    difficulty: 'MEDIUM',
    topics: ['Strings', 'Dynamic Programming'],
    descriptionMd:
      'Given a string `s` consisting of lowercase English letters, find the length of its longest palindromic contiguous substring.\n\n### Input Format\n- Single line containing string `s`\n\n### Output Format\nPrint a single integer representing the maximum palindrome substring length.\n\n### Constraints\n- `1 <= |s| <= 2000`\n\n### Example\n**Input**\n```\nbabad\n```\n**Output**\n```\n3\n```\n(`"bab"` or `"aba"` has length `3`.)',
    starterCodeJson: {
      PYTHON:
        'import sys\n\ndef solve():\n    s = sys.stdin.read().strip()\n    # Write your solution here\n\nsolve()\n',
      CPP:
        '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string s;\n    cin >> s;\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n#include <string.h>\n\nint main() {\n    char s[2005];\n    if (scanf("%2004s", s) != 1) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: 'babad\n', expectedOutput: '3', isHidden: false, marksWeight: 20 },
      { input: 'cbbd\n', expectedOutput: '2', isHidden: false, marksWeight: 20 },
      { input: 'a\n', expectedOutput: '1', isHidden: true, marksWeight: 20 },
      { input: 'racecar\n', expectedOutput: '7', isHidden: true, marksWeight: 20 },
      { input: 'abacdfgdcaba\n', expectedOutput: '3', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'Edit Distance (Levenshtein)',
    slug: 'edit-distance-strings',
    difficulty: 'HARD',
    topics: ['Strings', 'Dynamic Programming'],
    descriptionMd:
      'Given two strings `word1` and `word2`, return the minimum number of operations required to convert `word1` into `word2`.\n\nAllowed operations on a character:\n1. Insert a character\n2. Delete a character\n3. Replace a character\n\n### Input Format\n- First line: `word1`\n- Second line: `word2`\n\n### Output Format\nPrint a single integer representing the minimum edit distance.\n\n### Constraints\n- `1 <= |word1|, |word2| <= 500`\n\n### Example\n**Input**\n```\nhorse\nros\n```\n**Output**\n```\n3\n```',
    starterCodeJson: {
      PYTHON:
        'import sys\n\ndef solve():\n    lines = sys.stdin.read().splitlines()\n    w1, w2 = lines[0].strip(), lines[1].strip()\n    # Write your solution here\n\nsolve()\n',
      CPP:
        '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string w1, w2;\n    cin >> w1 >> w2;\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w1 = sc.next();\n        String w2 = sc.next();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n#include <string.h>\n\nint main() {\n    char w1[505], w2[505];\n    if (scanf("%504s %504s", w1, w2) != 2) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: 'horse\nros\n', expectedOutput: '3', isHidden: false, marksWeight: 20 },
      { input: 'intention\nexecution\n', expectedOutput: '5', isHidden: false, marksWeight: 20 },
      { input: 'abc\nabc\n', expectedOutput: '0', isHidden: true, marksWeight: 20 },
      { input: 'a\nb\n', expectedOutput: '1', isHidden: true, marksWeight: 20 },
      { input: 'kitten\nsitting\n', expectedOutput: '3', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'Middle of the Linked List',
    slug: 'middle-of-linked-list',
    difficulty: 'EASY',
    topics: ['Linked Lists', 'Two Pointers'],
    descriptionMd:
      'Given a singly linked list of `n` nodes, find the middle node using fast and slow pointers and print all node values from the middle node to the end. If there are two middle nodes (`n` is even), start from the second middle node.\n\n### Input Format\n- First line: integer `n`\n- Second line: `n` space-separated node values\n\n### Output Format\nPrint space-separated values starting from the middle node to the tail.\n\n### Constraints\n- `1 <= n <= 10^5`\n\n### Example\n**Input**\n```\n6\n1 2 3 4 5 6\n```\n**Output**\n```\n4 5 6\n```',
    starterCodeJson: {
      PYTHON:
        'import sys\n\nclass Node:\n    def __init__(self, val):\n        self.val = val\n        self.next = None\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n = data[0]\n    vals = data[1:1+n]\n    # Build linked list and print from middle node\n\nsolve()\n',
      CPP:
        '#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int val;\n    Node* next;\n    Node(int v) : val(v), next(nullptr) {}\n};\n\nint main() {\n    int n;\n    cin >> n;\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    static class Node {\n        int val; Node next;\n        Node(int v) { val = v; }\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n#include <stdlib.h>\n\nint main() {\n    int n;\n    if (scanf("%d", &n) != 1) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: '5\n1 2 3 4 5\n', expectedOutput: '3 4 5', isHidden: false, marksWeight: 20 },
      { input: '6\n1 2 3 4 5 6\n', expectedOutput: '4 5 6', isHidden: false, marksWeight: 20 },
      { input: '1\n10\n', expectedOutput: '10', isHidden: true, marksWeight: 20 },
      { input: '2\n7 9\n', expectedOutput: '9', isHidden: true, marksWeight: 20 },
      { input: '4\n10 20 30 40\n', expectedOutput: '30 40', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'Palindrome Linked List',
    slug: 'palindrome-linked-list',
    difficulty: 'EASY',
    topics: ['Linked Lists', 'Two Pointers', 'Stack'],
    descriptionMd:
      'Given a singly linked list of `n` integers, determine whether the sequence of values forms a palindrome.\n\n### Input Format\n- First line: integer `n`\n- Second line: `n` space-separated integers\n\n### Output Format\nPrint `YES` if the linked list is a palindrome, otherwise print `NO`.\n\n### Constraints\n- `1 <= n <= 10^5`\n\n### Example\n**Input**\n```\n4\n1 2 2 1\n```\n**Output**\n```\nYES\n```',
    starterCodeJson: {
      PYTHON:
        'import sys\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n = data[0]\n    vals = data[1:1+n]\n    # Write your solution here\n\nsolve()\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    vector<int> vals(n);\n    for (int i = 0; i < n; i++) cin >> vals[i];\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] vals = new int[n];\n        for (int i = 0; i < n; i++) vals[i] = sc.nextInt();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n\nint main() {\n    int n;\n    if (scanf("%d", &n) != 1) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: '4\n1 2 2 1\n', expectedOutput: 'YES', isHidden: false, marksWeight: 20 },
      { input: '2\n1 2\n', expectedOutput: 'NO', isHidden: false, marksWeight: 20 },
      { input: '1\n5\n', expectedOutput: 'YES', isHidden: true, marksWeight: 20 },
      { input: '5\n1 2 3 2 1\n', expectedOutput: 'YES', isHidden: true, marksWeight: 20 },
      { input: '5\n1 2 3 4 1\n', expectedOutput: 'NO', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'Kth Smallest Element in a BST',
    slug: 'bst-kth-smallest',
    difficulty: 'MEDIUM',
    topics: ['Trees', 'Binary Search', 'DFS'],
    descriptionMd:
      'Given `n` unique integers inserted sequentially into an initially empty Binary Search Tree (BST), find the `k`-th smallest element (1-indexed) in the BST.\n\n### Input Format\n- First line: two integers `n` and `k`\n- Second line: `n` space-separated unique integers\n\n### Output Format\nPrint a single integer representing the `k`-th smallest value.\n\n### Constraints\n- `1 <= k <= n <= 10^5`\n- `-10^9 <= node.val <= 10^9`\n\n### Example\n**Input**\n```\n4 1\n3 1 4 2\n```\n**Output**\n```\n1\n```',
    starterCodeJson: {
      PYTHON:
        'import sys\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n, k = data[0], data[1]\n    vals = data[2:2+n]\n    # Build BST or perform inorder traversal\n\nsolve()\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n, k;\n    cin >> n >> k;\n    vector<int> vals(n);\n    for (int i = 0; i < n; i++) cin >> vals[i];\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        int[] vals = new int[n];\n        for (int i = 0; i < n; i++) vals[i] = sc.nextInt();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n\nint main() {\n    int n, k;\n    if (scanf("%d %d", &n, &k) != 2) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: '4 1\n3 1 4 2\n', expectedOutput: '1', isHidden: false, marksWeight: 20 },
      { input: '6 3\n5 3 6 2 4 1\n', expectedOutput: '3', isHidden: false, marksWeight: 20 },
      { input: '1 1\n7\n', expectedOutput: '7', isHidden: true, marksWeight: 20 },
      { input: '5 5\n10 5 15 2 8\n', expectedOutput: '15', isHidden: true, marksWeight: 20 },
      { input: '5 2\n-5 -10 0 3 -2\n', expectedOutput: '-5', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'Lowest Common Ancestor of a BST',
    slug: 'bst-lca-nodes',
    difficulty: 'MEDIUM',
    topics: ['Trees', 'Recursion'],
    descriptionMd:
      'Given `n` unique integers inserted sequentially into a Binary Search Tree (BST) and two node values `p` and `q` present in the tree, find their Lowest Common Ancestor (LCA).\n\n### Input Format\n- First line: integer `n`\n- Second line: `n` space-separated unique integers\n- Third line: two integers `p` and `q`\n\n### Output Format\nPrint the integer value of the LCA node.\n\n### Constraints\n- `2 <= n <= 10^4`\n- `p` and `q` exist in the BST and `p != q`\n\n### Example\n**Input**\n```\n9\n6 2 8 0 4 7 9 3 5\n2 8\n```\n**Output**\n```\n6\n```',
    starterCodeJson: {
      PYTHON:
        'import sys\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n = data[0]\n    vals = data[1:1+n]\n    p, q = data[1+n], data[2+n]\n    # Build BST and locate LCA\n\nsolve()\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    vector<int> vals(n);\n    for (int i = 0; i < n; i++) cin >> vals[i];\n    int p, q;\n    cin >> p >> q;\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] vals = new int[n];\n        for (int i = 0; i < n; i++) vals[i] = sc.nextInt();\n        int p = sc.nextInt(), q = sc.nextInt();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n\nint main() {\n    int n;\n    if (scanf("%d", &n) != 1) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: '9\n6 2 8 0 4 7 9 3 5\n2 8\n', expectedOutput: '6', isHidden: false, marksWeight: 20 },
      { input: '9\n6 2 8 0 4 7 9 3 5\n2 4\n', expectedOutput: '2', isHidden: false, marksWeight: 20 },
      { input: '5\n5 3 7 1 4\n1 4\n', expectedOutput: '3', isHidden: true, marksWeight: 20 },
      { input: '5\n5 3 7 1 4\n3 7\n', expectedOutput: '5', isHidden: true, marksWeight: 20 },
      { input: '3\n10 5 15\n10 15\n', expectedOutput: '10', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'Course Schedule (Cycle Detection)',
    slug: 'course-schedule-cycle',
    difficulty: 'MEDIUM',
    topics: ['Graphs', 'Topological Sort', 'DFS'],
    descriptionMd:
      'There are `n` courses labeled `0` to `n - 1` and `m` prerequisite pairs `(a, b)` indicating that you must take course `b` before course `a`. Determine if it is possible to finish all courses (i.e., the prerequisite graph has no directed cycle).\n\n### Input Format\n- First line: two integers `n` and `m`\n- Next `m` lines: two integers `a` and `b`\n\n### Output Format\nPrint `POSSIBLE` if all courses can be completed, otherwise print `IMPOSSIBLE`.\n\n### Constraints\n- `1 <= n <= 10^5`\n- `0 <= m <= 2 * 10^5`\n\n### Example\n**Input**\n```\n2 1\n1 0\n```\n**Output**\n```\nPOSSIBLE\n```',
    starterCodeJson: {
      PYTHON:
        'import sys\nfrom collections import deque\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n, m = data[0], data[1]\n    # Build adjacency list and run Kahn topological sort\n\nsolve()\n',
      CPP:
        '#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, m;\n    cin >> n >> m;\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n\nint main() {\n    int n, m;\n    if (scanf("%d %d", &n, &m) != 2) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: '2 1\n1 0\n', expectedOutput: 'POSSIBLE', isHidden: false, marksWeight: 20 },
      { input: '2 2\n1 0\n0 1\n', expectedOutput: 'IMPOSSIBLE', isHidden: false, marksWeight: 20 },
      { input: '4 3\n1 0\n2 1\n3 2\n', expectedOutput: 'POSSIBLE', isHidden: true, marksWeight: 20 },
      { input: '4 4\n0 1\n1 2\n2 3\n3 1\n', expectedOutput: 'IMPOSSIBLE', isHidden: true, marksWeight: 20 },
      { input: '3 0\n', expectedOutput: 'POSSIBLE', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'Count Inversions',
    slug: 'count-inversions-merge-sort',
    difficulty: 'HARD',
    topics: ['Sorting', 'Divide and Conquer', 'Arrays'],
    descriptionMd:
      'Given an array of `n` integers, count the total number of inversions. An inversion is a pair of indices `(i, j)` such that `i < j` and `arr[i] > arr[j]`.\n\n### Input Format\n- First line: integer `n`\n- Second line: `n` space-separated integers\n\n### Output Format\nPrint a single 64-bit integer representing the number of inversions.\n\n### Constraints\n- `1 <= n <= 10^5`\n- `-10^9 <= arr[i] <= 10^9`\n\n### Example\n**Input**\n```\n5\n2 4 1 3 5\n```\n**Output**\n```\n3\n```',
    starterCodeJson: {
      PYTHON:
        'import sys\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n = data[0]\n    arr = data[1:1+n]\n    # Count inversions using merge sort\n\nsolve()\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n;\n    cin >> n;\n    vector<long long> arr(n);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long[] arr = new long[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextLong();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n\nint main() {\n    int n;\n    if (scanf("%d", &n) != 1) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: '5\n2 4 1 3 5\n', expectedOutput: '3', isHidden: false, marksWeight: 20 },
      { input: '4\n4 3 2 1\n', expectedOutput: '6', isHidden: false, marksWeight: 20 },
      { input: '5\n1 2 3 4 5\n', expectedOutput: '0', isHidden: true, marksWeight: 20 },
      { input: '1\n10\n', expectedOutput: '0', isHidden: true, marksWeight: 20 },
      { input: '5\n5 1 4 2 3\n', expectedOutput: '6', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'First and Last Occurrence in Sorted Array',
    slug: 'first-and-last-occurrence',
    difficulty: 'EASY',
    topics: ['Searching', 'Binary Search', 'Arrays'],
    descriptionMd:
      'Given a non-decreasing sorted array of `n` integers and a `target` value, find the starting and ending `0`-based indices of `target`. If `target` is not present, print `-1 -1`.\n\n### Input Format\n- First line: two integers `n` and `target`\n- Second line: `n` space-separated sorted integers\n\n### Output Format\nPrint two space-separated integers `first last`.\n\n### Constraints\n- `1 <= n <= 10^5`\n- `-10^9 <= arr[i], target <= 10^9`\n\n### Example\n**Input**\n```\n6 8\n5 7 7 8 8 10\n```\n**Output**\n```\n3 4\n```',
    starterCodeJson: {
      PYTHON:
        'import sys\n\ndef solve():\n    data = list(map(int, sys.stdin.read().split()))\n    n, target = data[0], data[1]\n    arr = data[2:2+n]\n    # Write binary search bounds here\n\nsolve()\n',
      CPP:
        '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n, target;\n    cin >> n >> target;\n    vector<int> arr(n);\n    for (int i = 0; i < n; i++) cin >> arr[i];\n    // Write your solution here\n    return 0;\n}\n',
      JAVA:
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), target = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        // Write your solution here\n    }\n}\n',
      C:
        '#include <stdio.h>\n\nint main() {\n    int n, target;\n    if (scanf("%d %d", &n, &target) != 2) return 0;\n    // Write your solution here\n    return 0;\n}\n',
    },
    testCases: [
      { input: '6 8\n5 7 7 8 8 10\n', expectedOutput: '3 4', isHidden: false, marksWeight: 20 },
      { input: '6 6\n5 7 7 8 8 10\n', expectedOutput: '-1 -1', isHidden: false, marksWeight: 20 },
      { input: '1 5\n5\n', expectedOutput: '0 0', isHidden: true, marksWeight: 20 },
      { input: '5 2\n2 2 2 2 2\n', expectedOutput: '0 4', isHidden: true, marksWeight: 20 },
      { input: '4 10\n1 2 3 10\n', expectedOutput: '3 3', isHidden: true, marksWeight: 20 },
    ],
  },
  {
    title: 'Second Highest Salary (SQL)',
    slug: 'second-highest-salary-sql',
    difficulty: 'MEDIUM',
    topics: ['SQL', 'Filtering', 'Subquery'],
    descriptionMd:
      'Given table `salaries(id, emp_name, salary)`, write an SQL query that returns a single column `second_highest` containing the second highest distinct salary across all employees.',
    starterCodeJson: {
      SQL: '-- Write your SQL query to return column: second_highest\nSELECT MAX(salary) AS second_highest\nFROM salaries;\n',
    },
    sqlSeedScript:
      "CREATE TABLE salaries (id INTEGER PRIMARY KEY, emp_name TEXT, salary INTEGER);\nINSERT INTO salaries VALUES (1, 'Aarav', 100), (2, 'Meera', 200), (3, 'Kabir', 300);",
    testCases: [
      {
        input: '',
        expectedOutput: 'second_highest\n200',
        isHidden: false,
        marksWeight: 40,
      },
      {
        input: "INSERT INTO salaries VALUES (4, 'Neha', 300), (5, 'Riya', 250);",
        expectedOutput: 'second_highest\n250',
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
    } else {
      await prisma.problem.update({
        where: { id: existing.id },
        data: {
          descriptionMd: spec.descriptionMd,
          topics: spec.topics,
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

  console.log(`Seed completed: ${STARTER_PROBLEMS.length} DSA/SQL problems + sample exam + contest ready.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
