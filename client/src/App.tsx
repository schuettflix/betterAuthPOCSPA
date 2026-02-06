import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SignIn } from "@/routes/sign-in";
import { Dashboard } from "@/routes/dashboard";
import { BackendTest } from "@/routes/backend-test";
import { Home } from "@/routes/home";
import { JobsDashboard } from "@/routes/jobs-dashboard";
import { ProtectedRoute } from "@/components/protected-route";
import { Navbar } from "@/components/navbar";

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
  );
}

export default App;
