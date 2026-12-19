import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";

import App from "./App";
import store from "./store/store";
import { injectStore } from "./services/api";
import { ThemeProvider } from "./context/ThemeContext";
import { AccountProvider } from "./context/AccountContext";
import "./assets/style.css";

// Give the API module access to the store so it can dispatch
// clearAuth on 401/403 without a circular import.
injectStore(store);

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <BrowserRouter>
      <ThemeProvider>
        <AccountProvider>
          <App />
        </AccountProvider>
      </ThemeProvider>
    </BrowserRouter>
  </Provider>
);
