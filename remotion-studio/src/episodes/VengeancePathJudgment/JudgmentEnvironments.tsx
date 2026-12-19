import React from 'react';
import {seq} from '../VengeanceFourPathsEp01/Street';

const {sin, cos, PI} = Math;

export const CorkboardVectorBg: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="corkSpot" cx="54%" cy="46%" r="62%">
        <stop stopColor="#8a5632" />
        <stop offset=".62" stopColor="#523018" />
        <stop offset="1" stopColor="#261409" />
      </radialGradient>
    </defs>
    {/* Moody Room Wall & Floor Baseboard */}
    <rect x="0" y="328" width="1074" height="358" fill="#070c16" />
    <rect x="0" y="650" width="1074" height="36" fill="#04070e" />
    {/* Mahogany Framed Corkboard (x=140..990) */}
    <rect x="134" y="328" width="862" height="332" rx="4" fill="#3b1d0e" stroke="#5c2d16" strokeWidth="4" />
    <rect x="150" y="336" width="830" height="314" rx="2" fill="url(#corkSpot)" stroke="#2a1308" strokeWidth="3" />
    {seq(28).map((i) => (
      <circle
        key={i}
        cx={175 + ((i * 113) % 780)}
        cy={350 + ((i * 67) % 280)}
        r={1.4 + (i % 2) * 0.7}
        fill="#2a1308"
        opacity=".35"
      />
    ))}
    {/* 3 Full Cel-Shaded Stickman Polaroid Cards (Zero AI Humans) */}
    {[
      {x: 250, y: 360, rot: -2.5, rim: '#cbd5e1', tone: '#263238', hat: 'beanie'},
      {x: 500, y: 362, rot: 0, rim: '#fde68a', tone: '#1f2e3d', hat: 'glasses'},
      {x: 750, y: 360, rot: 2, rim: '#a5b4fc', tone: '#181326', hat: 'scar'},
    ].map((c, idx) => (
      <g key={idx} transform={`translate(${c.x} ${c.y}) rotate(${c.rot})`}>
        {/* Polaroid Drop Shadow & Paper Frame */}
        <rect x="5" y="6" width="156" height="188" rx="3" fill="#090504" opacity=".45" />
        <rect width="156" height="188" rx="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
        {/* Inner Dark Photo Window */}
        <rect x="10" y="10" width="136" height="138" rx="2" fill="#0b1322" stroke="#1e293b" strokeWidth="2" />
        {/* Stickman Suspect Bust */}
        <path d="M26 148Q78 88 130 148Z" fill={c.tone} stroke={c.rim} strokeWidth="2.4" />
        <circle cx="78" cy="64" r="27" fill="#080d1a" stroke={c.rim} strokeWidth="2.5" />
        <path d="M56 54Q78 40 100 54L103 74Q78 92 53 74Z" fill={c.tone} opacity=".85" />
        {/* Eyes */}
        <path d="M62 62L74 66L65 69Z M94 62L82 66L91 69Z" fill="#f8fafc" />
        {c.hat === 'beanie' && (
          <>
            <path d="M50 56Q78 24 106 56Z" fill="#334155" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="49" y="51" width="58" height="8" rx="3" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
          </>
        )}
        {c.hat === 'glasses' && (
          <>
            <rect x="59" y="57" width="16" height="10" rx="2" fill="none" stroke="#fde68a" strokeWidth="2.2" />
            <rect x="81" y="57" width="16" height="10" rx="2" fill="none" stroke="#fde68a" strokeWidth="2.2" />
            <path d="M75 62H81" stroke="#fde68a" strokeWidth="2" />
          </>
        )}
        {c.hat === 'scar' && (
          <>
            <path d="M50 52L64 32L86 36L104 50Z" fill="#090714" stroke="#a5b4fc" strokeWidth="2" />
            <path d="M86 50L94 74" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
          </>
        )}
        {/* Polaroid Bottom Caption Bar */}
        <rect x="28" y="162" width="100" height="6" rx="2" fill="#94a3b8" opacity=".45" />
        {/* Brass Pushpin */}
        <circle cx="78" cy="4" r="6" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
      </g>
    ))}
  </g>
);

