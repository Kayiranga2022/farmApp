import React from "react";

export default function Button({ children, onClick, className }) {
  return (
    <button
      onClick={onClick}
      // Replaced gradient with a solid primary color (green-600)
      className={`bg-green-600 text-white font-medium px-4 py-2 rounded-lg hover:bg-green-700 transition-colors shadow-md ${className}`}
    >
      {children}
    </button>
  );
}