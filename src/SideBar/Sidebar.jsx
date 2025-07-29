import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  LayoutDashboard, 
  Globe,
  Building2,
  Monitor,
  Users,
  LogOut,
  BarChart3,
  Car,
  Clock,
  Package,
  Router,
  TrendingUp,
  Eye,
  Shield,
  Activity,
  Camera,
  Bell,
  CheckCircle,
  Timer,
  UserCheck,
  Settings,
  User,
  Truck,
  Wrench,
  Server,
  AlertCircle,
  AlarmCheck,
  HelpCircle,
  MapPin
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

  const navigationData = [
    {
      key: 'dashboard',
      title: 'Dashboard',
      icon: LayoutDashboard,
      children: [
        { name: 'System Overview', icon: BarChart3, path: '/dashboard/overview' },
        { name: 'Vehicle Dashboard', icon: Car, path: '/dashboard/vehicle' },
        { name: 'Turnaround Time Dashboard', icon: Clock, path: '/dashboard/turnaroundtime' },
        { name: 'Loadout Tracking', icon: Package, path: '/dashboard/loadouttracking' },
        { name: 'Device Dashboard', icon: Router, path: '/dashboard/device' },
        { name: 'Station Performance', icon: TrendingUp, path: '/dashboard/stationperformance' }
      ]
    },
    {
      key: 'digital-twin',
      title: 'Digital Twin',
      icon: Globe,
      children: [
        { name: 'Site Layout Digital Twin', icon: Eye, path: '/digitaltwin/sitetwin' },
        { name: '3D Digital Twin', icon: Building2, path: '/digitaltwin/3dtwin' }
      ]
    },
    {
      key: 'station-overview',
      title: 'Station Performance',
      icon: Building2,
      children: [
        { name: 'Station Overview', icon: Building2, path: '/station/stationoverview' },
        { name: 'Performance Matrix', icon: BarChart3, path: '/station/performancematrix' },
        { name: 'Incidents', icon: Shield, path: '/station/incidents' },
        { name: 'Personnel Efficiency', icon: Activity, path: '/station/StationPersonnelEfficiency' },
        { name: 'Vehicle ThroughPut', icon: Activity, path: '/station/vehiclethroughput' },
        { name: 'Turnaround Time', icon: Activity, path: '/station/turnaroundtime' }
      ]
    },
    {
      key: 'monitoring',
      title: 'Monitoring',
      icon: Monitor,
      children: [
        { name: 'Live Dashboard', icon: Activity, path: '/monitoring/livedashboard' },
        { name: 'Detection', icon: Eye, path: '/monitoring/detection' },
        { name: 'Events Logs & Alerts', icon: Bell, path: '/monitoring/eventslog-alerts' },
        { name: 'Live Camera Feed', icon: Camera, path: '/monitoring/livecamera' },
        { name: 'Safety Compliance', icon: CheckCircle, path: '/monitoring/safetycompliance' },
        { name: 'SLA Monitoring', icon: Timer, path: '/monitoring/sla' }
      ]
    },
    {
      key: 'user-management',
      title: 'User Management',
      icon: Users,
      children: [
        { name: 'Associates', icon: User, path: '/management/associates' },
        { name: 'Traffic Controllers', icon: UserCheck, path: '/management/trafficcontrollers' },
        { name: 'Delivery Associates', icon: UserCheck, path: '/management/deliveryassociates' },
        { name: 'Users', icon: Users, path: '/management/users' },
        { name: 'Roles', icon: Settings, path: '/management/roles' }
      ]
    },
    {
      key: 'master-data',
      title: 'Master Data',
      icon: Users,
      children: [
        {
          key: 'delivery-site',
          name: 'Delivery & Site',
          icon: Building2,
          children: [
            { name: 'Delivery Stations', icon: User, path: '/delivery-site/deliverystations' },
            { name: 'Building Types', icon: User, path: '/delivery-site/buildingtypes' },
            { name: 'Site Layout', icon: UserCheck, path: '/delivery-site/sitelayout' },
            { name: 'Launch Pads', icon: Users, path: '/delivery-site/launchpads' },
            { name: 'Parking Spots', icon: Settings, path: '/delivery-site/parkingspots' },
            { name: 'Traffic Signals', icon: Settings, path: '/delivery-site/trafficsignals' }
          ]
        },
        {
          key: 'vehicles-routes',
          name: 'Vehicles & Routes',
          icon: Truck,
          children: [
            { name: 'Vehicles', icon: Car, path: '/vehicles-routes/vehicles' },
            { name: 'Dispatch Waves', icon: Clock, path: '/vehicles-routes/dispatch-waves' }
          ]
        },
        {
          key: 'equipment',
          name: 'Equipment',
          icon: Wrench,
          children: [
            { name: 'Devices', icon: Router, path: '/equipment/devices' },
            { name: 'Camera Units', icon: Camera, path: '/equipment/cameraunits' },
            { name: 'PA Speakers', icon: Bell, path: '/equipment/paspeakers' },
            { name: 'Sensors', icon: Activity, path: '/equipment/sensors' },
            { name: 'Display Units', icon: Monitor, path: '/equipment/displayunits' },
            { name: 'Edge Servers', icon: Server, path: '/equipment/edgeservers' }
          ]
        },
        {
          key: 'events-alerts',
          name: 'Events & Alerts',
          icon: Bell,
          children: [
            { name: 'Events', icon: AlertCircle, path: '/events' },
            { name: 'Alerts', icon: AlarmCheck, path: '/alerts' }
          ]
        }
      ]
    },
    {
      key: 'facility-areas',
      title: 'Facility Areas',
      icon: MapPin,
      path: '/facilityareas'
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
              ? 'bg-blue-600 text-white' 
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
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-lg font-semibold">LaunchPad</h1>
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
                        ? 'bg-blue-600 text-white' 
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
              ? 'bg-blue-600 text-white' 
              : 'text-slate-400 hover:bg-blue-600 hover:text-white'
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
              ? 'bg-blue-600 text-white' 
              : 'text-slate-400 hover:bg-blue-600 hover:text-white'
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

      {/* Logout */}
      <div className="p-4 border-t border-slate-700">
        <div 
          onClick={handleLogoutClick}
          className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-red-600 cursor-pointer transition-colors group"
        >
          <LogOut className="w-5 h-5 text-slate-400 group-hover:text-white" />
          <span className="text-sm font-medium text-slate-300 group-hover:text-white">Logout</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;