export const PrecinctBookingBg: React.FC<{flash?: number}> = ({flash = 0}) => (
  <g>
    <defs>
      <radialGradient id="bookSpot" cx="58%" cy="35%" r="60%">
        <stop stopColor="#1d3b66" stopOpacity=".95" />
        <stop offset=".6" stopColor="#0b182e" />
        <stop offset="1" stopColor="#050b16" />
      </radialGradient>
    </defs>
    <rect x="0" y="328" width="1074" height="358" fill="url(#bookSpot)" />
    <rect x="0" y="592" width="1074" height="58" fill="#081222" stroke="#1e293b" strokeWidth="2" />
    <rect x="0" y="650" width="1074" height="36" fill="#050a14" />
    {/* Mugshot Height-Chart Board */}
    <rect x="505" y="350" width="290" height="275" rx="4" fill="#0e1e36" stroke="#475569" strokeWidth="3" />
    {seq(11).map((i) => (
      <path key={i} d={`M520 ${372 + i * 22}H780`} stroke="#64748b" strokeWidth={i % 2 === 0 ? '1.8' : '1'} opacity={i % 2 === 0 ? '.6' : '.35'} />
    ))}
    {["6'6\"", "6'0\"", "5'6\"", "5'0\"", "4'6\""].map((lbl, i) => (
      <text key={lbl} x="526" y={388 + i * 44} fill="#94a3b8" fontFamily="monospace" fontSize="12" fontWeight="bold">
        {lbl}
      </text>
    ))}
    {/* Detailed Police Booking DSLR Camera on Braced Tripod */}
    <g transform="translate(275 502)">
      <path d="M0 14L-42 148M0 14V148M0 14L42 148" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
      <path d="M-24 85H24" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
      <rect x="-8" y="6" width="16" height="14" rx="2" fill="#475569" />
      <rect x="-26" y="-26" width="50" height="34" rx="5" fill="#0f172a" stroke="#64748b" strokeWidth="2.5" />
      <rect x="24" y="-18" width="20" height="18" rx="3" fill="#1e293b" stroke="#93c5fd" strokeWidth="2" />
      <rect x="44" y="-15" width="7" height="12" rx="2" fill="#bae6fd" opacity=".75" />
      <rect x="-14" y="-42" width="28" height="14" rx="3" fill="#334155" stroke="#e2e8f0" strokeWidth="2" />
      <path d="M-26 -8Q-42 12 -32 32" fill="none" stroke="#475569" strokeWidth="2.2" />
      {flash > 0 && <polygon points="51,-9 560,340 560,645" fill="#ffffff" opacity={flash * 0.28} />}
    </g>
  </g>
);

