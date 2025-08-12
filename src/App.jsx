// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './Contexts/AuthContext';
import ProtectedRoute from './Routes/ProtectedRoute';
import CastleMaticLogin from './LoginPage/CastleMaticLogin';
import DashboardCastleMatic from './Dashboard/DashboardCastleMatic';

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<CastleMaticLogin />} />

          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <DashboardCastleMatic />
              </ProtectedRoute>
            }
          />

          {/* Default + unknown routes */}
          <Route path="/" element={<Navigate to="/dashboard/fuel/theft" replace />} />
          <Route path="*" element={<Navigate to="/dashboard/fuel/theft" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;