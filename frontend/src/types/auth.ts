export type UserRole = 'STUDENT' | 'FACULTY' | 'RECRUITER' | 'ADMIN';
export type OrgType = 'COLLEGE' | 'COMPANY';

export interface Organization {
  id: string;
  name: string;
  type: OrgType;
}

export interface UserStats {
  submissions: number;
  attempts: number;
  createdProblems: number;
  createdAssessments: number;
}

export interface AuthUser {
  id: string;
  orgId: string | null;
  name: string;
  email: string;
  role: UserRole;
  streakCount: number;
  rating: number;
  createdAt: string;
  organization: Organization | null;
  stats?: UserStats;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: 'STUDENT' | 'FACULTY' | 'RECRUITER';
  orgId?: string;
  organizationName?: string;
  organizationType?: OrgType;
}
