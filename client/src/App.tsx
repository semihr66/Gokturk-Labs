/* Signal Harbor design reminder: public-facing single-page flow, no dead-end routes, direct Discord CTA. */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Admin from "./pages/Admin";
import Home from "./pages/Home";
import PolicyPage from "./pages/PolicyPage";
import WinterScene from "./components/WinterScene";

function Router() {
  return (
    <Switch>
      <Route path="/"><Home view="home" /></Route>
      <Route path="/discord-bot"><Home key="bot" view="bot" /></Route>
      <Route path="/web-sitesi"><Home key="site" view="site" /></Route>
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
          <WinterScene />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
