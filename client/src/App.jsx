// client/src/App.jsx

import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Import the refactored and new components
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./layouts/Layout";
import LoginPage from "./pages/LoginPage";
import DemoGamePage from "./pages/DemoGamePage";
import ActionsPage from "./pages/ActionsPage";
import GamePage from "./pages/GamePage";
import HistoryPage from "./pages/HistoryPage";
import NotFoundPage from "./pages/NotFoundPage";

import "./App.css";

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          {/* Public Routes */}
          <Route index element={<LoginPage />} />
          <Route path="/demo" element={<DemoGamePage />} />

          {/* Protected Routes */}
          <Route
            path="/actions"
            element={
              <ProtectedRoute>
                <ActionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/play/:gameId"
            element={
              <ProtectedRoute>
                <GamePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <HistoryPage />
              </ProtectedRoute>
            }
          />

          {/* Catch-all Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
