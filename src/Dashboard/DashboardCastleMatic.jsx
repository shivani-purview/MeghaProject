import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom';
import './DashboardCastleMatic.css'
import Theft from '../Fuel/Theft';
import HelpDesk from '../HelpDesk/HelpDesk';
import Settings from '../Settings/Settings';
import Sidebar from '../SideBar/Sidebar';
import Navbar from '../NavBar/Navbar';
import NormsVsConsumption from '../Fuel/NormsVsConsumption';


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



            <Route path="/help-desk" element={<HelpDesk />} />
            <Route path="/settings" element={<Settings />} />

          </Routes>
        </div>
      </div>
    </div>
  )
}

export default DashboardCastleMatic;