export const RooftopAbyssBg: React.FC<{glassBreak?: number; f?: number}> = ({glassBreak = 0, f = 0}) => (
  <g>
    <defs>
      <linearGradient id="roofSky" x2="0" y2="1">
        <stop stopColor="#050716" />
        <stop offset=".65" stopColor="#0d1530" />
        <stop offset="1" stopColor="#162247" />
      </linearGradient>
      <linearGradient id="abyssMist" x2="0" y2="1">
        <stop stopColor="#0d1530" stopOpacity="0" />
        <stop offset="1" stopColor="#1e3a5f" stopOpacity=".6" />
      </linearGradient>
    </defs>
    <rect x="-200" y="328" width="1474" height="358" fill="url(#roofSky)" />
    {/* Deep Skyscraper Canyon on Right (x=580..1074) */}
    {seq(12).map((i) => {
      const bx = 582 + i * 42;
      const bh = 120 + ((i * 53) % 175);
      const by = 686 - bh;
      return (
        <g key={i}>
          <rect x={bx} y={by} width="35" height={bh} fill={i % 2 ? '#080e20' : '#0b142c'} stroke="#1e293b" strokeWidth="1.2" />
          {i % 3 === 0 && <path d={`M${bx + 17} ${by}V${by - 22}`} stroke="#334155" strokeWidth="2" />}
          {seq(6).map((w) => (
            <rect
              key={w}
              x={bx + 6 + (w % 2) * 15}
              y={by + 14 + Math.floor(w / 2) * 22}
              width="7"
              height="9"
              fill={w % 3 === 0 ? '#93c5fd' : '#fde68a'}
              opacity={0.25 + ((i + w) % 3) * 0.22}
            />
          ))}
        </g>
      );
    })}
    <rect x="576" y="580" width="520" height="106" fill="url(#abyssMist)" />
    {/* Sheer Concrete Rooftop Ledge on LEFT ONLY (terminates sharply at x=575!) */}
    <rect x="-200" y="648" width="775" height="38" fill="#0f172a" />
    <path d="M-200 648H575V686" stroke="#475569" strokeWidth="3.5" fill="none" />
    <rect x="556" y="652" width="19" height="34" fill="#070b16" />
    {/* Detailed Industrial HVAC Unit on Far Left */}
    <g transform="translate(55 528)">
      <rect width="126" height="120" rx="4" fill="#111b2e" stroke="#334155" strokeWidth="3" />
      <rect x="126" y="10" width="16" height="110" fill="#0a1220" stroke="#1e293b" strokeWidth="2" />
      <circle cx="52" cy="56" r="34" fill="#070d18" stroke="#475569" strokeWidth="2.5" />
      {seq(6).map((k) => {
        const ang = (k * PI) / 3 + f * 0.08;
        return <line key={k} x1={52} y1={56} x2={52 + cos(ang) * 28} y2={56 + sin(ang) * 28} stroke="#64748b" strokeWidth="4" strokeLinecap="round" />;
      })}
      <circle cx="52" cy="56" r="7" fill="#334155" />
      <rect x="94" y="24" width="22" height="62" rx="2" fill="#0b1322" stroke="#334155" strokeWidth="1.5" />
      <path d="M102 -12V0M114 -12V0" stroke="#475569" strokeWidth="4" />
      <circle cx="110" cy="-14" r="4" fill="#ef4444" opacity={0.55 + 0.45 * sin(f * 0.2)} />
    </g>
    {/* Cliff-edge Steel & Cyan-Glass Parapet Railing at x=562 */}
    <g opacity={1 - glassBreak * 0.85}>
      <rect x="558" y="560" width="14" height="88" fill="#38bdf8" fillOpacity=".28" stroke="#93c5fd" strokeWidth="2.5" />
      <rect x="554" y="556" width="22" height="6" rx="2" fill="#475569" />
    </g>
  </g>
);

export const PrecinctStepsBg: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="precSky" x2="0" y2="1">
        <stop stopColor="#050b18" />
        <stop offset="1" stopColor="#0d1b36" />
      </linearGradient>
      <radialGradient id="doorWarm" cx="50%" cy="50%" r="55%">
        <stop stopColor="#fde68a" stopOpacity=".55" />
        <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x="0" y="328" width="1074" height="358" fill="url(#precSky)" />
    {/* Left City Silhouettes */}
    {seq(7).map((i) => (
      <rect key={i} x={i * 70} y={420 + (i % 3) * 35} width="58" height="230" fill="#070e1f" />
    ))}
    {/* Right Courthouse Facade, Steps & Paneled Doors */}
    <rect x="520" y="340" width="554" height="252" fill="#111d33" stroke="#1e293b" strokeWidth="2" />
    <ellipse cx="835" cy="495" rx="180" ry="120" fill="url(#doorWarm)" />
    <rect x="775" y="418" width="120" height="174" rx="4" fill="#fef3c7" opacity=".84" stroke="#b45309" strokeWidth="3" />
    <line x1="835" y1="418" x2="835" y2="592" stroke="#92400e" strokeWidth="3" />
    <rect x="789" y="434" width="34" height="72" rx="2" fill="none" stroke="#b45309" strokeWidth="2" />
    <rect x="847" y="434" width="34" height="72" rx="2" fill="none" stroke="#b45309" strokeWidth="2" />
    {[565, 675, 925, 1020].map((cx) => (
      <rect key={cx} x={cx} y="340" width="28" height="252" fill="#1e293b" stroke="#475569" strokeWidth="2" />
    ))}
    {seq(4).map((s) => (
      <rect key={s} x={485 + s * 18} y={634 - s * 14} width={590 - s * 18} height="16" fill="#1e293b" stroke="#334155" strokeWidth="2" />
    ))}
    <rect x="0" y="650" width="1074" height="36" fill="#060d1c" />
  </g>
);

