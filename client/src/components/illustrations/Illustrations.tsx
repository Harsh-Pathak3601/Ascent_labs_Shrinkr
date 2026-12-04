import React from 'react';

interface IllustrationProps {
  className?: string;
}

/**
 * Soft layered Buttercream -> Wheat -> warm Amber wave hills for page backdrops.
 */
export const WarmWaveBackdrop: React.FC<IllustrationProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 1440 320"
    preserveAspectRatio="none"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M0 192C240 120 480 240 720 190C960 140 1200 70 1440 130V320H0V192Z"
      fill="#F5E2C4"
      fillOpacity="0.65"
    />
    <path
      d="M0 240C320 175 620 280 960 215C1180 172 1330 165 1440 195V320H0V240Z"
      fill="#F0D4AC"
      fillOpacity="0.55"
    />
    <path
      d="M0 278C360 230 740 310 1120 258C1280 236 1380 242 1440 256V320H0V278Z"
      fill="#E9BF8D"
      fillOpacity="0.35"
    />
  </svg>
);

/**
 * Brand logo mark: hand-drawn interlocking chain-link icon.
 */
export const ChainLogoIcon: React.FC<IllustrationProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="2" width="36" height="36" rx="11" fill="#F0DFC2" stroke="#563729" strokeWidth="2.2" />
    <path d="M16.5 23.5L23.5 16.5" stroke="#D76B36" strokeWidth="2.8" strokeLinecap="round" />
    <path
      d="M15.2 26.8C12.8 26.8 10.8 24.8 10.8 22.4C10.8 21.2 11.3 20.1 12.1 19.3L15.6 15.8C17.3 14.1 20.1 14.1 21.8 15.8"
      stroke="#563729"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path
      d="M24.8 13.2C27.2 13.2 29.2 15.2 29.2 17.6C29.2 18.8 28.7 19.9 27.9 20.7L24.4 24.2C22.7 25.9 19.9 25.9 18.2 24.2"
      stroke="#D76B36"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Oversized hand-drawn chain-link hero illustration with bold Cocoa outlines,
 * warm Paprika/Amber fills, paper plane loop, sparkles, and botanical leaves.
 */
export const HeroChainIllustration: React.FC<IllustrationProps> = ({
  className = 'w-full max-w-md',
}) => (
  <svg viewBox="0 0 480 420" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="linkWarmAmber" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F5BA7A" />
        <stop offset="100%" stopColor="#D76B36" />
      </linearGradient>
      <linearGradient id="linkButter" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFF5DF" />
        <stop offset="100%" stopColor="#F2CE9B" />
      </linearGradient>
    </defs>

    {/* Warm radial glow */}
    <circle cx="255" cy="215" r="145" fill="#F0DFC2" fillOpacity="0.65" />

    {/* Dotted loop flight path + paper plane */}
    <path
      d="M44 134C88 188 148 164 142 126C136 92 92 104 114 138C136 172 198 156 226 112"
      stroke="#563729"
      strokeWidth="2.2"
      strokeDasharray="5 6"
      strokeLinecap="round"
    />
    <g transform="translate(36, 72) rotate(-14)">
      <path
        d="M4 26L54 6L34 44L24 29L4 26Z"
        fill="#F4C794"
        stroke="#563729"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M54 6L24 29L27 41"
        stroke="#D76B36"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>

    {/* Giant Chain Link 1 (lower-left) */}
    <g transform="rotate(-42 215 235)">
      <rect
        x="118"
        y="192"
        width="174"
        height="84"
        rx="42"
        fill="url(#linkButter)"
        stroke="#563729"
        strokeWidth="5.5"
      />
      <rect
        x="146"
        y="218"
        width="118"
        height="32"
        rx="16"
        fill="#FFF8E8"
        stroke="#563729"
        strokeWidth="4.5"
      />
    </g>

    {/* Giant Chain Link 2 (upper-right) */}
    <g transform="rotate(-42 292 162)">
      <rect
        x="196"
        y="120"
        width="174"
        height="84"
        rx="42"
        fill="url(#linkWarmAmber)"
        stroke="#563729"
        strokeWidth="5.5"
      />
      <rect
        x="224"
        y="146"
        width="118"
        height="32"
        rx="16"
        fill="#FFF8E8"
        stroke="#563729"
        strokeWidth="4.5"
      />
      <path d="M230 132H318" stroke="#FFF8E8" strokeOpacity="0.65" strokeWidth="3" strokeLinecap="round" />
    </g>

    {/* Botanical plant cluster (bottom right) */}
    <g transform="translate(344, 272)">
      <path d="M40 102C40 70 40 42 40 24" stroke="#563729" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M40 102C22 76 14 54 14 38" stroke="#563729" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M40 102C60 78 68 58 72 42" stroke="#563729" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M40 46C22 44 12 28 18 14C32 16 40 30 40 46Z"
        fill="#E58B52"
        stroke="#563729"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M40 34C56 30 66 14 58 2C44 4 38 18 40 34Z"
        fill="#F4C794"
        stroke="#563729"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M44 68C64 66 78 52 74 36C58 38 46 52 44 68Z"
        fill="#D76B36"
        stroke="#563729"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M36 74C16 74 4 60 8 44C22 46 34 58 36 74Z"
        fill="#F0DFC2"
        stroke="#563729"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </g>

    {/* Sparkles & stars */}
    <path
      d="M272 56L276 66L286 70L276 74L272 84L268 74L258 70L268 66L272 56Z"
      fill="#FFF8E8"
      stroke="#563729"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M408 164L411 172L419 175L411 178L408 186L405 178L397 175L405 172L408 164Z"
      fill="#D76B36"
      stroke="#563729"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="176" cy="318" r="4" fill="#D76B36" />
    <circle cx="384" cy="96" r="3.5" fill="#563729" />
  </svg>
);

