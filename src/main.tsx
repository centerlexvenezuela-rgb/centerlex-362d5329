import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { installStore } from "@/lib/pwa-install";

installStore.initialize();

createRoot(document.getElementById("root")!).render(<App />);
