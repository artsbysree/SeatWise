// Original hand-crafted SVG characters in SeatWise's green, ivory & brass palette.
// All decorative illustrations are aria-hidden so assistive tech reads page text cleanly.

export function HeaderLogoMark({ className = '' }) {
  return (
    <svg
      className={`logo-mark ${className}`}
      viewBox="0 0 48 48"
      width="36"
      height="36"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="44" height="44" rx="12" fill="#143d2f" stroke="#b08d46" strokeWidth="2.5" />
      {/* Mini wise owl */}
      <ellipse cx="24" cy="29" rx="11.5" ry="10.5" fill="#f8f5ec" />
      <ellipse cx="24" cy="31.5" rx="7.5" ry="6.5" fill="#ebe5d5" />
      <circle cx="19.2" cy="26.5" r="3.6" fill="#143d2f" />
      <circle cx="28.8" cy="26.5" r="3.6" fill="#143d2f" />
      <circle cx="20.2" cy="25.4" r="1.2" fill="#fffdf8" />
      <circle cx="29.8" cy="25.4" r="1.2" fill="#fffdf8" />
      <path d="M21.5 30.2L24 33.4L26.5 30.2Z" fill="#b08d46" />
      {/* Graduation cap */}
      <path d="M10 17.5L24 11L38 17.5L24 23.5Z" fill="#0d2a20" stroke="#f1d999" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="17.5" y="19.5" width="13" height="3.2" rx="1.4" fill="#143d2f" />
      <path d="M36 18.2V26" stroke="#f1d999" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="36" cy="26.6" r="1.8" fill="#b08d46" />
    </svg>
  );
}