/**
 * Signup browser-window + chain-link illustration matching the design reference.
 */
export const SignupBrowserIllustration: React.FC<IllustrationProps> = ({
  className = 'w-full max-w-sm',
}) => (
  <svg viewBox="0 0 380 310" fill="none" className={className} aria-hidden="true">
    <path
      d="M206 54C236 32 276 36 306 58"
      stroke="#563729"
      strokeWidth="2"
      strokeDasharray="4 5"
      strokeLinecap="round"
    />
    <g transform="translate(292, 30) rotate(-8)">
      <path d="M2 20L38 4L24 32L17 21L2 20Z" fill="#F4C794" stroke="#563729" strokeWidth="2.2" strokeLinejoin="round" />
    </g>

    {/* Hand-drawn browser window */}
    <rect x="44" y="76" width="252" height="176" rx="18" fill="#FFF8E8" stroke="#563729" strokeWidth="4" />
    <path d="M44 114H296" stroke="#563729" strokeWidth="3.5" />
    <circle cx="68" cy="95" r="5" fill="#D76B36" />
    <circle cx="86" cy="95" r="5" fill="#F0DFC2" stroke="#563729" strokeWidth="1.8" />
    <circle cx="104" cy="95" r="5" fill="#F0DFC2" stroke="#563729" strokeWidth="1.8" />

    {/* Chain link inside browser */}
    <g transform="rotate(-28 170 180)">
      <rect x="114" y="158" width="74" height="36" rx="18" fill="#F4C794" stroke="#563729" strokeWidth="4" />
      <rect x="158" y="158" width="74" height="36" rx="18" fill="#D76B36" stroke="#563729" strokeWidth="4" />
      <rect x="174" y="170" width="42" height="12" rx="6" fill="#FFF8E8" stroke="#563729" strokeWidth="2.5" />
    </g>

    {/* Botanical leaves */}
    <g transform="translate(274, 198)">
      <path d="M28 76V18" stroke="#563729" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M28 46C12 44 6 32 10 20C22 22 28 34 28 46Z" fill="#E58B52" stroke="#563729" strokeWidth="2.2" />
      <path d="M28 36C44 34 50 22 46 10C34 12 28 24 28 36Z" fill="#F4C794" stroke="#563729" strokeWidth="2.2" />
    </g>
  </svg>
);

/**
 * Paper plane with dotted trail for section accents.
 */
