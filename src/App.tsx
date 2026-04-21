import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { GameStateProvider } from "@/hooks/useGameState.tsx";
import Navbar from "@/components/Navbar";
import RequireAuth from "@/components/RequireAuth";
import LandingPage from "@/pages/LandingPage";
import DashboardPage from "@/pages/DashboardPage";
import SimulatePage from "@/pages/SimulatePage";
import AISimulatePage from "@/pages/AISimulatePage";
import CaseStudyPage from "@/pages/CaseStudyPage";
import LeaderboardPage from "@/pages/LeaderboardPage";
import ProfilePage from "@/pages/ProfilePage";
import DailyChallengesPage from "@/pages/DailyChallengesPage";
import AuthPage from "@/pages/AuthPage";
import NotFound from "./pages/NotFound.tsx";
import { A11yProvider } from "@/components/a11y/A11yProvider";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <GameStateProvider>
            <A11yProvider>
              <Navbar />
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route element={<RequireAuth />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/simulate" element={<SimulatePage />} />
                  <Route path="/ai-simulate" element={<AISimulatePage />} />
                  <Route path="/case-studies" element={<CaseStudyPage />} />
                  <Route path="/case-studies/:id" element={<CaseStudyPage />} />
                  <Route path="/leaderboard" element={<LeaderboardPage />} />
                  <Route path="/daily-challenge" element={<DailyChallengesPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </A11yProvider>
          </GameStateProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
