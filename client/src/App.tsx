import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SignIn } from "@/routes/sign-in";
import { Dashboard } from "@/routes/dashboard";
import { ProtectedRoute } from "@/components/protected-route";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
