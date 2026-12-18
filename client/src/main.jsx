import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { persistStore } from "redux-persist";
import App from "./App.jsx";
import store from "./redux/store.js";
import ThemeProvider from "./components/ThemeProvider.jsx";
import { configureAmplify } from "./lib/amplify.js";
import { restoreTokensFromCookie } from "./lib/auth.js";
import "./index.css";

configureAmplify();
restoreTokensFromCookie();

const persistor = persistStore(store);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </PersistGate>
    </Provider>
  </React.StrictMode>
);