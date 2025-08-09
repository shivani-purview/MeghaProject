import React, { useState, useEffect } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Fuel,
  Activity,
  Users,
  Wrench,
  Settings as SettingsIcon,
  Truck,
  AlertTriangle,
  BarChart3,
  Clock,
  Shield,
  DollarSign,
  MapPin,
  FileText,
  LogOut,
  HelpCircle
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/Megha.png';

/**
 * Sidebar navigation component with support for nested collapsible sections.
 * Each navigation item can contain a "label" (short text for UI) and a
 * "name" (full descriptive text). The UI prefers `label` when present.
 */
const Sidebar = ({ onLogout }) => {
  const [expandedSections, setExpandedSections] = useState({});
  const navigate = useNavigate();
  const location = useLocation();

  /* ---------------------------------------------------------------------
   * Expand any parent section if its child route matches the current path
   * -------------------------------------------------------------------*/
  useEffect(() => {
    const currentPath = location.pathname;
    const newExpandedSections = { ...expandedSections };

    navigationData.forEach(section => {
      if (section.children) {
        const hasActiveChild = checkHasActiveChild(section.children, currentPath);
        if (hasActiveChild) newExpandedSections[section.key] = true;
      }
    });

    setExpandedSections(newExpandedSections);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const checkHasActiveChild = (items, currentPath) =>
    items.some(item => {
      if (item.path === currentPath) return true;
      if (item.children) return checkHasActiveChild(item.children, currentPath);
      return false;
    });

  const toggleSection = sectionKey =>
    setExpandedSections(prev => ({ ...prev, [sectionKey]: !prev[sectionKey] }));

  const handleNavClick = path => navigate(path);

  const isActive = path => location.pathname === path;

  const handleLogoutClick = () => {
    onLogout();
    navigate('/login');
  };

  /* ---------------------------------------------------------------------
   * Navigation data with short labels
   * -------------------------------------------------------------------*/
  const navigationData = [
    {
      key: 'fuel',
      title: 'Fuel',
      icon: Fuel,
      children: [
        { label: 'Theft', name: 'Theft', icon: Shield, path: '/fuel/theft' },
        { label: 'Consumption', name: 'Consumption', icon: Fuel, path: '/fuel/consumption' },
        { label: 'Norms vs Cons.', name: 'Norms Vs Consumption', icon: BarChart3, path: '/fuel/norms-vs-consumption' },
        // { label: 'Fuel Debit', name: 'Fuel Debit', icon: DollarSign, path: '/fuel/fuel-debit' },
        // { label: 'Excess Fuel (Own)', name: 'Excess Fuel Consumed in Own Equipment', icon: Fuel, path: '/fuel/excess-fuel' },
        { label: 'Fuel Issue', name: 'Fuel Issue', icon: Fuel, path: '/fuel/fuel-issue' },
        { label: 'Fuel Level', name: 'Fuel Level in the Tank', icon: Fuel, path: '/fuel/fuel-level' },
        // { label: 'Hire vs Own', name: 'Hire Vs Own Comparison(For Same Kind of Equipment)', icon: BarChart3, path: '/fuel/hire-vs-own' },
        { label: 'FDMS', name: 'FDMS', icon: BarChart3, path: '/fuel/fdms' }
      ]
    },
    {
      key: 'utilization',
      title: 'Utilization',
      icon: Activity,
      children: [
        { label: 'Util vs Avail.', name: 'Utilization Vs. Availability', icon: Activity, path: '/utilization/vs-availability' },
        { label: 'Daily Logs', name: 'Daily Log details for Own & Hire Equipment', icon: FileText, path: '/utilization/daily-log' },
        { label: 'Idle Reason', name: 'Reason for Idle', icon: Clock, path: '/utilization/idle-reason' },
        { label: 'Hire vs Own', name: 'Hire Vs Own Comparison', icon: BarChart3, path: '/utilization/hire-vs-own' },
        { label: 'Surplus', name: 'Surplus', icon: BarChart3, path: '/utilization/surplus' },
        { label: 'Reports', name: 'Utilisation Reports for requested periods for Own and Hire Equipment', icon: FileText, path: '/utilization/reports' }
      ]
    },
    {
      key: 'hire-pm',
      title: 'Hire P&M',
      icon: Truck,
      children: [
        { label: 'Charge Reports', name: 'Hire charges Reports', icon: DollarSign, path: '/hire-pm/charges-reports' },
        { label: 'Debit', name: 'Debit (For Excess Fuel, Breakdown and any other reasons)', icon: DollarSign, path: '/hire-pm/debit' },
        { label: 'Hire Process', name: 'Online Process for Hiring (Offer to Workorder to Billing)', icon: FileText, path: '/hire-pm/online-process' },
        { label: 'Billing Reports', name: 'Billing Reports', icon: FileText, path: '/hire-pm/billing-reports' },
        { label: 'Charges vs Prod.', name: 'Hire charges Vs. Production', icon: BarChart3, path: '/hire-pm/charges-vs-production' }
      ]
    },
    {
      key: 'spares',
      title: 'Spares',
      icon: SettingsIcon,
      children: [
        { label: 'Availability', name: 'Availability Reports', icon: FileText, path: '/spares/availability' },
        { label: 'Life Monitor', name: 'Spares Life Monitoring', icon: Clock, path: '/spares/life-monitoring' },
        { label: 'Stock Monitor', name: 'Stock Monitoring', icon: BarChart3, path: '/spares/stock-monitoring' },
        { label: 'Surplus Stock', name: 'Online Surplus Stock', icon: BarChart3, path: '/spares/surplus-stock' },
        { label: 'Consumption', name: 'Spares Consumption', icon: BarChart3, path: '/spares/consumption' },
        { label: 'FOC Monitor', name: 'FOC Spares Monitoring', icon: BarChart3, path: '/spares/foc-monitoring' },
        { label: 'Reports/Alerts', name: 'Reports & Alerts', icon: FileText, path: '/spares/reports-alerts' }
      ]
    },
    {
      key: 'manpower',
      title: 'Manpower',
      icon: Users,
      children: [
        { label: 'Men vs Mach.', name: 'Men Vs Machinery', icon: BarChart3, path: '/manpower/men-vs-machinery' },
        { label: 'Attendance', name: 'Online Attendance', icon: Users, path: '/manpower/attendance' },
        { label: 'Behaviour', name: 'Behavioural Reports and Alerts', icon: FileText, path: '/manpower/behavioural-reports' },
        { label: 'Transfer', name: 'Transfer', icon: Users, path: '/manpower/transfer' },
        { label: 'Crew Data', name: 'Operating Crew Data', icon: Users, path: '/manpower/crew-data' }
      ]
    },
    {
      key: 'maintenance',
      title: 'Maintenance',
      icon: Wrench,
      children: [
        { label: 'Daily', name: 'Daily Maintenance', icon: Wrench, path: '/maintenance/daily' },
        { label: 'Breakdown', name: 'Breakdown Maintenance', icon: AlertTriangle, path: '/maintenance/breakdown' },
        { label: 'Periodical', name: 'Periodical Maintenance', icon: Clock, path: '/maintenance/periodical' },
        { label: 'Alerts', name: 'Alerts', icon: AlertTriangle, path: '/maintenance/alerts' },
        { label: 'Reports', name: 'Reports', icon: FileText, path: '/maintenance/reports' }
      ]
    },
    {
      key: 'equipment-health',
      title: 'Equipment Health Alerts',
      icon: AlertTriangle,
      children: [
        { label: 'Engine', name: 'Engine', icon: AlertTriangle, path: '/equipment-health/engine' },
        { label: 'Hydraulic', name: 'Hydraulic', icon: AlertTriangle, path: '/equipment-health/hydraulic' },
        { label: 'Transmission', name: 'Transmission', icon: AlertTriangle, path: '/equipment-health/transmission' },
        { label: 'Others', name: 'Others', icon: AlertTriangle, path: '/equipment-health/others' }
      ]
    },
    {
      key: 'other-kras',
      title: 'Other P&M KRAs',
      icon: BarChart3,
      children: [
        { label: 'Deployment', name: 'Deployment', icon: BarChart3, path: '/other-kras/deployment' },
        { label: 'RTA', name: 'RTA', icon: FileText, path: '/other-kras/rta' },
        { label: 'Insurance', name: 'Insurance', icon: Shield, path: '/other-kras/insurance' },
        { label: 'Productivity', name: 'Productivity', icon: BarChart3, path: '/other-kras/productivity' },
        { label: 'AMG Cost', name: 'AMG Cost', icon: DollarSign, path: '/other-kras/amg-cost' },
        { label: 'GPS', name: 'GPS', icon: MapPin, path: '/other-kras/gps' },
        { label: 'Masters', name: 'P&M Masters', icon: FileText, path: '/other-kras/masters' },
        { label: 'Reports Upload', name: 'Physical Reports Upload', icon: FileText, path: '/other-kras/reports-upload' }
      ]
    }
  ];

  /* ---------------------------------------------------------------------
   * Render helpers
   * -------------------------------------------------------------------*/
  const renderNestedItems = (items, level = 0) =>
    items.map((item, idx) => {
      const ItemIcon = item.icon;
      const paddingLeft = level * 16 + 16;
      const itemIsActive = item.path ? isActive(item.path) : false;
      const isExpanded = expandedSections[item.key];

      // Branch: has further children (collapsible)
      if (item.children) {
        return (
          <div key={item.key || idx}>
            <div
              onClick={() => toggleSection(item.key)}
              className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors group select-none"
              style={{ paddingLeft }}
            >
              <div className="flex items-center space-x-3">
                <ItemIcon className="w-4 h-4 text-slate-400 group-hover:text-white" />
                <span className="text-sm text-slate-400 group-hover:text-slate-200">
                  {item.label || item.name}
                </span>
              </div>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-white" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-white" />
              )}
            </div>
            {isExpanded && <div className="mt-1 space-y-1">{renderNestedItems(item.children, level + 1)}</div>}
          </div>
        );
      }

      // Leaf item
      return (
        <div
          key={idx}
          onClick={() => handleNavClick(item.path)}
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group cursor-pointer ${
            itemIsActive
              ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-300'
          }`}
          style={{ paddingLeft }}
        >
          <ItemIcon className={`w-4 h-4 ${itemIsActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`} />
          <span className={`text-sm ${itemIsActive ? 'text-white font-medium' : 'text-slate-400 group-hover:text-slate-200'}`}>
            {item.label || item.name}
          </span>
        </div>
      );
    });

  /* ---------------------------------------------------------------------
   * JSX
   * -------------------------------------------------------------------*/
  return (
    <div className="w-64 h-screen bg-slate-900 text-white flex flex-col">
      {/* Hide scrollbar */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Logo */}
      <header className="p-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <img src={logo} alt="Megha Logo" className="w-25 h-8 bg-white" />
          <h1 className="text-lg font-semibold">Megha Dashboard</h1>
        </div>
      </header>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto scrollbar-hide">
        <ul className="space-y-1 px-3">
          {navigationData.map(section => {
            const IconComponent = section.icon;
            const isExpanded = expandedSections[section.key];
            const sectionIsActive = section.path ? isActive(section.path) : false;

            return (
              <li key={section.key} className="mb-2">
                {section.children ? (
                  <>
                    <div
                      onClick={() => toggleSection(section.key)}
                      className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors group select-none"
                    >
                      <div className="flex items-center space-x-3">
                        <IconComponent className="w-5 h-5 text-slate-400 group-hover:text-white" />
                        <span className="text-sm font-medium text-slate-300 group-hover:text-white">
                          {section.label || section.title}
                        </span>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-white" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-white" />
                      )}
                    </div>

                    {isExpanded && <div className="ml-4 mt-1 space-y-1">{renderNestedItems(section.children)}</div>}
                  </>
                ) : (
                  <div
                    onClick={() => handleNavClick(section.path)}
                    className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group cursor-pointer ${
                      sectionIsActive
                        ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-300'
                    }`}
                  >
                    <IconComponent className={`w-5 h-5 ${sectionIsActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                    <span className={`text-sm font-medium ${sectionIsActive ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                      {section.label || section.title}
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Help Desk & Settings */}
      <footer className="p-2 border-t border-slate-700">
        {[
          { path: '/help-desk', label: 'Help Desk', Icon: HelpCircle },
          { path: '/settings', label: 'Settings', Icon: SettingsIcon }
        ].map(({ path, label, Icon }) => (
          <div
            key={path}
            onClick={() => handleNavClick(path)}
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group cursor-pointer ${
              isActive(path)
                ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white'
                : 'text-slate-400 hover:bg-gradient-to-r from-yellow-400 to-orange-500 hover:text-white'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive(path) ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
            <span className={`text-sm font-medium ${isActive(path) ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>{label}</span>
          </div>
        ))}

        {/* Logout */}
        <div
          onClick={handleLogoutClick}
          className="mt-4 flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-red-600 cursor-pointer transition-colors group"
        >
          <LogOut className="w-5 h-5 text-slate-400 group-hover:text-white" />
          <span className="text-sm font-medium text-slate-300 group-hover:text-white">Logout</span>
        </div>
      </footer>
    </div>
  );
};

export default Sidebar;
