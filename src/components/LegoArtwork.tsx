import type { LegoSilhouette } from "../types/planner.ts";

interface LegoArtworkProps {
  silhouette: LegoSilhouette;
  primaryColor: string;
  accentColor: string;
  /** Render inside a tailored viewBox or explicit dimensions */
  width?: number | string;
  height?: number | string;
  /** When true, scale silhouette to span container width naturally (for wide top-shelf models) */
  stretchWide?: boolean;
  className?: string;
}

/**
 * Clean architectural SVG silhouettes for Lego display models so shelves
 * read like a curated interior catalog instead of plain rectangles.
 */
export function LegoArtwork({
  silhouette,
  primaryColor,
  accentColor,
  width = "100%",
  height = "100%",
  stretchWide = false,
  className,
}: LegoArtworkProps) {
  const stroke = "rgba(24, 20, 16, 0.34)";

  const getViewBox = () => {
    if (!stretchWide) return "0 0 100 100";
    if (silhouette === "titanic") return "2 14 96 82";
    if (silhouette === "rocket") return "4 40 94 36";
    if (silhouette === "plane") return "2 24 96 72";
    if (silhouette === "falcon") return "2 22 96 64";
    if (silhouette === "car") return "4 32 92 50";
    return "0 0 100 100";
  };

  const renderShape = () => {
    switch (silhouette) {
      case "titanic":
        return (
          <g>
            {/* Stand */}
            <rect x="18" y="88" width="6" height="8" rx="1" fill="#2c2926" />
            <rect x="76" y="88" width="6" height="8" rx="1" fill="#2c2926" />
            {/* Funnels */}
            <rect
              x="28"
              y="24"
              width="6"
              height="24"
              rx="1"
              fill="#c78a4b"
              stroke={stroke}
              strokeWidth="1.2"
            />
            <rect x="28" y="24" width="6" height="6" fill="#26282b" />
            <rect
              x="41"
              y="24"
              width="6"
              height="24"
              rx="1"
              fill="#c78a4b"
              stroke={stroke}
              strokeWidth="1.2"
            />
            <rect x="41" y="24" width="6" height="6" fill="#26282b" />
            <rect
              x="54"
              y="24"
              width="6"
              height="24"
              rx="1"
              fill="#c78a4b"
              stroke={stroke}
              strokeWidth="1.2"
            />
            <rect x="54" y="24" width="6" height="6" fill="#26282b" />
            <rect
              x="67"
              y="24"
              width="6"
              height="24"
              rx="1"
              fill="#c78a4b"
              stroke={stroke}
              strokeWidth="1.2"
            />
            <rect x="67" y="24" width="6" height="6" fill="#26282b" />
            {/* Superstructure */}
            <rect
              x="18"
              y="47"
              width="64"
              height="17"
              rx="1.5"
              fill="#f2efe9"
              stroke={stroke}
              strokeWidth="1.2"
            />
            <rect x="22" y="51" width="56" height="3" fill="rgba(40,40,40,0.22)" />
            <rect x="22" y="57" width="56" height="3" fill="rgba(40,40,40,0.18)" />
            {/* Hull */}
            <path
              d="M3 62 L97 62 L92 84 L8 84 Z"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <path
              d="M6 76 L94 76 L91 88 L9 88 Z"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            {/* Masts */}
            <line x1="17" y1="62" x2="15" y2="14" stroke="#7e664b" strokeWidth="1.6" />
            <line x1="84" y1="62" x2="86" y2="16" stroke="#7e664b" strokeWidth="1.6" />
          </g>
        );

      case "plane":
        return (
          <g>
            {/* Stand */}
            <line x1="50" y1="68" x2="50" y2="92" stroke="#2c2926" strokeWidth="3.5" />
            <rect x="34" y="90" width="32" height="5" rx="1.5" fill="#2c2926" />
            {/* Delta Wing */}
            <polygon
              points="8,68 92,68 72,54 28,54"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            {/* Fuselage */}
            <path
              d="M4 62 Q18 52 50 52 L92 52 L98 58 L92 65 L4 65 Z"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <rect x="22" y="56" width="58" height="3.2" rx="1" fill={accentColor} />
            {/* Tail fin */}
            <polygon
              points="78,52 94,52 96,26 86,26"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <polygon points="86,26 96,26 95.5,33 84.5,33" fill={accentColor} />
          </g>
        );

      case "falcon":
        return (
          <g>
            <ellipse
              cx="50"
              cy="58"
              rx="44"
              ry="26"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.6"
            />
            {/* Mandibles */}
            <polygon
              points="4,48 26,39 26,53 4,56"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.3"
            />
            <polygon
              points="4,64 26,59 26,71 4,70"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.3"
            />
            {/* Cockpit */}
            <rect
              x="24"
              y="24"
              width="16"
              height="9"
              rx="3"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <circle cx="50" cy="58" r="11" fill="#7c7a76" stroke={stroke} strokeWidth="1.2" />
            <circle cx="50" cy="58" r="5" fill={accentColor} />
            {/* Details */}
            <circle cx="67" cy="48" r="3" fill={accentColor} />
            <circle cx="72" cy="65" r="3" fill="#63605b" />
            <rect x="86" y="52" width="6" height="12" rx="2" fill="#6fa9c9" opacity="0.7" />
          </g>
        );

      case "walker":
        return (
          <g>
            {/* Legs */}
            <line
              x1="30"
              y1="48"
              x2="22"
              y2="95"
              stroke={primaryColor}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1="42"
              y1="48"
              x2="40"
              y2="95"
              stroke={accentColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1="64"
              y1="48"
              x2="62"
              y2="95"
              stroke={accentColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1="76"
              y1="48"
              x2="84"
              y2="95"
              stroke={primaryColor}
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Feet */}
            <rect
              x="15"
              y="90"
              width="14"
              height="6"
              rx="2"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            <rect
              x="33"
              y="90"
              width="14"
              height="6"
              rx="2"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            <rect
              x="55"
              y="90"
              width="14"
              height="6"
              rx="2"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            <rect
              x="77"
              y="90"
              width="14"
              height="6"
              rx="2"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            {/* Body */}
            <path
              d="M24 22 L76 22 L82 48 L18 48 Z"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.6"
            />
            <rect
              x="32"
              y="29"
              width="36"
              height="12"
              rx="2"
              fill="#8b9094"
              stroke={stroke}
              strokeWidth="1"
            />
            {/* Neck & Head */}
            <rect x="11" y="28" width="14" height="10" rx="2" fill={accentColor} />
            <path
              d="M4 22 L16 20 L18 39 L4 36 Z"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.5"
            />
            <rect x="6" y="26" width="5" height="3" fill="#c94335" />
          </g>
        );

      case "ship":
        return (
          <g>
            <polygon
              points="10,60 90,60 72,44 28,44"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.5"
            />
            <polygon
              points="6,42 40,56 36,64 6,52"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <polygon
              points="94,42 60,56 64,64 94,52"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <rect
              x="44"
              y="42"
              width="12"
              height="24"
              rx="4"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.3"
            />
            <rect x="46" y="48" width="8" height="8" rx="1.5" fill="#2c353d" />
            <rect x="16" y="48" width="18" height="4" fill={accentColor} />
            <rect x="66" y="48" width="18" height="4" fill={accentColor} />
          </g>
        );

      case "helmet":
        return (
          <g>
            {/* Stand */}
            <rect x="32" y="85" width="36" height="9" rx="1.5" fill="#262422" />
            <rect x="44" y="70" width="12" height="16" fill="#3a3632" />
            {/* Helmet dome */}
            <path
              d="M22 68 L22 44 C22 22 34 12 50 12 C66 12 78 22 78 44 L78 68 L68 74 L32 74 Z"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.6"
            />
            {/* Visor */}
            <path
              d="M28 44 L72 44 L66 56 L50 52 L34 56 Z"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            <rect x="46" y="54" width="8" height="14" rx="1.5" fill={accentColor} />
            <path
              d="M35 28 Q50 18 65 28"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="3"
            />
          </g>
        );

      case "droid":
        return (
          <g>
            {/* Legs */}
            <rect
              x="20"
              y="44"
              width="12"
              height="46"
              rx="2"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <rect
              x="68"
              y="44"
              width="12"
              height="46"
              rx="2"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <polygon
              points="16,90 36,90 32,82 20,82"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <polygon
              points="64,90 84,90 80,82 68,82"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            {/* Body */}
            <rect
              x="30"
              y="40"
              width="40"
              height="44"
              rx="2"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.5"
            />
            <rect x="38" y="48" width="24" height="5" rx="1" fill={accentColor} />
            <rect x="38" y="57" width="24" height="5" rx="1" fill={accentColor} />
            {/* Dome */}
            <path
              d="M30 40 C30 16 70 16 70 40 Z"
              fill="#cfd5db"
              stroke={stroke}
              strokeWidth="1.5"
            />
            <rect x="43" y="25" width="14" height="9" rx="2" fill={accentColor} />
            <circle cx="50" cy="29.5" r="3" fill="#1e2226" />
            <circle cx="59" cy="36" r="2.5" fill="#b84239" />
          </g>
        );

      case "modular":
        return (
          <g>
            {/* Baseplate */}
            <rect
              x="8"
              y="88"
              width="84"
              height="7"
              rx="1"
              fill="#7c7a74"
              stroke={stroke}
              strokeWidth="1"
            />
            {/* Ground floor */}
            <rect
              x="12"
              y="62"
              width="76"
              height="26"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <rect
              x="19"
              y="69"
              width="16"
              height="19"
              rx="1"
              fill="#f3efe6"
              stroke={stroke}
              strokeWidth="1"
            />
            <rect x="42" y="69" width="16" height="19" rx="1" fill="#3a332d" />
            <rect
              x="65"
              y="69"
              width="16"
              height="13"
              rx="1"
              fill="#f3efe6"
              stroke={stroke}
              strokeWidth="1"
            />
            {/* Upper floor */}
            <rect
              x="12"
              y="34"
              width="76"
              height="28"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <rect
              x="19"
              y="41"
              width="13"
              height="14"
              rx="1.5"
              fill="#f5efe4"
              stroke={stroke}
              strokeWidth="1"
            />
            <rect
              x="43.5"
              y="41"
              width="13"
              height="14"
              rx="1.5"
              fill="#f5efe4"
              stroke={stroke}
              strokeWidth="1"
            />
            <rect
              x="68"
              y="41"
              width="13"
              height="14"
              rx="1.5"
              fill="#f5efe4"
              stroke={stroke}
              strokeWidth="1"
            />
            {/* Roof cornice & dome */}
            <rect
              x="9"
              y="29"
              width="82"
              height="6"
              rx="1"
              fill="#dfd8cd"
              stroke={stroke}
              strokeWidth="1.2"
            />
            <path
              d="M26 29 C26 11 74 11 74 29 Z"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <rect x="47" y="9" width="6" height="7" fill="#c7a052" />
          </g>
        );

      case "tower":
        return (
          <g>
            {/* Rock base */}
            <path
              d="M16 94 L22 72 L78 72 L84 94 Z"
              fill="#5e6870"
              stroke={stroke}
              strokeWidth="1.4"
            />
            {/* Cottage */}
            <rect
              x="24"
              y="60"
              width="24"
              height="14"
              fill="#d4cdc2"
              stroke={stroke}
              strokeWidth="1.2"
            />
            <polygon
              points="22,60 36,48 50,60"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            {/* Lighthouse tower */}
            <path
              d="M50 72 L54 24 L70 24 L74 72 Z"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.5"
            />
            <rect x="52" y="46" width="20" height="8" fill="#a84438" />
            {/* Lantern room */}
            <rect x="51" y="18" width="22" height="6" rx="1" fill="#2d3238" />
            <rect
              x="55"
              y="10"
              width="14"
              height="9"
              fill="#f7dc88"
              stroke={stroke}
              strokeWidth="1.2"
            />
            <polygon points="52,11 62,2 72,11" fill="#2d3238" />
          </g>
        );

      case "bonsai":
        return (
          <g>
            {/* Pot & legs */}
            <rect
              x="24"
              y="72"
              width="52"
              height="18"
              rx="2"
              fill="#2d2926"
              stroke={stroke}
              strokeWidth="1.3"
            />
            <rect x="20" y="68" width="60" height="5" rx="1" fill="#3a3531" />
            {/* Trunk */}
            <path
              d="M44 68 C42 54 56 48 48 34 C44 27 32 30 30 36"
              fill="none"
              stroke={accentColor}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M48 44 C56 38 66 39 70 44"
              fill="none"
              stroke={accentColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            {/* Blossom canopy */}
            <ellipse
              cx="44"
              cy="24"
              rx="22"
              ry="12"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <ellipse
              cx="66"
              cy="36"
              rx="16"
              ry="9"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <ellipse
              cx="26"
              cy="34"
              rx="13"
              ry="8"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
          </g>
        );

      case "orchid":
        return (
          <g>
            {/* Fluted ceramic pot */}
            <path
              d="M30 64 L70 64 L64 93 L36 93 Z"
              fill="#5e707d"
              stroke={stroke}
              strokeWidth="1.4"
            />
            <rect x="28" y="61" width="44" height="5" rx="1.5" fill="#708492" />
            {/* Leaves */}
            <path
              d="M46 62 Q24 56 18 46 Q34 48 48 62 Z"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            <path
              d="M54 62 Q76 54 82 46 Q66 48 52 62 Z"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            {/* Stems */}
            <path d="M48 61 Q38 40 34 18" fill="none" stroke={accentColor} strokeWidth="2.8" />
            <path d="M52 61 Q64 38 68 16" fill="none" stroke={accentColor} strokeWidth="2.8" />
            {/* Flowers */}
            {[
              [34, 18],
              [42, 32],
              [68, 16],
              [62, 29],
              [54, 42],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="9"
                  fill={primaryColor}
                  stroke={stroke}
                  strokeWidth="1.1"
                />
                <circle cx={cx} cy={cy} r="3" fill="#c75d8c" />
              </g>
            ))}
          </g>
        );

      case "bouquet":
        return (
          <g>
            {/* Vase */}
            <path
              d="M34 56 L66 56 L62 94 L38 94 Z"
              fill="rgba(220, 232, 238, 0.85)"
              stroke={stroke}
              strokeWidth="1.4"
            />
            {/* Stems */}
            <line x1="42" y1="56" x2="26" y2="28" stroke={accentColor} strokeWidth="3" />
            <line x1="48" y1="56" x2="46" y2="18" stroke={accentColor} strokeWidth="3" />
            <line x1="54" y1="56" x2="66" y2="22" stroke={accentColor} strokeWidth="3" />
            <line x1="58" y1="56" x2="76" y2="34" stroke={accentColor} strokeWidth="3" />
            {/* Roses */}
            {[
              [26, 26],
              [46, 17],
              [66, 21],
              [76, 33],
              [36, 36],
              [56, 35],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="10.5"
                  fill={primaryColor}
                  stroke={stroke}
                  strokeWidth="1.1"
                />
                <circle cx={cx} cy={cy} r="4.5" fill="#7d1f26" opacity="0.55" />
              </g>
            ))}
          </g>
        );

      case "car":
        return (
          <g>
            <path
              d="M8 66 L14 52 L34 48 L48 34 L72 34 L86 48 L94 56 L94 68 L8 68 Z"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.5"
            />
            <polygon points="38,48 50,37 69,37 78,48" fill="#2b3137" opacity="0.85" />
            <rect x="6" y="54" width="6" height="4" fill="#f7e39c" />
            <rect x="89" y="54" width="6" height="4" fill="#d94436" />
            {/* Wheels */}
            <circle cx="26" cy="68" r="12" fill={accentColor} stroke={stroke} strokeWidth="1.4" />
            <circle cx="26" cy="68" r="5.5" fill="#c9c6be" />
            <circle cx="76" cy="68" r="12" fill={accentColor} stroke={stroke} strokeWidth="1.4" />
            <circle cx="76" cy="68" r="5.5" fill="#c9c6be" />
          </g>
        );

      case "rocket":
        return (
          <g>
            <rect x="14" y="64" width="8" height="10" rx="1" fill="#2d2b29" />
            <rect x="76" y="64" width="8" height="10" rx="1" fill="#2d2b29" />
            <path
              d="M6 48 L84 48 L96 55 L84 62 L6 62 Z"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <rect x="20" y="48" width="10" height="14" fill={accentColor} />
            <rect x="46" y="48" width="8" height="14" fill={accentColor} />
            <rect x="69" y="48" width="6" height="14" fill={accentColor} />
            <polygon points="6,48 16,42 16,68 6,62" fill="#3a3d42" />
            <rect x="88" y="52" width="10" height="6" rx="1" fill="#9c9ea1" />
          </g>
        );

      case "cabin":
        return (
          <g>
            <rect
              x="8"
              y="84"
              width="84"
              height="9"
              rx="1.5"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            {/* Trees */}
            <polygon points="10,84 19,52 28,84" fill="#4f6d43" stroke={stroke} strokeWidth="1" />
            <polygon points="72,84 82,48 92,84" fill="#4f6d43" stroke={stroke} strokeWidth="1" />
            {/* A-Frame Roof */}
            <polygon
              points="22,84 50,18 78,84"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.6"
            />
            <polygon points="34,84 50,42 66,84" fill="#d8b98a" stroke={stroke} strokeWidth="1.2" />
            <polygon points="44,54 56,54 50,40" fill="#f5dc99" />
            <rect x="45" y="64" width="10" height="20" rx="1" fill="#68432b" />
          </g>
        );

      case "castle":
        return (
          <g>
            <rect
              x="8"
              y="76"
              width="84"
              height="18"
              rx="2"
              fill="#5e6858"
              stroke={stroke}
              strokeWidth="1.2"
            />
            {/* Main keep */}
            <rect
              x="18"
              y="44"
              width="64"
              height="34"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.4"
            />
            {/* Roofs & spires */}
            <polygon
              points="14,44 26,18 38,44"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <polygon
              points="38,44 50,10 62,44"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1.3"
            />
            <polygon
              points="62,44 74,22 86,44"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <rect x="46" y="60" width="8" height="18" rx="4" fill="#3a332d" />
            <rect x="26" y="54" width="6" height="10" rx="1" fill="#f3e5b2" />
            <rect x="68" y="54" width="6" height="10" rx="1" fill="#f3e5b2" />
          </g>
        );

      case "pyramid":
        return (
          <g>
            <rect
              x="8"
              y="78"
              width="84"
              height="12"
              rx="1"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            <polygon
              points="14,78 50,20 86,78"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.6"
            />
            <polygon points="50,20 86,78 56,78" fill="rgba(40,32,20,0.12)" />
            <polygon points="44,30 50,20 56,30" fill="#e5c774" stroke={stroke} strokeWidth="1" />
          </g>
        );

      case "frame":
        return (
          <g>
            <rect
              x="8"
              y="14"
              width="84"
              height="72"
              rx="2"
              fill="#2c2926"
              stroke={stroke}
              strokeWidth="1.5"
            />
            <rect x="14" y="20" width="72" height="60" fill={primaryColor} />
            {/* Painterly swirls */}
            <path
              d="M14 58 Q32 42 50 56 T86 48 L86 80 L14 80 Z"
              fill={accentColor}
              opacity="0.88"
            />
            <circle cx="38" cy="37" r="9" fill="none" stroke="#f0d984" strokeWidth="3.5" />
            <circle cx="71" cy="31" r="6" fill="#f2df8a" />
            <path
              d="M14 68 Q34 58 54 70 T86 62"
              fill="none"
              stroke="#f7f4eb"
              strokeWidth="3"
              opacity="0.85"
            />
          </g>
        );

      case "retro":
        return (
          <g>
            <rect
              x="14"
              y="24"
              width="72"
              height="62"
              rx="6"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.6"
            />
            <rect
              x="22"
              y="34"
              width="38"
              height="42"
              rx="3"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <line x1="25" y1="42" x2="57" y2="42" stroke={stroke} strokeWidth="2" />
            <line x1="25" y1="50" x2="57" y2="50" stroke={stroke} strokeWidth="2" />
            <line x1="25" y1="58" x2="57" y2="58" stroke={stroke} strokeWidth="2" />
            <line x1="25" y1="66" x2="57" y2="66" stroke={stroke} strokeWidth="2" />
            <circle cx="73" cy="43" r="6.5" fill="#2c2926" />
            <circle cx="73" cy="64" r="6.5" fill="#2c2926" />
            <line
              x1="24"
              y1="24"
              x2="76"
              y2="10"
              stroke="#423e39"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        );

      case "figures":
        return (
          <g>
            <rect x="10" y="84" width="80" height="8" rx="1.5" fill="#2c2926" />
            {[22, 42, 62].map((x, idx) => (
              <g key={idx}>
                <rect
                  x={x}
                  y="32"
                  width="16"
                  height="20"
                  rx="2.5"
                  fill={idx === 1 ? accentColor : primaryColor}
                  stroke={stroke}
                  strokeWidth="1.2"
                />
                <rect
                  x={x + 1}
                  y="52"
                  width="14"
                  height="20"
                  rx="1"
                  fill={idx === 1 ? primaryColor : accentColor}
                  stroke={stroke}
                  strokeWidth="1.2"
                />
                <rect x={x + 2} y="72" width="12" height="12" fill="#3a3d42" />
                <circle cx={x + 5.5} cy="41" r="1.6" fill="#24201c" />
                <circle cx={x + 10.5} cy="41" r="1.6" fill="#24201c" />
              </g>
            ))}
          </g>
        );

      case "diorama":
        return (
          <g>
            <rect
              x="8"
              y="72"
              width="84"
              height="18"
              rx="1.5"
              fill="#262422"
              stroke={stroke}
              strokeWidth="1.2"
            />
            <rect
              x="12"
              y="40"
              width="76"
              height="32"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.3"
            />
            <rect
              x="18"
              y="48"
              width="22"
              height="24"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
            <rect
              x="46"
              y="44"
              width="16"
              height="28"
              fill="#5e6469"
              stroke={stroke}
              strokeWidth="1"
            />
            <polygon
              points="68,72 78,42 86,72"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1"
            />
          </g>
        );

      default:
        return (
          <g>
            <rect
              x="16"
              y="42"
              width="68"
              height="44"
              rx="3"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.5"
            />
            <rect
              x="26"
              y="28"
              width="14"
              height="14"
              rx="2"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <rect
              x="44"
              y="28"
              width="14"
              height="14"
              rx="2"
              fill={primaryColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <rect
              x="62"
              y="28"
              width="14"
              height="14"
              rx="2"
              fill={accentColor}
              stroke={stroke}
              strokeWidth="1.2"
            />
            <circle cx="33" cy="58" r="5" fill="rgba(255,255,255,0.28)" />
            <circle cx="50" cy="58" r="5" fill="rgba(255,255,255,0.28)" />
            <circle cx="67" cy="58" r="5" fill="rgba(255,255,255,0.28)" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox={getViewBox()}
      width={width}
      height={height}
      className={className}
      preserveAspectRatio={stretchWide ? "none" : "xMidYMax meet"}
      aria-hidden="true"
    >
      {renderShape()}
    </svg>
  );
}