export const PaperPlaneDoodle: React.FC<IllustrationProps> = ({ className = 'w-28 h-16' }) => (
  <svg viewBox="0 0 140 70" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 52C36 58 62 42 86 24"
      stroke="#563729"
      strokeWidth="2"
      strokeDasharray="4 5"
      strokeLinecap="round"
    />
    <path
      d="M84 22L130 10L108 46L98 30L84 22Z"
      fill="#F4C794"
      stroke="#563729"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M130 10L98 30L100 42" stroke="#D76B36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Small decorative potted plant doodle.
 */
export const SmallPlantDoodle: React.FC<IllustrationProps> = ({ className = 'w-14 h-16' }) => (
  <svg viewBox="0 0 64 72" fill="none" className={className} aria-hidden="true">
    <path d="M20 46H44L40 64H24L20 46Z" fill="#F0DFC2" stroke="#563729" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M17 46H47" stroke="#563729" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M32 46V20" stroke="#563729" strokeWidth="2.2" strokeLinecap="round" />
    <path
      d="M32 34C20 34 14 25 16 15C26 16 32 24 32 34Z"
      fill="#D76B36"
      fillOpacity="0.28"
      stroke="#563729"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M32 28C43 27 49 18 46 9C36 10 32 18 32 28Z"
      fill="#F0DFC2"
      stroke="#563729"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Hand-drawn curved arrow doodle.
 */
export const HandDrawnArrow: React.FC<IllustrationProps> = ({ className = 'w-16 h-8' }) => (
  <svg viewBox="0 0 80 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 18C24 10 48 10 72 17"
      stroke="#D76B36"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeDasharray="5 4"
    />
    <path
      d="M63 10L74 17.5L62 24"
      stroke="#563729"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Broken chain-link illustration for the 404 page.
 */
export const BrokenChainIllustration: React.FC<IllustrationProps> = ({ className = 'w-72 h-56' }) => (
  <svg viewBox="0 0 340 230" fill="none" className={className} aria-hidden="true">
    <ellipse cx="170" cy="196" rx="115" ry="14" fill="#F0DFC2" />

    <g transform="translate(26, 68) rotate(-18 68 42)">
      <path
        d="M96 14H44C26.3 14 12 28.3 12 46C12 63.7 26.3 78 44 78H92"
        stroke="#563729"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d="M98 14L90 26L100 34" stroke="#D76B36" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    <g transform="translate(162, 54) rotate(18 68 42)">
      <path
        d="M28 14H80C97.7 14 112 28.3 112 46C112 63.7 97.7 78 80 78H32"
        stroke="#D76B36"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d="M26 78L34 64L24 56" stroke="#563729" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Snap sparks & ? */}
    <path d="M170 58V40" stroke="#D76B36" strokeWidth="3" strokeLinecap="round" />
    <path d="M150 66L138 54" stroke="#563729" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M190 66L202 54" stroke="#563729" strokeWidth="2.5" strokeLinecap="round" />
    <text x="285" y="68" className="fill-[#563729] font-display text-3xl font-bold">?</text>
  </svg>
);

/**
 * Auth page decorative chain-link & growth illustration.
 */
export const AuthChainIllustration: React.FC<IllustrationProps> = ({
  className = 'w-full max-w-sm',
}) => (
  <svg viewBox="0 0 360 300" fill="none" className={className} aria-hidden="true">
    <circle
      cx="180"
      cy="150"
      r="118"
      fill="#FFF8E8"
      fillOpacity="0.65"
      stroke="#563729"
      strokeOpacity="0.14"
      strokeWidth="2"
      strokeDasharray="6 6"
    />
    <g transform="rotate(-38 155 150)">
      <rect x="74" y="114" width="128" height="62" rx="31" fill="#FFF3DC" stroke="#563729" strokeWidth="5.5" />
      <rect x="96" y="133" width="84" height="24" rx="12" fill="#FFF8E8" stroke="#563729" strokeWidth="3.5" />
    </g>
    <g transform="rotate(-38 205 142)">
      <rect x="148" y="106" width="128" height="62" rx="31" fill="#E8894B" stroke="#563729" strokeWidth="5.5" />
      <rect x="170" y="125" width="84" height="24" rx="12" fill="#FFF8E8" stroke="#563729" strokeWidth="3.5" />
    </g>

    <path d="M58 76C116 42 204 44 266 74" stroke="#563729" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" />
    <path d="M268 74L296 60L282 88L275 78L268 74Z" fill="#F4C794" stroke="#563729" strokeWidth="2.2" strokeLinejoin="round" />

    <g transform="translate(230, 198)">
      <path d="M24 62V16" stroke="#563729" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M24 40C10 38 4 28 8 18C18 20 24 30 24 40Z" fill="#E58B52" stroke="#563729" strokeWidth="2.2" />
      <path d="M24 30C38 28 44 18 40 8C30 10 24 20 24 30Z" fill="#F4C794" stroke="#563729" strokeWidth="2.2" />
    </g>
  </svg>
);
