// src/components/Navbar.jsx (or wherever your Navbar lives)
import React, { useEffect, useState } from 'react';
import { Bell, User } from 'lucide-react';

const Navbar = () => {
  // Pull name from localStorage (set during login via ApiService.login)
  const [userName, setUserName] = useState(() =>
    localStorage.getItem('userName') ||
    localStorage.getItem('userId') ||
    'User'
  );

  // If userName/userId changes in storage (e.g., re-login), update UI
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'userName' || e.key === 'userId') {
        setUserName(
          localStorage.getItem('userName') ||
          localStorage.getItem('userId') ||
          'User'
        );
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const initials =
    userName && typeof userName === 'string'
      ? userName.trim().slice(0, 1).toUpperCase()
      : 'U';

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

        {/* Right Side - Notifications and Profile (search bar removed) */}
        <div className="flex items-center space-x-4">
          {/* Notification Bell */}
          {/* <div className="relative">
            <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
              2
            </span>
          </div> */}

          {/* Profile Section */}
          <div className="flex items-center space-x-3 pl-4 border-l border-gray-300">
            <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center">
              {/* Prefer an initial; fallback to icon */}
              <span className="text-white font-semibold text-sm">
                {initials || <User className="w-5 h-5 text-white" />}
              </span>
            </div>

            <div className="flex flex-col">
              {/* Show the logged-in user's name ONLY */}
              <span className="text-sm font-medium text-gray-800">{userName}</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;