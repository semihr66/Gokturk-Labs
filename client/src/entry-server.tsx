/** Derlemede sayfaların HTML'ini hazırlar (vite.config.ts → prerender). */
import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import App from "./App";

export const render = (path: string) => renderToString(<Router ssrPath={path}><App /></Router>);
