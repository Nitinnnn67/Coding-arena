import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProblemsPage } from './pages/ProblemsPage';
import { CreateProblemPage } from './pages/CreateProblemPage';
import { ProblemSolvePage } from './pages/ProblemSolvePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { AssessmentsPage } from './pages/AssessmentsPage';
import { CreateAssessmentPage } from './pages/CreateAssessmentPage';
import { ExamRoomPage } from './pages/ExamRoomPage';
import { AssessmentReportPage } from './pages/AssessmentReportPage';
import { SimilarityReviewPage } from './pages/SimilarityReviewPage';
import { ContestsPage } from './pages/ContestsPage';
import { CreateContestPage } from './pages/CreateContestPage';
import { ContestArenaPage } from './pages/ContestArenaPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/problems" element={<ProblemsPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/contests" element={<ContestsPage />} />
          <Route
            path="/contests/new"
            element={
              <ProtectedRoute allowedRoles={['FACULTY', 'RECRUITER', 'ADMIN']}>
                <CreateContestPage />
              </ProtectedRoute>
            }
          />
          <Route path="/contests/:id" element={<ContestArenaPage />} />
          <Route
            path="/problems/new"
            element={
              <ProtectedRoute allowedRoles={['FACULTY', 'RECRUITER', 'ADMIN']}>
                <CreateProblemPage />
              </ProtectedRoute>
            }
          />
          <Route path="/problems/:slug" element={<ProblemSolvePage />} />
          <Route
            path="/assessments"
            element={
              <ProtectedRoute>
                <AssessmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessments/new"
            element={
              <ProtectedRoute allowedRoles={['FACULTY', 'RECRUITER', 'ADMIN']}>
                <CreateAssessmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessments/:id/take"
            element={
              <ProtectedRoute>
                <ExamRoomPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessments/:id/report"
            element={
              <ProtectedRoute allowedRoles={['FACULTY', 'RECRUITER', 'ADMIN']}>
                <AssessmentReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessments/:id/similarity"
            element={
              <ProtectedRoute allowedRoles={['FACULTY', 'RECRUITER', 'ADMIN']}>
                <SimilarityReviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