export function OwlMascot({ className = '', size = 128 }) {
  return (
    <svg
      className={`illus illus-owl ${className}`}
      viewBox="0 0 140 140"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle ground shadow */}
      <ellipse cx="70" cy="126" rx="34" ry="6" fill="#143d2f" opacity="0.1" />

      <g className="owl-body">
        {/* Feet */}
        <g fill="#b08d46" stroke="#85672c" strokeWidth="1.5">
          <ellipse cx="55" cy="120" rx="8" ry="4.5" />
          <ellipse cx="85" cy="120" rx="8" ry="4.5" />
        </g>

        {/* Outer wings */}
        <path
          className="owl-wing-left"
          d="M35 76C25 84 24 104 35 113C40 110 43 99 42 86Z"
          fill="#143d2f"
          stroke="#0d2a20"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          className="owl-wing-right"
          d="M105 76C115 84 116 104 105 113C100 110 97 99 98 86Z"
          fill="#143d2f"
          stroke="#0d2a20"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Rounded body */}
        <ellipse cx="70" cy="84" rx="37" ry="38" fill="#205944" stroke="#0d2a20" strokeWidth="2.5" />

        {/* Ivory belly */}
        <ellipse cx="70" cy="95" rx="24" ry="23" fill="#f8f5ec" />
        {/* Feather scallops */}
        <path
          d="M55 88Q59 93 63 88Q67 93 70 88Q73 93 77 88Q81 93 85 88"
          stroke="#d6cfc0"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M58 98Q63 103 68 98Q72 103 77 98Q80 101 82 99"
          stroke="#d6cfc0"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M62 108Q66 112 70 108Q74 112 78 108"
          stroke="#d6cfc0"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Little scarf */}
        <path
          d="M44 76C54 83 86 83 96 76L94 84C84 90 56 90 46 84Z"
          fill="#b08d46"
          stroke="#85672c"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M51 82L49 95L58 94L58 84Z" fill="#b08d46" stroke="#85672c" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="50" y1="89" x2="57.5" y2="88.5" stroke="#f1d999" strokeWidth="2" />

        {/* Cute ear tufts */}
        <path d="M40 53L36 39L51 47Z" fill="#143d2f" stroke="#0d2a20" strokeWidth="2" strokeLinejoin="round" />
        <path d="M100 53L104 39L89 47Z" fill="#143d2f" stroke="#0d2a20" strokeWidth="2" strokeLinejoin="round" />

        {/* Face mask */}
        <ellipse cx="56" cy="60" rx="16" ry="15" fill="#f8f5ec" stroke="#d6cfc0" strokeWidth="1.2" />
        <ellipse cx="84" cy="60" rx="16" ry="15" fill="#f8f5ec" stroke="#d6cfc0" strokeWidth="1.2" />

        {/* Rosy cheeks */}
        <ellipse cx="43" cy="68" rx="4.5" ry="2.8" fill="#dfb0a1" opacity="0.7" />
        <ellipse cx="97" cy="68" rx="4.5" ry="2.8" fill="#dfb0a1" opacity="0.7" />

        {/* Eyes with gentle blink */}
        <g className="owl-eyes">
          <circle cx="56" cy="60" r="8" fill="#143d2f" />
          <circle cx="84" cy="60" r="8" fill="#143d2f" />
          <circle cx="58.6" cy="57.2" r="2.7" fill="#fffdf8" />
          <circle cx="86.6" cy="57.2" r="2.7" fill="#fffdf8" />
          <circle cx="53.5" cy="63" r="1.2" fill="#fffdf8" opacity="0.85" />
          <circle cx="81.5" cy="63" r="1.2" fill="#fffdf8" opacity="0.85" />
        </g>

        {/* Brass round spectacles bridge */}
        <circle cx="56" cy="60" r="11" stroke="#b08d46" strokeWidth="2" />
        <circle cx="84" cy="60" r="11" stroke="#b08d46" strokeWidth="2" />
        <path d="M67 60Q70 57 73 60" stroke="#b08d46" strokeWidth="2" strokeLinecap="round" />

        {/* Beak */}
        <path d="M64.5 66L70 73.5L75.5 66Q70 63.8 64.5 66Z" fill="#b08d46" stroke="#85672c" strokeWidth="1.6" strokeLinejoin="round" />

        {/* Graduation cap (mortarboard) */}
        <g className="owl-cap">
          <rect x="49" y="34" width="42" height="10" rx="3" fill="#0d2a20" stroke="#081b14" strokeWidth="1.6" />
          <path d="M28 31L70 15L112 31L70 44Z" fill="#143d2f" stroke="#b08d46" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="70" cy="30" r="3.4" fill="#f1d999" stroke="#85672c" strokeWidth="1.2" />
          {/* Swaying brass tassel */}
          <g className="owl-tassel">
            <path d="M70 30L106 34V54" stroke="#b08d46" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M102 54H110L112 65H100Z" fill="#f1d999" stroke="#b08d46" strokeWidth="1.6" strokeLinejoin="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export function StudentCharacter({ className = '', size = 156 }) {
  return (
    <svg
      className={`illus illus-student ${className}`}
      viewBox="0 0 160 160"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <ellipse cx="80" cy="146" rx="42" ry="7" fill="#143d2f" opacity="0.1" />

      <g className="student-body">
        {/* Backpack peeking behind shoulders */}
        <rect x="38" y="82" width="32" height="44" rx="11" fill="#b08d46" stroke="#7d6127" strokeWidth="2.2" />
        <rect x="44" y="96" width="20" height="18" rx="5" fill="#9a7834" stroke="#7d6127" strokeWidth="1.6" />
        <rect x="52" y="94" width="4" height="6" rx="1.5" fill="#f1d999" />

        {/* Shoes */}
        <ellipse cx="69" cy="141" rx="9" ry="5" fill="#0d2a20" />
        <ellipse cx="92" cy="141" rx="9" ry="5" fill="#0d2a20" />

        {/* Legs / trousers */}
        <rect x="64" y="120" width="11" height="20" rx="5" fill="#2d4239" />
        <rect x="86" y="120" width="11" height="20" rx="5" fill="#2d4239" />

        {/* Sweater torso */}
        <path
          d="M52 94C52 82 64 78 80 78C96 78 108 82 108 94L110 124C110 128 107 130 103 130H57C53 130 50 128 50 124Z"
          fill="#143d2f"
          stroke="#0d2a20"
          strokeWidth="2.2"
        />
        {/* Crisp ivory collar + brass tie accent */}
        <path d="M70 79L80 91L90 79Z" fill="#f8f5ec" stroke="#d6cfc0" strokeWidth="1.2" />
        <path d="M77.5 85L80 100L82.5 85L80 82Z" fill="#b08d46" />
        {/* Collegiate brass stripe */}
        <rect x="52" y="114" width="56" height="5" fill="#b08d46" opacity="0.88" />
        {/* Backpack straps over sweater */}
        <path d="M62 81C58 91 58 102 61 112" stroke="#f1d999" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M98 81C102 91 102 102 99 112" stroke="#f1d999" strokeWidth="4.5" strokeLinecap="round" />

        {/* Waving hand holding a little hall ticket */}
        <g className="student-wave">
          <path d="M107 95C119 92 126 84 128 73" stroke="#143d2f" strokeWidth="13" strokeLinecap="round" />
          <circle cx="129" cy="70" r="7.5" fill="#f3d2b3" stroke="#cfa17b" strokeWidth="1.5" />
          {/* Tiny hall ticket card */}
          <g transform="rotate(14 134 59)">
            <rect x="122" y="46" width="24" height="20" rx="3" fill="#fffdf8" stroke="#b08d46" strokeWidth="1.8" />
            <line x1="126" y1="52" x2="142" y2="52" stroke="#143d2f" strokeWidth="2" strokeLinecap="round" />
            <line x1="126" y1="57" x2="137" y2="57" stroke="#b08d46" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="141" cy="60" r="2.2" fill="#205944" />
          </g>
        </g>

        {/* Left arm holding notebook */}
        <path d="M53 96C46 105 46 112 56 114" stroke="#143d2f" strokeWidth="12" strokeLinecap="round" />
        <rect x="40" y="102" width="25" height="22" rx="3" transform="rotate(-12 52 113)" fill="#f8f5ec" stroke="#b08d46" strokeWidth="2" />
        <line x1="45" y1="108" x2="59" y2="105" stroke="#143d2f" strokeWidth="2" strokeLinecap="round" />
        <line x1="47" y1="114" x2="58" y2="111.5" stroke="#b08d46" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="57" cy="114" r="6" fill="#f3d2b3" stroke="#cfa17b" strokeWidth="1.4" />

        {/* Hair back */}
        <circle cx="80" cy="49" r="30" fill="#27322d" />

        {/* Ears */}
        <circle cx="51" cy="54" r="6" fill="#f3d2b3" stroke="#cfa17b" strokeWidth="1.4" />
        <circle cx="109" cy="54" r="6" fill="#f3d2b3" stroke="#cfa17b" strokeWidth="1.4" />

        {/* Face */}
        <ellipse cx="80" cy="54" rx="27" ry="26" fill="#f6d9be" stroke="#d4aa86" strokeWidth="1.6" />

        {/* Cute hair fringe */}
        <path
          d="M52 50C53 31 67 24 83 25C98 26 108 36 108 50C101 42 93 38 83 41C74 44 65 40 52 50Z"
          fill="#27322d"
        />
        {/* Tiny classic beret / hair clip in brass */}
        <rect x="94" y="34" width="9" height="4" rx="2" transform="rotate(24 98 36)" fill="#f1d999" stroke="#b08d46" strokeWidth="1" />

        {/* Rosy cheeks */}
        <ellipse cx="62" cy="61" rx="5" ry="3" fill="#e5a496" opacity="0.55" />
        <ellipse cx="98" cy="61" rx="5" ry="3" fill="#e5a496" opacity="0.55" />

        {/* Round glasses + friendly eyes */}
        <g className="student-eyes">
          <circle cx="69" cy="54" r="3.4" fill="#1d2a24" />
          <circle cx="91" cy="54" r="3.4" fill="#1d2a24" />
          <circle cx="70.1" cy="52.8" r="1.2" fill="#fffdf8" />
          <circle cx="92.1" cy="52.8" r="1.2" fill="#fffdf8" />
        </g>
        <circle cx="69" cy="54" r="8.5" stroke="#b08d46" strokeWidth="2.1" />
        <circle cx="91" cy="54" r="8.5" stroke="#b08d46" strokeWidth="2.1" />
        <line x1="77.5" y1="54" x2="82.5" y2="54" stroke="#b08d46" strokeWidth="2.1" />

        {/* Warm smile */}
        <path d="M74 64Q80 70 86 64" stroke="#7d4f38" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function FloatingBooks({ className = '', size = 96 }) {
  return (
    <svg
      className={`illus illus-books ${className}`}
      viewBox="0 0 110 92"
      width={size}
      height={Math.round((size * 92) / 110)}
      fill="none"
      aria-hidden="true"
    >
      {/* Bottom ivory book */}
      <g transform="rotate(-5 55 62)">
        <rect x="14" y="48" width="80" height="22" rx="4" fill="#143d2f" stroke="#0d2a20" strokeWidth="2" />
        <rect x="20" y="51" width="70" height="16" rx="2" fill="#f8f5ec" />
        <rect x="14" y="48" width="12" height="22" rx="3" fill="#0d2a20" />
        <line x1="16" y1="54" x2="24" y2="54" stroke="#b08d46" strokeWidth="2" />
        <line x1="16" y1="64" x2="24" y2="64" stroke="#b08d46" strokeWidth="2" />
        <line x1="30" y1="56" x2="82" y2="56" stroke="#d6cfc0" strokeWidth="1.5" />
        <line x1="30" y1="61" x2="76" y2="61" stroke="#d6cfc0" strokeWidth="1.5" />
      </g>

      {/* Top brass-trimmed green book */}
      <g transform="rotate(6 55 34)">
        <rect x="22" y="20" width="68" height="22" rx="4" fill="#b08d46" stroke="#7d6127" strokeWidth="2" />
        <rect x="28" y="23" width="58" height="16" rx="2" fill="#fffdf8" />
        <rect x="22" y="20" width="12" height="22" rx="3" fill="#205944" stroke="#0d2a20" strokeWidth="1.4" />
        <line x1="24" y1="26" x2="32" y2="26" stroke="#f1d999" strokeWidth="2" />
        <line x1="24" y1="36" x2="32" y2="36" stroke="#f1d999" strokeWidth="2" />
        <line x1="38" y1="28" x2="80" y2="28" stroke="#d6cfc0" strokeWidth="1.5" />
        <line x1="38" y1="33" x2="74" y2="33" stroke="#d6cfc0" strokeWidth="1.5" />
        {/* Bookmark ribbon */}
        <path d="M62 42V55L66 51L70 55V42Z" fill="#8c2f39" />
      </g>

      {/* Sparkles */}
      <path d="M16 26L18 31L23 33L18 35L16 40L14 35L9 33L14 31Z" fill="#b08d46" opacity="0.75" />
      <path d="M96 14L97.5 18L101.5 19.5L97.5 21L96 25L94.5 21L90.5 19.5L94.5 18Z" fill="#205944" opacity="0.6" />
    </svg>
  );
}

export function FloatingPencil({ className = '', size = 84 }) {
  return (
    <svg
      className={`illus illus-pencil ${className}`}
      viewBox="0 0 100 84"
      width={size}
      height={Math.round((size * 84) / 100)}
      fill="none"
      aria-hidden="true"
    >
      <g transform="rotate(-32 50 42)">
        {/* Eraser */}
        <rect x="10" y="32" width="13" height="18" rx="4" fill="#d9a0a6" stroke="#8c2f39" strokeWidth="1.8" />
        {/* Brass ferrule */}
        <rect x="21" y="32" width="10" height="18" fill="#f1d999" stroke="#b08d46" strokeWidth="1.8" />
        <line x1="24" y1="33" x2="24" y2="49" stroke="#b08d46" strokeWidth="1.2" />
        <line x1="28" y1="33" x2="28" y2="49" stroke="#b08d46" strokeWidth="1.2" />
        {/* Forest green pencil barrel */}
        <rect x="31" y="32" width="42" height="18" fill="#143d2f" stroke="#0d2a20" strokeWidth="1.8" />
        <line x1="31" y1="38" x2="73" y2="38" stroke="#205944" strokeWidth="3.5" />
        <line x1="31" y1="45" x2="73" y2="45" stroke="#b08d46" strokeWidth="1.6" />
        {/* Sharpened ivory wood cone */}
        <path d="M73 32L90 41L73 50Z" fill="#f3dfc0" stroke="#85672c" strokeWidth="1.8" strokeLinejoin="round" />
        {/* Graphite tip */}
        <path d="M84 37.8L90 41L84 44.2Z" fill="#1d2a24" />
      </g>
      {/* Cute little sparkle */}
      <path d="M82 14L83.6 18.2L87.8 19.8L83.6 21.4L82 25.6L80.4 21.4L76.2 19.8L80.4 18.2Z" fill="#b08d46" opacity="0.8" />
      <circle cx="22" cy="64" r="2.8" fill="#b08d46" opacity="0.55" />
    </svg>
  );
}
