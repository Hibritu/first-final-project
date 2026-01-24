import React from "react";

export const Badge = ({ children, variant = "default", className = "", ...props }) => {
  const variants = { default: "bg-gray-200 text-gray-800", secondary: "bg-blue-100 text-blue-800" };
  return (
    <span className={`px-2 py-1 rounded-full text-sm font-semibold ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};
