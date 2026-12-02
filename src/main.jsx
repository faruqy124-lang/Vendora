import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App"; // or wherever your routes are
import { AuthProvider } from "./content/Auth.content"; // 👈 check this path!
import { BrowserRouter } from "react-router-dom";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider> {/* 👈 This must wrap your App */}
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);