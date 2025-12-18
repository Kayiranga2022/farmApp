import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUsers,
  FaSeedling,
  FaMapMarkedAlt,
  FaThList,
  FaChevronDown,
  FaClipboardList,
  FaSearch,
  FaSignOutAlt,
} from "react-icons/fa";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [expandedMenu, setExpandedMenu] = useState(null);
  const [search, setSearch] = useState("");

  // 🔐 AUTH STATE
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // ❌ Do not render sidebar if not logged in
  if (!token) return null;

  // 🚪 LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  // 📌 MENU CONFIG WITH ROLES
  const menuItems = [
    {
      title: "Dashboard",
      icon: <FaTachometerAlt />,
      path: "/dashboard",
      roles: ["ADMIN", "FARMER"],
    },
    {
      title: "Users",
      icon: <FaUsers />,
      path: "/users",
      roles: ["ADMIN"],
    },
    {
      title: "Farms",
      icon: <FaSeedling />,
      roles: ["ADMIN", "FARMER"],
      subMenu: [
        { title: "All Farms", path: "/farms", roles: ["ADMIN", "FARMER"] },
        { title: "Farm Profiles", path: "/farm-profiles", roles: ["ADMIN", "FARMER"] },
      ],
    },
    {
      title: "Crops",
      icon: <FaThList />,
      path: "/crops",
      roles: ["ADMIN", "FARMER"],
    },
    {
      title: "Locations",
      icon: <FaMapMarkedAlt />,
      path: "/locations",
      roles: ["ADMIN"],
    },
    {
      title: "Transactions",
      icon: <FaClipboardList />,
      path: "/transactions",
      roles: ["ADMIN"],
    },
  ];

  // 🔍 FILTER BY ROLE + SEARCH
  const filteredMenu = menuItems
    .filter((item) => item.roles.includes(role))
    .filter(
      (item) =>
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.subMenu?.some((sub) =>
          sub.title.toLowerCase().includes(search.toLowerCase())
        )
    )
    .map((item) => ({
      ...item,
      subMenu: item.subMenu?.filter((sub) => sub.roles.includes(role)),
    }));

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col border-r border-gray-800">
      {/* BRAND */}
      <div className="px-6 py-5 border-b border-gray-800">
        <h2 className="text-xl font-bold text-green-400">AgriManage</h2>
        <p className="text-xs text-gray-400">
          Farm Management System ({role})
        </p>
      </div>

      {/* SEARCH */}
      <div className="p-4">
        <div className="relative">
          <FaSearch className="absolute left-3 top-3 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search menu..."
            className="w-full bg-gray-800 text-sm text-gray-200 pl-9 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* MENU */}
      <nav className="flex-1 overflow-y-auto px-2 space-y-1">
        {filteredMenu.map((item, idx) => {
          const isActive = location.pathname === item.path;

          // SIMPLE LINK
          if (item.path && !item.subMenu) {
            return (
              <Link
                key={idx}
                to={item.path}
                className={`w-full flex items-center px-4 py-2 rounded-md text-sm transition ${
                  isActive
                    ? "bg-green-600 text-white"
                    : "text-gray-300 hover:bg-gray-800"
                }`}
              >
                <span className="text-lg mr-3">{item.icon}</span>
                {item.title}
              </Link>
            );
          }

          // SUBMENU
          return (
            <div key={idx}>
              <button
                onClick={() =>
                  setExpandedMenu(expandedMenu === idx ? null : idx)
                }
                className="w-full flex items-center justify-between px-4 py-2 rounded-md text-sm text-gray-300 hover:bg-gray-800 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.title}</span>
                </div>
                <FaChevronDown
                  className={`text-xs transition-transform ${
                    expandedMenu === idx ? "rotate-180" : ""
                  }`}
                />
              </button>

              {expandedMenu === idx && (
                <div className="ml-8 mt-1 space-y-1">
                  {item.subMenu.map((sub, subIdx) => (
                    <Link
                      key={subIdx}
                      to={sub.path}
                      className={`block px-3 py-1.5 text-sm rounded-md transition ${
                        location.pathname === sub.path
                          ? "bg-gray-800 text-green-400 font-medium"
                          : "text-gray-400 hover:bg-gray-800 hover:text-white"
                      }`}
                    >
                      {sub.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* LOGOUT */}
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 text-sm bg-red-600 hover:bg-red-700 py-2 rounded-md transition"
        >
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </aside>
  );
}
