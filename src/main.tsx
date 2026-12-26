import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthGate } from "./auth/AuthGate";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { TrackerProvider } from "./context/TrackerContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthGate>
        {(user) => (
          // key: a different account gets a completely fresh state
          <TrackerProvider key={user.id} userId={user.id} email={user.email}>
            <App />
          </TrackerProvider>
        )}
      </AuthGate>
    </ErrorBoundary>
  </React.StrictMode>
);
