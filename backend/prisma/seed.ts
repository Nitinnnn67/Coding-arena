import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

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

  const existingTwoSum = await prisma.problem.findUnique({ where: { slug: 'two-sum-stdin' } });
  if (!existingTwoSum) {
    await prisma.problem.create({
      data: {
        title: 'Two Sum (Standard I/O)',
        slug: 'two-sum-stdin',
        difficulty: 'EASY',
        topics: ['Arrays', 'Hashing'],
        descriptionMd:
          'Given `n`, `target`, and `n` integers on the next line, print the 0-based indices `i j` of two numbers adding up to `target`.\n\nInput format:\nLine 1: n target\nLine 2: a0 a1 ... a(n-1)',
        starterCodeJson: {
          PYTHON:
            'n, target = map(int, input().split())\narr = list(map(int, input().split()))\nseen = {}\nfor i, x in enumerate(arr):\n    if target - x in seen:\n        print(seen[target - x], i)\n        break\n    seen[x] = i\n',
          CPP:
            '#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    int n, target;\n    cin >> n >> target;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n    unordered_map<int, int> seen;\n    for (int i = 0; i < n; i++) {\n        if (seen.count(target - a[i])) {\n            cout << seen[target - a[i]] << " " << i << "\\n";\n            return 0;\n        }\n        seen[a[i]] = i;\n    }\n    return 0;\n}\n',
          JAVA:
            'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), target = sc.nextInt();\n        Map<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt();\n            if (seen.containsKey(target - x)) {\n                System.out.println(seen.get(target - x) + " " + i);\n                return;\n            }\n            seen.put(x, i);\n        }\n    }\n}\n',
          C: '#include <stdio.h>\n\nint main() {\n    int n, target;\n    scanf("%d %d", &n, &target);\n    int a[1000];\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    for (int i = 0; i < n; i++) {\n        for (int j = i + 1; j < n; j++) {\n            if (a[i] + a[j] == target) {\n                printf("%d %d\\n", i, j);\n                return 0;\n            }\n        }\n    }\n    return 0;\n}\n',
        },
        orgId: college.id,
        createdBy: faculty.id,
        testCases: {
          create: [
            { input: '4 9\n2 7 11 15\n', expectedOutput: '0 1', isHidden: false, marksWeight: 25 },
            { input: '3 6\n3 2 4\n', expectedOutput: '1 2', isHidden: true, marksWeight: 75 },
          ],
        },
      },
    });
  }

  const existingSql = await prisma.problem.findUnique({ where: { slug: 'top-paid-employees' } });
  if (!existingSql) {
    await prisma.problem.create({
      data: {
        title: 'High Salary Employees (SQL)',
        slug: 'top-paid-employees',
        difficulty: 'EASY',
        topics: ['SQL', 'Filtering'],
        descriptionMd:
          'Write a SQL query to return `name` and `salary` of employees earning strictly more than 75000, ordered by `salary` descending.',
        starterCodeJson: {
          SQL: 'SELECT name, salary\nFROM employees\nWHERE salary > 75000\nORDER BY salary DESC;\n',
        },
        sqlSeedScript:
          "CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER);\nINSERT INTO employees VALUES (1, 'Aarav', 92000), (2, 'Meera', 68000), (3, 'Kabir', 85000);",
        orgId: college.id,
        createdBy: faculty.id,
        testCases: {
          create: [
            {
              input: '',
              expectedOutput: 'name | salary\nAarav | 92000\nKabir | 85000',
              isHidden: false,
              marksWeight: 100,
            },
          ],
        },
      },
    });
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

  console.log('Seed completed: users + Two Sum + SQL + sample exam + contest created.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
