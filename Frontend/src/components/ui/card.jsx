import React from "react";

export const Card = ({ children, className = "", ...props }) => (
  <div className={`bg-white shadow-md rounded-lg p-4 transition-all hover:shadow-lg hover:scale-105 ${className}`} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ children }) => <div className="mb-2">{children}</div>;
export const CardTitle = ({ children }) => <h3 className="text-xl font-semibold">{children}</h3>;
export const CardDescription = ({ children }) => <p className="text-gray-600">{children}</p>;
export const CardContent = ({ children }) => <div>{children}</div>;
