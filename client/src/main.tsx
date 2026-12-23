import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const root = document.getElementById("root")!;
/* Derlemede hazırlanan HTML bu adrese aitse üstüne bağlanır, değilse baştan çizer. */
if (root.dataset.path === window.location.pathname.replace(/(.)\/$/, "$1")) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
