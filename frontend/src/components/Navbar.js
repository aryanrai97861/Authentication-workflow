import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/leads" className="text-white text-xl font-bold">
              Lead Management System
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link
              to="/leads"
              className="text-white hover:text-indigo-200 px-3 py-2 rounded-md text-sm font-medium"
            >
              Leads
            </Link>
            <Link
              to="/leads/new"
              className="bg-indigo-500 hover:bg-indigo-400 text-white px-3 py-2 rounded-md text-sm font-medium"
            >
              Add Lead
            </Link>
            
            <div className="flex items-center space-x-3">
              <span className="text-white text-sm">
                Welcome, {user?.firstName} {user?.lastName}
              </span>
              <button
                onClick={handleLogout}
                className="text-white hover:text-indigo-200 px-3 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

