import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaRegBell,
  FaUserCircle,
  FaSearch,
  FaSignOutAlt,
  FaChevronDown,
  FaUser,
} from "react-icons/fa";

export default function Topbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // 🔐 AUTH DATA (from login)
  const role = localStorage.getItem("role");
  const username = localStorage.getItem("username") || "User";

  // 🧠 Dynamic page title
  const pageTitleMap = {
    "/dashboard": "Dashboard",
    "/users": "Users",
    "/farms": "Farms",
    "/farm-profiles": "Farm Profiles",
    "/crops": "Crops",
    "/locations": "Locations",
  };

  const title = pageTitleMap[location.pathname] || "Dashboard";

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="flex items-center justify-between h-16 px-6 lg:px-10">

        {/* LEFT */}
        <h1 className="text-lg font-semibold text-gray-700">
          {title}
        </h1>

        {/* CENTER */}
        <div className="hidden md:flex items-center bg-gray-100 rounded-md px-3 py-2 w-[360px]">
          <FaSearch className="text-gray-400 mr-3 text-sm" />
          <input
            type="text"
            placeholder="Search farms, crops, users..."
            className="bg-transparent outline-none text-sm w-full placeholder-gray-400"
          />
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-5">

          {/* Notifications */}
          <button className="relative p-2 rounded-full hover:bg-gray-100">
            <FaRegBell className="text-gray-600 text-lg" />
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] h-4 w-4 rounded-full flex items-center justify-center">
              3
            </span>
          </button>

          <div className="h-6 w-px bg-gray-200" />

          {/* USER DROPDOWN */}
          <div className="relative">
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-2 hover:bg-gray-100 px-2 py-1 rounded-md"
            >
              <FaUserCircle className="text-gray-600 text-2xl" />
              <div className="hidden sm:flex flex-col leading-tight text-left">
                <span className="text-sm font-semibold text-gray-800">
                  {username}
                </span>
                <span className="text-xs text-gray-500">
                  {role}
                </span>
              </div>
              <FaChevronDown className="text-xs text-gray-500" />
            </button>

            {open && (
              <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg border rounded-md z-50">
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate("/profile");
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100"
                >
                  <FaUser /> Profile
                </button>

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
