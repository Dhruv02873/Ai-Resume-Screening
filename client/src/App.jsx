import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ChakraProvider, ColorModeScript } from "@chakra-ui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import theme from "./theme";

// Layouts
import DashboardLayout from "./layouts/DashboardLayout";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/student/Dashboard";
import StudentProfile from "./pages/student/Profile";
import StudentJobs from "./pages/student/Jobs";
import StudentApplications from "./pages/student/Applications";
import RecruiterDashboard from "./pages/recruiter/Dashboard";
import RecruiterJobs from "./pages/recruiter/Jobs";
import RecruiterApplications from "./pages/recruiter/Applications";
import RecruiterProfile from "./pages/recruiter/Profile";
import ShortlistedAnalysis from "./pages/recruiter/ShortlistedAnalysis";
import NotFound from "./pages/NotFound";

// Auth Guard
import PrivateRoute from "./components/PrivateRoute";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <ChakraProvider theme={theme}>
      <ColorModeScript initialColorMode={theme.config.initialColorMode} />
      <QueryClientProvider client={queryClient}>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Student Routes */}
            <Route
              path="/student"
              element={
                <PrivateRoute role="student">
                  <DashboardLayout />
                </PrivateRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="jobs" element={<StudentJobs />} />
              <Route path="applications" element={<StudentApplications />} />
            </Route>

            {/* Recruiter Routes */}
            <Route
              path="/recruiter"
              element={
                <PrivateRoute role="recruiter">
                  <DashboardLayout />
                </PrivateRoute>
              }
            >
              <Route index element={<RecruiterDashboard />} />
              <Route path="profile" element={<RecruiterProfile />} />
              <Route path="jobs" element={<RecruiterJobs />} />
              <Route
                path="applications"
                element={<RecruiterApplications />}
              />
              <Route
                path="applications/*"
                element={<RecruiterApplications />}
              />
              <Route
                path="jobs/:jobId/applications"
                element={<RecruiterApplications />}
              />
              <Route
                path="jobs/:jobId/applications/:applicationId"
                element={<RecruiterApplications />}
              />
              <Route
                path="shortlisted"
                element={<ShortlistedAnalysis />}
              />
            </Route>

            {/* Root Redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </QueryClientProvider>
    </ChakraProvider>
  );
}

export default App;
