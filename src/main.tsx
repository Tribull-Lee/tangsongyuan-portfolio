import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/noto-sans-sc";
import "@fontsource-variable/jetbrains-mono";
import App from "./App";
import {
  ErrorBoundary,
  FatalErrorFallback,
} from "./components/ErrorBoundary";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary fallback={<FatalErrorFallback />}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
