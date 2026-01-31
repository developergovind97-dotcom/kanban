import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "@/lib/auth-context";
import { ProtectedRoute } from "@/lib/protected-route";
import AuthPage from "@/pages/AuthPage";

// Pages
import LandingPage from "@/pages/LandingPage";
import TeamsSelection from "@/pages/TeamsSelection";
import TeamDashboard from "@/pages/TeamDashboard";
import Projects from "@/pages/Projects";
import Chat from "@/pages/Chat";
import Assistant from "@/pages/Assistant";
import { Layout } from "@/components/Layout";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/auth" component={AuthPage} />
      <ProtectedRoute path="/teams" component={TeamsSelection} />
      <Route path="/teams/:teamId/:rest*">
        {(params: any) => (
          <ProtectedRoute>
            <Layout teamId={params.teamId}>
              <Switch>
                <Route path="/teams/:teamId" component={TeamDashboard} />
                <Route path="/teams/:teamId/projects/:projectId?" component={Projects} />
                <Route path="/teams/:teamId/chat" component={Chat} />
                <Route path="/teams/:teamId/assistant" component={Assistant} />
                <Route component={NotFound} />
              </Switch>
            </Layout>
          </ProtectedRoute>
        )}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
