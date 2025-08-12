import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom';
import './DashboardCastleMatic.css'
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


const DashboardCastleMatic = ({ onLogout }) => {
  return (
    <div className='dashboard'>
      <Sidebar className='side_bar' onLogout={onLogout}/>
      <div className='dashboard_content'>
        <Navbar />
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<Navigate to="/fuel/theft" replace />} />
            <Route path="/fuel/theft" element={<Theft />} />
            <Route path="/fuel/norms-vs-consumption" element={<NormsVsConsumption />} />
            <Route path="/fuel/excess-fuel" element={<ExcessFuelConsumption />} />
            <Route path="/fuel/fuel-issue" element={<FuelIssue />} />
            <Route path="/fuel/consumption" element={<Consumption />} />
            <Route path="/fuel/fuel-level" element={<FuelLevelInTank />} />
            <Route path="/fuel/hire-vs-own" element={<HireVsOwned />} />
            <Route path="/fuel/fuel-debit" element={<FuelDebit />} />
            <Route path="/fuel/fdms" element={<FDMS />} />


            <Route path="/utilization/vs-availability" element={<UtilVsAvail />} />
            <Route path="/utilization/daily-log" element={<DailyLogs />} />
            <Route path="/utilization/idle-reason" element={<IdleReason />} />
            <Route path="/utilization/hire-vs-own" element={<UtilHireVsOwn />} />
            <Route path="/utilization/surplus" element={<Surplus />} />
            <Route path="/utilization/reports" element={<Reports />} />




            <Route path="/help-desk" element={<HelpDesk />} />
            <Route path="/settings" element={<Settings />} />

          </Routes>
        </div>
      </div>
    </div>
  )
}

export default DashboardCastleMatic;