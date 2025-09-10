// src/Dashboard/DashboardCastleMatic.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './DashboardCastleMatic.css';
import Theft from '../Fuel/Theft';
import HelpDesk from '../HelpDesk/HelpDesk';
import Settings from '../Settings/Settings';
import Sidebar from '../SideBar/Sidebar';
import Navbar from '../NavBar/Navbar';
import NormsVsConsumption from '../Fuel/NormsVsConsumption';
import ExcessFuelConsumption from '../Fuel/ExcessFuelConsumption';
import FuelIssue from '../Fuel/FuelIssue';
import Consumption from '../Fuel/Consumption';
import FuelLevelInTank from '../Fuel/FuelLevelInTank';
import HireVsOwned from '../Fuel/HireVsOwned';
import FuelDebit from '../Fuel/FuelDebit';
import FDMS from '../Fuel/FDMS';
import UtilVsAvail from '../Utility/UtilVsAvail';
import DailyLogs from '../Utility/DailyLogs';
import IdleReason from '../Utility/IdleReason';
import UtilHireVsOwn from '../Utility/UtilHireVsOwn';
import Surplus from '../Utility/Surplus';
import Reports from '../Utility/Reports';
import { useAuth } from '../Contexts/AuthContext';
import FDMSNew from '../Fuel/FDMSNew';
import HireChargesReports from '../HirePM/HireChargesReports';
import HirePMDebit from '../HirePM/HirePMDebit';
import OnlineProcessForHiring from '../HirePM/OnlineProcessForHiring';
import BillingReports from '../HirePM/BillingReports';
import HireChargesVsProd from '../HirePM/HireChargesVsProd';
import SparesAvailabilityReports from '../Spares/SparesAvailabilityReports';
import SparesLifeMonitoring from '../Spares/SparesLifeMonitoring';
import StockMonitoring from '../Spares/StockMonitoring';
import OnlineSurplusStock from '../Spares/OnlineSurplusStock';
import SparesConsumption from '../Spares/SparesConsumption';
import FOCSparesMonitoring from '../Spares/FOCSparesMonitoring';
import SparesReportsAlerts from '../Spares/SparesReportsAlerts';
import AlertsPage from '../Fuel/AlertsPage';
import VehicleAging from '../Utility/VehickeAging';

const DashboardCastleMatic = () => {
  const { logout } = useAuth();

  return (
    <div className="dashboard">
      <Sidebar className="side_bar" onLogout={logout} />
      <div className="dashboard_content">
        <Navbar />
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <Routes>
            {/* index route under /dashboard */}
            <Route index element={<Navigate to="fuel/theft" replace />} />

            {/* All routes are RELATIVE under /dashboard/* */}
            <Route path="fuel/theft" element={<Theft />} />
            <Route path="fuel/norms-vs-consumption" element={<NormsVsConsumption />} />
            <Route path="fuel/excess-fuel" element={<ExcessFuelConsumption />} />
            <Route path="fuel/fuel-issue" element={<FuelIssue />} />
            <Route path="fuel/consumption" element={<Consumption />} />
            <Route path="fuel/fuel-level" element={<FuelLevelInTank />} />
            <Route path="fuel/hire-vs-own" element={<HireVsOwned />} />
            <Route path="fuel/fuel-debit" element={<FuelDebit />} />
            <Route path="fuel/fdms" element={<FDMSNew />} />
            <Route path="fuel/alerts" element={<AlertsPage />} />

            <Route path="utilization/vs-availability" element={<UtilVsAvail />} />
            <Route path="utilization/daily-log" element={<DailyLogs />} />
            <Route path="utilization/idle-reason" element={<IdleReason />} />
            <Route path="utilization/aging" element={<VehicleAging />} />
            <Route path="utilization/hire-vs-own" element={<UtilHireVsOwn />} />
            <Route path="utilization/surplus" element={<Surplus />} />
            {/* <Route path="utilization/reports" element={<Reports />} /> */}

            <Route path="hire-pm/charges-reports" element={<HireChargesReports />} />
            <Route path="hire-pm/debit" element={<HirePMDebit />} />
            <Route path="hire-pm/online-process" element={<OnlineProcessForHiring />} />
            <Route path="hire-pm/billing-reports" element={<BillingReports />} />
            <Route path="hire-pm/charges-vs-production" element={<HireChargesVsProd />} />

            <Route path="spares/availability" element={<SparesAvailabilityReports />} />
            <Route path="spares/life-monitoring" element={<SparesLifeMonitoring />} />
            <Route path="spares/stock-monitoring" element={<StockMonitoring />} />
            <Route path="spares/surplus-stock" element={<OnlineSurplusStock />} />
            <Route path="spares/consumption" element={<SparesConsumption />} />
            <Route path="spares/foc-monitoring" element={<FOCSparesMonitoring />} />
            <Route path="spares/reports-alerts" element={<SparesReportsAlerts />} />

            

            <Route path="help-desk" element={<HelpDesk />} />
            <Route path="settings" element={<Settings />} />

            {/* Fallback inside dashboard */}
            <Route path="*" element={<Navigate to="fuel/theft" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default DashboardCastleMatic;
