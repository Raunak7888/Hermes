import React from "react";

interface HermesLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

export const HermesLogo = ({ size = 22, ...props }: HermesLogoProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" {...props}>
    <rect width="24" height="24" rx="6" fill="#111" />
    <path
      d="M6 6h10M9 12h10M6 18h10"
      stroke="url(#hg)"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <defs>
      <linearGradient id="hg" x1="6" y1="6" x2="20" y2="20" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0070f3" />
        <stop offset="0.5" stopColor="#7928ca" />
        <stop offset="1" stopColor="#ff0080" />
      </linearGradient>
    </defs>
  </svg>
);