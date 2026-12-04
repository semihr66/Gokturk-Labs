/* Signal Harbor design reminder: public-facing single-page flow, no dead-end routes, direct Discord CTA. */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Admin from "./pages/Admin";
import Home from "./pages/Home";
import BotPage from "./pages/BotPage";
import SitePage from "./pages/SitePage";
import PolicyPage from "./pages/PolicyPage";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/discord-bot" component={BotPage} />
      <Route path="/web-sitesi" component={SitePage} />
      <Route path="/yonetim" component={Admin} />
      <Route path="/404" component={NotFound} />
      <Route path="/hizmet-sartlari"><PolicyPage type="terms" /></Route>
      <Route path="/gizlilik-politikasi"><PolicyPage type="privacy" /></Route>
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
