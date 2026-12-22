/** Drawn scenes for the services that have no photography yet. Swap for photos when they arrive. */

export function DesertScene({ label, className }: { label: string; className?: string }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className={className}
    >
      <defs>
        <linearGradient id="desert-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fc9cf" />
          <stop offset="0.55" stopColor="#fbe3b6" />
          <stop offset="1" stopColor="#f7b977" />
        </linearGradient>
        <linearGradient id="desert-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e2904c" />
          <stop offset="1" stopColor="#b8492e" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#desert-sky)" />
      <circle cx="560" cy="235" r="78" fill="#fff3d3" />
      <circle cx="560" cy="235" r="112" fill="#fff3d3" opacity="0.35" />
      <path d="M0 330C120 270 210 300 330 340S600 260 800 320V600H0Z" fill="#f3bf74" />
      <path d="M330 340C420 300 520 285 610 292C560 330 520 380 505 430L330 420Z" fill="#e8a557" />
      <path d="M0 400C150 330 260 380 400 420S680 380 800 400V600H0Z" fill="#e9a254" />
      {/* Berber tent */}
      <g>
        <path d="M118 446L236 352L372 446Z" fill="#7d2f1d" />
        <path d="M236 352L372 446H270Z" fill="#5f2215" />
        <path d="M205 446L236 384L268 446Z" fill="#f6c667" />
        <path d="M160 412L236 352L318 409" fill="none" stroke="#f3b63f" strokeWidth="5" />
        <path d="M118 446L78 462M372 446L414 462" stroke="#5f2215" strokeWidth="3" />
      </g>
      {/* Date palms */}
      {[
        [648, 268, 1],
        [712, 318, 0.75],
      ].map(([x, y, scale]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          <path d="M-5 0C-12 60-8 120-14 180H12C6 120 4 60 6 0Z" fill="#7a4a24" />
          <g fill="none" stroke="#1b6f66" strokeWidth="11" strokeLinecap="round">
            <path d="M0 0C-26-34-62-34-88 4M0 0C-34-14-62 6-72 44M0 0C26-34 62-34 88 4M0 0C34-14 62 6 72 44M0 0C-6-38-28-58-54-62M0 0C6-38 28-58 54-62" />
          </g>
          <circle cy="10" r="9" fill="#b8492e" />
        </g>
      ))}
      <path d="M0 500C170 420 330 470 470 500S690 470 800 440V600H0Z" fill="url(#desert-front)" />
      <path
        d="M60 545C200 490 340 520 480 552M250 590C380 545 520 560 700 520"
        fill="none"
        stroke="#f3bf74"
        strokeWidth="3"
        opacity="0.55"
      />
    </svg>
  );
}

export function MaintenanceScene({ label, className }: { label: string; className?: string }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className={className}
    >
      <defs>
        <pattern id="repair-tiles" width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill="#fffaf0" />
          <path d="M0 0H80V80H0Z" fill="none" stroke="#eadcc0" strokeWidth="3" />
          <path d="M40 18L62 40L40 62L18 40Z" fill="#cfe5de" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#fbeed2" />
      <rect y="150" width="800" height="300" fill="url(#repair-tiles)" />
      <rect y="138" width="800" height="14" fill="#1b6f66" />
      {/* Hanging lamp */}
      <path d="M170 0V62" stroke="#2c2119" strokeWidth="5" />
      <path d="M110 128C112 84 140 62 170 62S228 84 230 128Z" fill="#b8492e" />
      <circle cx="170" cy="134" r="20" fill="#f3b63f" />
      <path d="M100 160L30 420H310L240 160Z" fill="#f3b63f" opacity="0.18" />
      {/* Copper pipe, tap and basin */}
      <path
        d="M800 215H610Q575 215 575 250V292"
        fill="none"
        stroke="#c9743f"
        strokeWidth="26"
        strokeLinecap="butt"
      />
      <rect x="654" y="196" width="24" height="38" rx="5" fill="#8a4a22" />
      <path d="M575 262H510Q480 262 480 294V312" fill="none" stroke="#c9743f" strokeWidth="22" />
      <rect x="560" y="240" width="30" height="44" rx="6" fill="#8a4a22" />
      <path d="M480 326V372" stroke="#5fb3b8" strokeWidth="9" strokeLinecap="round" />
      <path d="M390 384H660C656 442 622 470 525 470S394 442 390 384Z" fill="#ffffff" />
      <path d="M380 376H670" stroke="#d8c7a4" strokeWidth="16" strokeLinecap="round" />
      {/* Worktop and toolbox */}
      <rect y="450" width="800" height="26" fill="#a5642f" />
      <rect y="476" width="800" height="124" fill="#8a4f24" />
      <path
        d="M128 330V300Q128 286 142 286H238Q252 286 252 300V330"
        fill="none"
        stroke="#2c2119"
        strokeWidth="12"
      />
      <rect x="70" y="330" width="240" height="120" rx="12" fill="#1b6f66" />
      <rect x="70" y="330" width="240" height="38" rx="12" fill="#14564f" />
      <rect x="172" y="356" width="36" height="26" rx="5" fill="#f3b63f" />
      {/* Wrench and screwdriver on the wall */}
      <g transform="translate(330 190) rotate(18)">
        <rect x="-9" y="30" width="18" height="108" rx="8" fill="#6d7a80" />
        <path d="M-26 0A26 26 0 0 0 0 44A26 26 0 0 0 26 0L10 14H-10Z" fill="#6d7a80" />
      </g>
      <g transform="translate(400 196) rotate(-12)">
        <rect x="-10" width="20" height="58" rx="9" fill="#b8492e" />
        <rect x="-4" y="58" width="8" height="62" fill="#6d7a80" />
      </g>
    </svg>
  );
}