export const CourtroomBg: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="courtSpot" cx="50%" cy="22%" r="65%">
        <stop stopColor="#451f0e" />
        <stop offset=".6" stopColor="#230f07" />
        <stop offset="1" stopColor="#120704" />
      </radialGradient>
    </defs>
    <rect x="0" y="328" width="1074" height="358" fill="url(#courtSpot)" />
    {/* Wood Wainscoting Panels */}
    {seq(6).map((i) => (
      <rect key={i} x={30 + i * 174} y="355" width="144" height="175" rx="3" fill="#1c0b05" stroke="#6b2f14" strokeWidth="2.5" opacity=".75" />
    ))}
    <rect x="0" y="650" width="1074" height="36" fill="#140804" />
    {/* Raised Ornate Golden Scales of Justice (y=376, clear of GUILTY stamp below) */}
    <g transform="translate(555 376) scale(0.84)" stroke="#fde68a" fill="none">
      <path d="M0 -42V30M-18 30H18" strokeWidth="4" strokeLinecap="round" />
      <path d="M-56 -22Q0 -32 56 -22" strokeWidth="4" strokeLinecap="round" />
      <path d="M-56 -22L-72 10M-56 -22L-40 10M56 -22L40 10M56 -22L72 10" strokeWidth="1.8" />
      <path d="M-76 10Q-56 22 -36 10Z M36 10Q56 22 76 10Z" fill="#fbbf24" strokeWidth="2" />
    </g>
  </g>
);

export const CourtroomForeground: React.FC = () => (
  <g>
    {/* Elevated Carved Mahogany Judge's Bench (x=205..510) */}
    <rect x="205" y="512" width="305" height="142" fill="#2c1207" stroke="#78350f" strokeWidth="3" />
    <rect x="197" y="508" width="321" height="12" rx="2" fill="#5c2811" stroke="#b45309" strokeWidth="2" />
    {[222, 316, 410].map((px) => (
      <rect key={px} x={px} y="532" width="76" height="106" rx="2" fill="#1d0b04" stroke="#5c2811" strokeWidth="2" />
    ))}
    {/* Elevated Walnut Sounding Block */}
    <rect x="454" y="492" width="52" height="16" rx="3" fill="#78350f" stroke="#fde68a" strokeWidth="2" />
    {/* Paneled Mahogany Defendant's Dock (x=590..985) */}
    <rect x="590" y="548" width="395" height="106" fill="#261007" stroke="#78350f" strokeWidth="3" />
    <rect x="584" y="544" width="407" height="10" rx="2" fill="#5c2811" stroke="#b45309" strokeWidth="2" />
    {seq(6).map((i) => (
      <rect key={i} x={638 + i * 56} y="566" width="40" height="72" rx="2" fill="#190a04" stroke="#5c2811" strokeWidth="1.8" />
    ))}
  </g>
);

export const PrisonCorridorBg: React.FC = () => (
  <g>
    <rect x="0" y="328" width="1074" height="358" fill="#081120" />
    {/* Left Hallway & Cold Fluorescent Fixture */}
    <rect x="0" y="328" width="435" height="322" fill="#0b172a" />
    <rect x="165" y="336" width="140" height="10" rx="3" fill="#bae6fd" opacity=".85" />
    <polygon points="165,346 305,346 385,650 85,650" fill="#7dd3fc" opacity=".07" />
    {/* Reinforced Concrete Cell Divider & Right Jamb */}
    <rect x="435" y="328" width="24" height="326" fill="#1e293b" stroke="#475569" strokeWidth="2" />
    <rect x="1028" y="328" width="28" height="326" fill="#1e293b" stroke="#475569" strokeWidth="2" />
    {/* Right Cell Interior + Barred High Vent + Bench */}
    <rect x="459" y="354" width="569" height="296" fill="#060d18" />
    <rect x="680" y="370" width="90" height="36" fill="#1e3a5f" stroke="#475569" strokeWidth="2" />
    {[702, 725, 748].map((vx) => (
      <line key={vx} x1={vx} y1="370" x2={vx} y2="406" stroke="#0f172a" strokeWidth="3" />
    ))}
    <rect x="490" y="598" width="500" height="18" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="2" />
    {[510, 730, 950].map((lx) => (
      <rect key={lx} x={lx} y="616" width="16" height="34" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
    ))}
    <rect x="0" y="650" width="1074" height="36" fill="#050b16" />
    {/* Overhead Gate Track Housing */}
    <rect x="435" y="328" width="621" height="26" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
  </g>
);
