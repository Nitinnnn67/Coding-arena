import { Difficulty, ProgrammingLanguage, TestCaseItem } from './problem';

export type AssessmentType = 'EXAM' | 'CONTEST' | 'RECRUITMENT';
export type TabSwitchPolicy = 'WARN_AND_LOG' | 'STRIKE_LIMIT' | 'AUTO_SUBMIT_IMMEDIATE';
export type AttemptStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'AUTO_SUBMITTED_VIOLATION' | 'EXPIRED';

export interface AssessmentListItem {
  id: string;
  title: string;
  type: AssessmentType;
  startTime: string;
  endTime: string;
  durationMins: number;
  randomizeOrder: boolean;
  tabSwitchPolicy: TabSwitchPolicy;
  maxStrikes: number;
  blockExternalPaste: boolean;
  creator: { id: string; name: string };
  _count: { problems: number; attempts: number };
  myAttempt: {
    id: string;
    status: AttemptStatus;
    totalScore: number;
    violationCount: number;
    submittedAt: string | null;
  } | null;
}

export interface ExamProblemItem {
  id: string;
  maxMarks: number;
  title: string;
  slug: string;
  descriptionMd: string;
  difficulty: Difficulty;
  topics: string[];
  starterCodeJson: Record<string, string>;
  sqlSeedScript: string | null;
  isSqlProblem: boolean;
  timeLimitMs: number;
  memoryLimitKb: number;
  sampleTestCases: TestCaseItem[];
}

export interface ExamSessionPayload {
  assessment: {
    id: string;
    title: string;
    type: AssessmentType;
    durationMins: number;
    tabSwitchPolicy: TabSwitchPolicy;
    maxStrikes: number;
    blockExternalPaste: boolean;
  };
  attempt: {
    id: string;
    status: AttemptStatus;
    startedAt: string;
    deadline: string;
    secondsLeft: number;
    violationCount: number;
    sessionToken: string | null;
    draftCodeJson: Record<string, { language: ProgrammingLanguage; code: string }>;
  };
  problems: ExamProblemItem[];
}

export interface SecurityEventResult {
  actionTaken: 'WARNED' | 'RECORDED' | 'AUTO_SUBMITTED' | 'BLOCKED' | 'FLAGGED';
  violationCount: number;
  maxStrikes: number;
  policy: TabSwitchPolicy;
  autoSubmitted: boolean;
  message: string;
}

export interface AssessmentReportData {
  id: string;
  title: string;
  type: AssessmentType;
  tabSwitchPolicy: TabSwitchPolicy;
  maxStrikes: number;
  attempts: Array<{
    id: string;
    status: AttemptStatus;
    totalScore: number;
    violationCount: number;
    terminationReason: string | null;
    startedAt: string;
    submittedAt: string | null;
    user: { id: string; name: string; email: string };
    securityEvents: Array<{
      id: string;
      eventType: string;
      actionTaken: string;
      serverTimestamp: string;
      metadataJson: Record<string, unknown> | null;
    }>;
  }>;
}
