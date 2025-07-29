import React from 'react';
import { Search, Bell, User } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="bg-gray-100 border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left Side - Title and Production */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-semibold text-gray-800">SuperAdmin Dashboard</h1>
            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
              Production
            </span>
          </div>
        </div>

        {/* Center - Search Bar */}
        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search stations, zones, personnel..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-sm"
            />
          </div>
        </div>

        {/* Right Side - Notifications and Profile */}
        <div className="flex items-center space-x-4">
          {/* Notification Bell */}
          <div className="relative">
            <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            {/* Notification Badge */}
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
              2
            </span>
          </div>

          {/* Profile Section */}
          <div className="flex items-center space-x-3 pl-4 border-l border-gray-300">
            {/* Profile Image */}
            <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            
            {/* User Info */}
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-800">PurviewX</span>
              <span className="text-xs text-gray-500">Super Admin</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;