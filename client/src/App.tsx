import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import Footer from "./components/Footer";
import Header from "./components/Header";
import { ADMIN, NOT_FOUND, PAGES } from "./lib/seo";
import { SITE_URL } from "./lib/site";
import BotPage from "./pages/BotPage";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import PolicyPage from "./pages/PolicyPage";
import SitePage from "./pages/SitePage";

const Admin = lazy(() => import("./pages/Admin"));
const WinterScene = lazy(() => import("./components/WinterScene"));

/** Sayfa değişince başlığı günceller; adresteki #bölüme ya da sayfa başına gider. */
function PageEffects({ path }: { path: string }) {
  const first = useRef(true);
  useEffect(() => {
    const page = PAGES.find((p) => p.path === path) ?? (path === ADMIN.path ? ADMIN : NOT_FOUND);
    document.title = page.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", page.description);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", page.index ? "index, follow, max-image-preview:large" : "noindex");
    if (page.index) document.querySelector('link[rel="canonical"]')?.setAttribute("href", SITE_URL + page.path);
    const target = window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null;
    if (target) target.scrollIntoView();
    else if (!first.current) {
      window.scrollTo(0, 0);
      document.getElementById("icerik")?.focus({ preventScroll: true });
    }
    first.current = false;
  }, [path]);
  return null;
}

export default function App() {
  const path = useLocation()[0].replace(/(.)\/+$/, "$1"); // "/discord-bot/" ile "/discord-bot" aynı sayfa
  const [client, setClient] = useState(false);
  useEffect(() => setClient(true), []);
  if (path === ADMIN.path) return <ErrorBoundary><PageEffects path={path} /><Suspense fallback={null}><Admin /></Suspense></ErrorBoundary>;
  return (
    <ErrorBoundary>
      <PageEffects path={path} />
      <Header />
      <main id="icerik" tabIndex={-1}>
        <Switch>
          <Route path="/"><Home /></Route>
          <Route path="/discord-bot"><BotPage /></Route>
          <Route path="/web-sitesi"><SitePage /></Route>
          <Route path="/hizmet-sartlari"><PolicyPage type="terms" /></Route>
          <Route path="/gizlilik-politikasi"><PolicyPage type="privacy" /></Route>
          <Route><NotFound /></Route>
        </Switch>
      </main>
      <Footer />
      {client && <Suspense fallback={null}><WinterScene /></Suspense>}
    </ErrorBoundary>
  );
}
