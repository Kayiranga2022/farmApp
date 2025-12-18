import React from "react";

export default function Footer() {
  return (
    // Fixed height, subtle border, gray background
    <footer className="border-t border-gray-200 bg-gray-100 text-gray-500 text-sm h-12">
      <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center h-full">
        <span className="text-xs sm:text-sm">
          © {new Date().getFullYear()} AgriManage. All rights reserved.
        </span>

        <span className="text-gray-400 text-xs sm:text-sm italic">
          Farm Management System
        </span>
      </div>
    </footer>
  );
}