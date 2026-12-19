import type { SVGProps } from "react";

/** Ubuntu's Circle of Friends from svgl, in its orange. */
export const UbuntuLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 100 100"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <circle cx="50" cy="50" fill="#f47421" r="45" />
    <circle
      cx="50"
      cy="50"
      fill="none"
      r="21.8"
      stroke="#fff"
      strokeWidth="8.6"
    />
    {[0, 120, 240].map((angle) => (
      <g key={angle} transform={`rotate(${angle} 50 50)`}>
        <circle cx="19.4" cy="50" fill="#f47421" r="8.4" />
        <path d="M67 50h10" stroke="#f47421" strokeWidth="3.2" />
        <circle cx="19.4" cy="50" fill="#fff" r="6" />
      </g>
    ))}
  </svg>
);
