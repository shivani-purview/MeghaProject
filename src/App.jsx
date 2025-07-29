import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import CastleMaticLogin from './LoginPage/CastleMaticLogin';
import DashboardCastleMatic from './Dashboard/DashboardCastleMatic';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={
            !isAuthenticated ? (
              <CastleMaticLogin onLoginSuccess={handleLoginSuccess} />
            ) : (
              <Navigate to="/fuel/theft" replace />
            )
          }
        />
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <DashboardCastleMatic onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App
