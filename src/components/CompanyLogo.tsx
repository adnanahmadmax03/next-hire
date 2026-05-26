import React from "react";

interface CompanyLogoProps {
  id?: string;
  name: string;
  className?: string;
}

const colors = [
  "#2563EB",
  "#DC2626",
  "#059669",
  "#7C3AED",
  "#EA580C",
  "#0891B2",
];

export function CompanyLogo({
  name,
  className = "w-full h-full",
}: CompanyLogoProps) {
  const firstLetter = name?.charAt(0)?.toUpperCase() || "?";

  const colorIndex = name.length % colors.length;
  const bgColor = colors[colorIndex];

  return (
    <div
      className={`flex items-center justify-center rounded-xl text-white font-bold ${className}`}
      style={{
        backgroundColor: bgColor,
        width: "100%",
        height: "100%",
        fontSize: "24px",
      }}
    >
      {firstLetter}
    </div>
  );
}