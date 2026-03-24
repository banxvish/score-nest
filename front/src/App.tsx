import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { AppShell } from "@/components/layout/AppShell";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ExamManagementPage from "./pages/ExamManagementPage";
import ExamBuilderPage from "./pages/ExamBuilderPage";
import StudentDashboardPage from "./pages/StudentDashboardPage";
import ResultsPage from "./pages/ResultsPage";
import ReportsPage from "./pages/ReportsPage";
import ExamInterfacePage from "./pages/ExamInterfacePage";
import NotFound from "./pages/NotFound";
import StudentsPage from "./pages/StudentsPage";
import SettingsPage from "./pages/SettingsPage";
import StudentPage from "./pages/StudentPage";
const queryClient = new QueryClient();

function AuthenticatedApp() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/exams" element={<ExamManagementPage />} />
        <Route path="/exam-builder" element={<ExamBuilderPage />} />
        <Route path="/my-exams" element={<StudentDashboardPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/my-results" element={<ResultsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/exam/:id" element={<ExamInterfacePage />} />

        <Route path="/students" element={<StudentsPage />} />
        <Route path="/student" element={<StudentPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppShell>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <AuthenticatedApp />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
