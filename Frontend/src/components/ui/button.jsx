import React from "react";

export const Button = ({ children, size = "md", variant = "solid", className = "", ...props }) => {
  const baseClasses = "rounded-lg font-semibold transition-all duration-300";
  const sizeClasses = { sm: "px-3 py-1 text-sm", md: "px-4 py-2 text-base", lg: "px-6 py-3 text-lg" };
  const variantClasses = { solid: "bg-blue-600 text-white hover:bg-blue-700", outline: "border border-blue-600 text-blue-600 hover:bg-blue-50" };

  return (
    <button className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};
