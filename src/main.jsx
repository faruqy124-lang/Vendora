import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App"; // or wherever your routes are
import { AuthProvider } from "./content/Auth.content"; // 👈 check this path!
import { BrowserRouter } from "react-router-dom";
import { ToastProvider } from "./components/ToastNotifications";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider> {/* 👈 This must wrap your App */}
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>
);
