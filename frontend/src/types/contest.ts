export type ContestStatus = 'UPCOMING' | 'LIVE' | 'ENDED';

export interface ContestListItem {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  durationMins: number;
  isIntercollege: boolean;
  teamMode: boolean;
  maxTeamSize: number;
  organization: string;
  creator: { id: string; name: string };
  status: ContestStatus;
  problemCount: number;
  participantCount: number;
  myAttempt: {
    id: string;
    status: string;
    totalScore: number;
    teamName: string | null;
  } | null;
}

export interface ContestLeaderboardRow {
  rank: number;
  attemptId: string;
  userId: string;
  participantName: string;
  teamName: string | null;
  teamMembers: string[];
  organization: string;
  totalScore: number;
  penaltyMinutes: number;
  solvedCount: number;
  problemBreakdown: Array<{
    problemId: string;
    solved: boolean;
    score: number;
    attempts: number;
  }>;
}

export interface ContestLeaderboardPayload {
  contest: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    durationMins: number;
    isIntercollege: boolean;
    teamMode: boolean;
    maxTeamSize: number;
    organization: string;
    problems: Array<{ id: string; title: string; maxMarks: number }>;
  };
  leaderboard: ContestLeaderboardRow[];
}

export interface ContestCertificate {
  certificateCode: string;
  contestTitle: string;
  organizer: string;
  participantName: string;
  teamName: string | null;
  teamMembers: string[];
  organization: string;
  rank: number;
  totalParticipants: number;
  totalScore: number;
  solvedCount: number;
  issuedAt: string;
}
