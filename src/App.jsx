import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

import AuthPage           from './pages/AuthPage'
import DashboardPage      from './pages/DashboardPage'
import ResumePage         from './pages/ResumePage'
import MockInterviewPage  from './pages/MockInterviewPage'
import QuestionsPage      from './pages/QuestionsPage'
import { CodingPage, ProgressPage } from './pages/PlaceholderPages'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<AuthPage />} />
          <Route path="/register" element={<AuthPage />} />

          {/* Protected */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/resume"    element={<ResumePage />} />
            <Route path="/mock"      element={<MockInterviewPage />} />
            <Route path="/questions" element={<QuestionsPage />} />
            <Route path="/coding"    element={<CodingPage />} />
            <Route path="/progress"  element={<ProgressPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
