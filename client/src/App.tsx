import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Learn from "@/pages/learn";
import Review from "@/pages/review";
import Difficult from "@/pages/difficult";
import SpeedReview from "@/pages/speed-review";
import Progress from "@/pages/progress";
import Leaderboard from "@/pages/leaderboard";
import Vocabulary from "@/pages/vocabulary";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/learn" component={Learn} />
          <Route path="/review" component={Review} />
          <Route path="/difficult" component={Difficult} />
          <Route path="/speed-review" component={SpeedReview} />
          <Route path="/progress" component={Progress} />
          <Route path="/leaderboard" component={Leaderboard} />
          <Route path="/vocabulary" component={Vocabulary} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
