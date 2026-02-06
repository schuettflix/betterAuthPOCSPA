import { Navbar } from '@/components/navbar'
import { ProtectedRoute } from '@/components/protected-route'
import { BackendTest } from '@/routes/backend-test'
import { Dashboard } from '@/routes/dashboard'
import { Home } from '@/routes/home'
import { JobsDashboard } from '@/routes/jobs-dashboard'
import { SignIn } from '@/routes/sign-in'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/sign-in" element={<SignIn />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/backend-test"
              element={
                <ProtectedRoute>
                  <BackendTest />
                </ProtectedRoute>
              }
            />
            <Route
              path="/jobs"
              element={
                <ProtectedRoute>
                  <JobsDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
