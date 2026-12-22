import * as React from "react";

/** A strip of eight-pointed zellige stars, the tile pattern of a Moroccan courtyard. */
export function ZelligeDivider() {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg aria-hidden="true" className="block h-10 w-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={id} width="80" height="40" patternUnits="userSpaceOnUse">
          <rect width="80" height="40" fill="var(--secondary)" />
          <g fill="var(--lagoon)">
            <rect x="10" y="10" width="20" height="20" />
            <rect x="10" y="10" width="20" height="20" transform="rotate(45 20 20)" />
          </g>
          <circle cx="20" cy="20" r="4.5" fill="var(--sun)" />
          <g fill="var(--clay)">
            <rect x="50" y="10" width="20" height="20" />
            <rect x="50" y="10" width="20" height="20" transform="rotate(45 60 20)" />
          </g>
          <circle cx="60" cy="20" r="4.5" fill="var(--background)" />
          <g fill="var(--sun)">
            <rect x="36" y="16" width="8" height="8" transform="rotate(45 40 20)" />
            <rect x="-4" y="16" width="8" height="8" transform="rotate(45 0 20)" />
            <rect x="76" y="16" width="8" height="8" transform="rotate(45 80 20)" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
