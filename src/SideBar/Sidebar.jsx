import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Fuel, 
  Activity, 
  Users, 
  Wrench, 
  Settings, 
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

const Sidebar = ({ onLogout }) => {
  const [expandedSections, setExpandedSections] = useState({});
  const navigate = useNavigate();
  const location = useLocation();

  // Auto-expand sections when active item is inside them
  useEffect(() => {
    const currentPath = location.pathname;
    const newExpandedSections = { ...expandedSections };

    // Check if current path matches any nested item and expand parent sections
    navigationData.forEach(section => {
      if (section.children) {
        const hasActiveChild = checkHasActiveChild(section.children, currentPath);
        if (hasActiveChild) {
          newExpandedSections[section.key] = true;
        }
      }
    });

    setExpandedSections(newExpandedSections);
  }, [location.pathname]);

  const checkHasActiveChild = (items, currentPath) => {
    return items.some(item => {
      if (item.path === currentPath) {
        return true;
      }
      if (item.children) {
        return checkHasActiveChild(item.children, currentPath);
      }
      return false;
    });
  };

  const toggleSection = (sectionKey) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };

  const handleNavClick = (path) => {
    navigate(path);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleLogoutClick = () => {
    onLogout(); // update auth state in App
    navigate('/login'); // navigate to login page
  };



  const getKRAIcon = (kraName) => {
    switch (kraName.toLowerCase()) {
      case 'fuel': return Fuel;
      case 'utilization': return Activity;
      case 'hire p&m': return Truck;
      case 'spares': return Settings;
      case 'manpower': return Users;
      case 'maintenance': return Wrench;
      case 'equipment health alerts': return AlertTriangle;
      case 'other p&m kras': return BarChart3;
      default: return FileText;
    }
  };

  const getKPIIcon = (kpiName) => {
    const name = kpiName.toLowerCase();
    if (name.includes('theft')) return Shield;
    if (name.includes('consumption')) return Fuel;
    if (name.includes('utilization')) return Activity;
    if (name.includes('maintenance')) return Wrench;
    if (name.includes('time') || name.includes('hours')) return Clock;
    if (name.includes('cost') || name.includes('charges')) return DollarSign;
    if (name.includes('gps') || name.includes('location')) return MapPin;
    return BarChart3;
  };

  const navigationData = [
    {
      key: 'fuel',
      title: 'Fuel',
      icon: Fuel,
      children: [
        { name: 'Theft', icon: Shield, path: '/fuel/theft' },
        { name: 'Consumption', icon: Fuel, path: '/fuel/consumption' },
        { name: 'Norms Vs Consumption', icon: BarChart3, path: '/fuel/norms-vs-consumption' },
        { name: 'Fuel Debit (For Hire Vendors and Subcontractors)', icon: DollarSign, path: '/fuel/fuel-debit' },
        { name: 'Excess Fuel Consumed in Own Equipment', icon: Fuel, path: '/fuel/excess-fuel' },
        { name: 'Fuel Issue', icon: Fuel, path: '/fuel/fuel-issue' },
        { name: 'Fuel Level in the Tank', icon: Fuel, path: '/fuel/fuel-level' },
        { name: 'Hire Vs Own Comparison(For Same Kind of Equipment)', icon: BarChart3, path: '/fuel/hire-vs-own' }
      ]
    },
    {
      key: 'utilization',
      title: 'Utilization',
      icon: Activity,
      children: [
        { name: 'Utilization Vs. Availability', icon: Activity, path: '/utilization/vs-availability' },
        { name: 'Daily Log details for Own & Hire Equipment', icon: FileText, path: '/utilization/daily-log' },
        { name: 'Reason for Idle', icon: Clock, path: '/utilization/idle-reason' },
        { name: 'Hire Vs Own Comparison', icon: BarChart3, path: '/utilization/hire-vs-own' },
        { name: 'Surplus', icon: BarChart3, path: '/utilization/surplus' },
        { name: 'Utilisation Reports for requested periods for Own and Hire Equipment', icon: FileText, path: '/utilization/reports' }
      ]
    },
    {
      key: 'hire-pm',
      title: 'Hire P&M',
      icon: Truck,
      children: [
        { name: 'Hire charges Reports', icon: DollarSign, path: '/hire-pm/charges-reports' },
        { name: 'Debit (For Excess Fuel, Breakdown and any other reasons)', icon: DollarSign, path: '/hire-pm/debit' },
        { name: 'Online Process for Hiring (Offer to Workorder to Billing)', icon: FileText, path: '/hire-pm/online-process' },
        { name: 'Billing Reports', icon: FileText, path: '/hire-pm/billing-reports' },
        { name: 'Hire charges Vs. Production', icon: BarChart3, path: '/hire-pm/charges-vs-production' }
      ]
    },
    {
      key: 'spares',
      title: 'Spares',
      icon: Settings,
      children: [
        { name: 'Availability Reports', icon: FileText, path: '/spares/availability' },
        { name: 'Spares Life Monitoring', icon: Clock, path: '/spares/life-monitoring' },
        { name: 'Stock Monitoring', icon: BarChart3, path: '/spares/stock-monitoring' },
        { name: 'Online Surplus Stock', icon: BarChart3, path: '/spares/surplus-stock' },
        { name: 'Spares Consumption', icon: BarChart3, path: '/spares/consumption' },
        { name: 'FOC Spares Monitoring', icon: BarChart3, path: '/spares/foc-monitoring' },
        { name: 'Reports & Alerts', icon: FileText, path: '/spares/reports-alerts' }
      ]
    },
    {
      key: 'manpower',
      title: 'Manpower',
      icon: Users,
      children: [
        { name: 'Men Vs Machinery', icon: BarChart3, path: '/manpower/men-vs-machinery' },
        { name: 'Online Attendance', icon: Users, path: '/manpower/attendance' },
        { name: 'Behavioural Reports and Alerts', icon: FileText, path: '/manpower/behavioural-reports' },
        { name: 'Transfer', icon: Users, path: '/manpower/transfer' },
        { name: 'Operating Crew Data', icon: Users, path: '/manpower/crew-data' }
      ]
    },
    {
      key: 'maintenance',
      title: 'Maintenance',
      icon: Wrench,
      children: [
        { name: 'Daily Maintenance', icon: Wrench, path: '/maintenance/daily' },
        { name: 'Breakdown Maintenance', icon: AlertTriangle, path: '/maintenance/breakdown' },
        { name: 'Periodical Maintenance', icon: Clock, path: '/maintenance/periodical' },
        { name: 'Alerts', icon: AlertTriangle, path: '/maintenance/alerts' },
        { name: 'Reports', icon: FileText, path: '/maintenance/reports' }
      ]
    },
    {
      key: 'equipment-health',
      title: 'Equipment Health Alerts',
      icon: AlertTriangle,
      children: [
        { name: 'Engine', icon: AlertTriangle, path: '/equipment-health/engine' },
        { name: 'Hydraulic', icon: AlertTriangle, path: '/equipment-health/hydraulic' },
        { name: 'Transmission', icon: AlertTriangle, path: '/equipment-health/transmission' },
        { name: 'Others', icon: AlertTriangle, path: '/equipment-health/others' }
      ]
    },
    {
      key: 'other-kras',
      title: 'Other P&M KRAs',
      icon: BarChart3,
      children: [
        { name: 'Deployment', icon: BarChart3, path: '/other-kras/deployment' },
        { name: 'RTA', icon: FileText, path: '/other-kras/rta' },
        { name: 'Insurance', icon: Shield, path: '/other-kras/insurance' },
        { name: 'Productivity', icon: BarChart3, path: '/other-kras/productivity' },
        { name: 'AMG Cost', icon: DollarSign, path: '/other-kras/amg-cost' },
        { name: 'GPS', icon: MapPin, path: '/other-kras/gps' },
        { name: 'P&M Masters', icon: FileText, path: '/other-kras/masters' },
        { name: 'Physical Reports Upload', icon: FileText, path: '/other-kras/reports-upload' }
      ]
    }
  ];

  const renderNestedItems = (items, level = 0) => {
    return items.map((item, idx) => {
      const ItemIcon = item.icon;
      const isExpanded = expandedSections[item.key];
      const paddingLeft = level * 16 + 16;
      const itemIsActive = item.path ? isActive(item.path) : false;
      
      if (item.children) {
        return (
          <div key={item.key || idx}>
            <div
              onClick={() => toggleSection(item.key)}
              className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors group select-none"
              style={{ paddingLeft: `${paddingLeft}px` }}
            >
              <div className="flex items-center space-x-3">
                <ItemIcon className="w-4 h-4 text-slate-400 group-hover:text-white" />
                <span className="text-sm text-slate-400 group-hover:text-slate-200">{item.name}</span>
              </div>
              {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-white" /> : <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-white" />}
            </div>
            {isExpanded && (
              <div className="mt-1 space-y-1">
                {renderNestedItems(item.children, level + 1)}
              </div>
            )}
          </div>
        );
      }

      return (
        <div
          key={idx}
          onClick={() => handleNavClick(item.path)}
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group cursor-pointer ${
            itemIsActive 
              ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' 
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-300'
          }`}
          style={{ paddingLeft: `${paddingLeft}px` }}
        >
          <ItemIcon className={`w-4 h-4 ${
            itemIsActive 
              ? 'text-white' 
              : 'text-slate-500 group-hover:text-slate-300'
          }`} />
          <span className={`text-sm ${
            itemIsActive 
              ? 'text-white font-medium' 
              : 'text-slate-400 group-hover:text-slate-200'
          }`}>{item.name}</span>
        </div>
      );
    });
  };

  return (
    <div className="w-64 h-screen bg-slate-900 text-white flex flex-col">
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Logo Section */}
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-lg font-semibold">P&M Dashboard</h1>
        </div>
      </div>

      {/* Navigation Section */}
      <div className="flex-1 py-4 overflow-y-auto scrollbar-hide">
        <nav className="space-y-1 px-3">
          {navigationData.map((section) => {
            const IconComponent = section.icon;
            const isExpanded = expandedSections[section.key];
            const sectionIsActive = section.path ? isActive(section.path) : false;

            return (
              <div key={section.key} className="mb-2">
                {section.children ? (
                  <>
                    <div
                      onClick={() => toggleSection(section.key)}
                      className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors group select-none"
                    >
                      <div className="flex items-center space-x-3">
                        <IconComponent className="w-5 h-5 text-slate-400 group-hover:text-white" />
                        <span className="text-sm font-medium text-slate-300 group-hover:text-white">{section.title}</span>
                      </div>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-white" /> : <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-white" />}
                    </div>

                    {isExpanded && (
                      <div className="ml-4 mt-1 space-y-1">
                        {renderNestedItems(section.children)}
                      </div>
                    )}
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
                    <IconComponent className={`w-5 h-5 ${
                      sectionIsActive 
                        ? 'text-white' 
                        : 'text-slate-400 group-hover:text-white'
                    }`} />
                    <span className={`text-sm font-medium ${
                      sectionIsActive 
                        ? 'text-white' 
                        : 'text-slate-300 group-hover:text-white'
                    }`}>{section.title}</span>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Help Desk & Settings */}
      <div className="p-2 border-t border-slate-700">
        <div 
          onClick={() => handleNavClick('/help-desk')}
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group cursor-pointer ${
            isActive('/help-desk') 
              ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' 
              : 'text-slate-400 hover:bg-gradient-to-r from-yellow-400 to-orange-500 hover:text-white'
          }`}
        >
          <HelpCircle className={`w-5 h-5 ${
            isActive('/help-desk') 
              ? 'text-white' 
              : 'text-slate-400 group-hover:text-white'
          }`} />
          <span className={`text-sm font-medium ${
            isActive('/help-desk') 
              ? 'text-white' 
              : 'text-slate-300 group-hover:text-white'
          }`}>Help Desk</span>
        </div>
        <div 
          onClick={() => handleNavClick('/settings')}
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors group cursor-pointer ${
            isActive('/settings') 
              ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' 
              : 'text-slate-400 hover:bg-gradient-to-r from-yellow-400 to-orange-500 hover:text-white'
          }`}
        >
          <Settings className={`w-5 h-5 ${
            isActive('/settings') 
              ? 'text-white' 
              : 'text-slate-400 group-hover:text-white'
          }`} />
          <span className={`text-sm font-medium ${
            isActive('/settings') 
              ? 'text-white' 
              : 'text-slate-300 group-hover:text-white'
          }`}>Settings</span>
        </div>
      </div>

      {/* Footer & Logout */}
      <div className="p-4 border-t border-slate-700">
        <div 
          onClick={handleLogoutClick}
          className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-red-600 cursor-pointer transition-colors group mb-4"
        >
          <LogOut className="w-5 h-5 text-slate-400 group-hover:text-white" />
          <span className="text-sm font-medium text-slate-300 group-hover:text-white">Logout</span>
        </div>
        
        <div className="text-xs text-slate-400 text-center">
          <p>Fleet Management System</p>
          <p className="mt-1">Version 2.0</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;