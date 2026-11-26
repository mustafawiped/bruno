import type { ReactNode } from 'react';
import type { OutfitId } from '../content/types';

/**
 * Outfit layers drawn in Bruno's 240×260 coordinate space (see brand board).
 * body: over the torso, under the head. head: over the face. sleeve(cx): inside each arm.
 * propL/propR: objects held in the left/right paw (inside the rotating arm group).
 */
export interface OutfitParts {
  body?: ReactNode;
  head?: ReactNode;
  sleeve?: (cx: number) => ReactNode;
  propL?: ReactNode;
  propR?: ReactNode;
}

const INK = '#24363D';

const torso = (fill: string, stroke?: string) => (
  <ellipse cx="120" cy="196" rx="58.5" ry="48.5" fill={fill} stroke={stroke} strokeWidth={stroke ? 2 : 0} />
);

const fullSleeve = (fill: string, stroke?: string) => (cx: number) => (
  <rect x={cx - 14.5} y="163.5" width="29" height="44" rx="14.5" fill={fill} stroke={stroke} strokeWidth={stroke ? 2 : 0} />
);

const shortSleeve = (fill: string) => (cx: number) => (
  <rect x={cx - 14.5} y="163.5" width="29" height="27" rx="13" fill={fill} />
);

const tie = (knot: string, blade: string) => (
  <>
    <path d="M115 166 L125 166 L123.5 174 L116.5 174 Z" fill={knot} />
    <path d="M116.5 174 L123.5 174 L127 205 L120 213 L113 205 Z" fill={blade} />
  </>
);

const shirtV = (fill = '#FFFFFF', bottom = 210) => <path d={`M99 152 L120 ${bottom} L141 152 Z`} fill={fill} />;

export const OUTFITS: Record<OutfitId, OutfitParts> = {
  none: {},

  developer: {
    body: (
      <>
        {torso('#22444E')}
        <path d="M78 160 Q120 190 162 160 Q168 174 156 182 Q120 198 84 182 Q72 174 78 160 Z" fill="#1A3A43" />
        <path d="M110 176 L108 200 M130 176 L132 200" stroke="#E7F1EF" strokeWidth="3" strokeLinecap="round" />
        <circle cx="108" cy="202" r="2.6" fill="#E7F1EF" />
        <circle cx="132" cy="202" r="2.6" fill="#E7F1EF" />
        <path d="M90 214 Q120 206 150 214 L154 234 Q120 243 86 234 Z" fill="#1A3A43" />
        <text x="120" y="231" textAnchor="middle" className="o-print">
          {'</>'}
        </text>
      </>
    ),
    sleeve: (cx) => (
      <>
        <rect x={cx - 14.5} y="163.5" width="29" height="44" rx="14.5" fill="#22444E" />
        <rect x={cx - 14} y="201" width="28" height="8" rx="4" fill="#1A3A43" />
      </>
    ),
    head: (
      <>
        <circle cx="92" cy="96" r="17" fill="#fff" fillOpacity=".16" stroke="#16323A" strokeWidth="4" />
        <circle cx="148" cy="96" r="17" fill="#fff" fillOpacity=".16" stroke="#16323A" strokeWidth="4" />
        <path d="M109 93 Q120 87 131 93" fill="none" stroke="#16323A" strokeWidth="4" strokeLinecap="round" />
        <path d="M75 91 L52 86 M165 91 L188 86" fill="none" stroke="#16323A" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },

  it: {
    body: (
      <>
        <path d="M100 158 L115 196 M140 158 L125 196" stroke="#1CC8B4" strokeWidth="4" strokeLinecap="round" />
        <rect x="116" y="189" width="8" height="7" rx="2" fill="#B3C8C4" />
        <rect x="103" y="194" width="34" height="42" rx="6" fill="#fff" stroke="#D1E0DD" strokeWidth="2" />
        <rect x="109" y="200" width="22" height="14" rx="3" fill="#E4EEEC" />
        <circle cx="120" cy="206" r="4" fill="#B8743A" />
        <text x="120" y="229" textAnchor="middle" className="o-badge-text">
          IT
        </text>
      </>
    ),
    head: (
      <>
        <path d="M50 102 C46 22 194 22 190 102" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <rect x="36" y="86" width="22" height="36" rx="10" fill={INK} />
        <rect x="182" y="86" width="22" height="36" rx="10" fill={INK} />
        <rect x="41" y="93" width="12" height="22" rx="6" fill="#1CC8B4" />
        <rect x="187" y="93" width="12" height="22" rx="6" fill="#1CC8B4" />
        <path d="M48 120 Q54 150 94 148" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        <ellipse cx="98" cy="148" rx="7" ry="5.5" fill={INK} />
      </>
    ),
  },

  doctor: {
    body: (
      <>
        {torso('#FBFDFD', '#D1E0DD')}
        <path d="M99 152 L120 202 L141 152 Z" fill="#BFE6F0" />
        <path d="M99 152 L120 202 L109 207 L91 162 Z" fill="#EAF1F1" />
        <path d="M141 152 L120 202 L131 207 L149 162 Z" fill="#EAF1F1" />
        <rect x="137" y="208" width="22" height="18" rx="3" fill="none" stroke="#D1E0DD" strokeWidth="2" />
        <path d="M144 200 V213" stroke="#1CC8B4" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M101 158 C87 182 93 202 108 211" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <path d="M139 158 C153 180 149 196 136 204" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <circle cx="136" cy="205" r="3" fill={INK} />
        <circle cx="110" cy="215" r="7.5" fill="#C9D6D8" stroke={INK} strokeWidth="3" />
      </>
    ),
    sleeve: fullSleeve('#FBFDFD', '#D1E0DD'),
    head: (
      <>
        <path d="M50 74 Q120 26 190 74" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <circle cx="120" cy="50" r="15" fill="#E9F6F8" stroke="#A9BDC2" strokeWidth="3" />
        <circle cx="120" cy="50" r="4.5" fill={INK} />
        <path d="M111 45 Q113.5 40.5 118 39.5" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
  },

  nurse: {
    body: (
      <>
        {torso('#19BBA8')}
        <path d="M101 154 L120 190 L139 154 Z" fill="#B8743A" />
        <path d="M101 154 L120 190 L139 154" fill="none" stroke="#0B8478" strokeWidth="3" strokeLinejoin="round" />
        <rect x="136" y="200" width="20" height="16" rx="3" fill="none" stroke="#0B8478" strokeWidth="2" />
        <path d="M142 194 V206" stroke="#FFB627" strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
    sleeve: shortSleeve('#19BBA8'),
    head: (
      <>
        <path
          d="M88 50 Q120 40 152 50 L146 22 Q120 14 94 22 Z"
          fill="#fff"
          stroke="#D1E0DD"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M120 37.5c-6.5-4.6-10-7.8-10-11.2 0-2.6 2-4.6 4.6-4.6 1.6 0 3.2.8 4.1 2.1l1.3 1.2 1.3-1.2c.9-1.3 2.5-2.1 4.1-2.1 2.6 0 4.6 2 4.6 4.6 0 3.4-3.5 6.6-10 11.2z"
          fill="#FF5A4E"
        />
      </>
    ),
  },

  engineer: {
    body: (
      <>
        {torso('#FF8A1F')}
        <path d="M102 152 L120 200 L138 152 Z" fill="#B8743A" />
        <rect x="64" y="203" width="112" height="7" rx="3.5" fill="#F2F7F6" />
        <rect x="74" y="224" width="92" height="7" rx="3.5" fill="#F2F7F6" />
      </>
    ),
    head: (
      <>
        <path d="M62 60 C62 24 90 10 120 10 C150 10 178 24 178 60 Z" fill="#FFB627" />
        <path d="M120 12 V56 M97 16 Q90 36 90 56 M143 16 Q150 36 150 56" fill="none" stroke="#E89B0C" strokeWidth="5" strokeLinecap="round" />
        <rect x="48" y="54" width="144" height="11" rx="5.5" fill="#E89B0C" />
      </>
    ),
  },

  lawyer: {
    body: (
      <>
        {torso('#26333D')}
        {shirtV()}
        <path d="M99 152 L120 210 L110 214 L90 162 Z" fill="#1D2830" />
        <path d="M141 152 L120 210 L130 214 L150 162 Z" fill="#1D2830" />
        {tie('#B3261C', '#E23E33')}
        <path d="M140 196 h13 l-2 6 h-9 z" fill="#FFFFFF" />
        <circle cx="120" cy="226" r="2.8" fill="#0E1A20" />
      </>
    ),
    sleeve: (cx) => (
      <>
        <rect x={cx - 14.5} y="163.5" width="29" height="44" rx="14.5" fill="#26333D" />
        <rect x={cx - 13} y="201" width="26" height="6" rx="3" fill="#FFFFFF" />
      </>
    ),
  },

  aviation: {
    body: (
      <>
        {torso('#FBFDFD', '#D1E0DD')}
        {tie('#16223A', '#1F2F4A')}
        <rect x="134" y="196" width="18" height="14" rx="2.5" fill="none" stroke="#D1E0DD" strokeWidth="2" />
      </>
    ),
    sleeve: (cx) => (
      <>
        <rect x={cx - 14.5} y="163.5" width="29" height="27" rx="13" fill="#FBFDFD" stroke="#D1E0DD" strokeWidth="2" />
        <rect x={cx - 11} y="168" width="22" height="6" rx="2" fill="#1F2F4A" />
        <path d={`M${cx - 7} 171 h14`} stroke="#FFB627" strokeWidth="1.6" />
      </>
    ),
    head: (
      <>
        <path d="M62 48 C64 20 96 10 120 10 C144 10 176 20 178 48 Q120 58 62 48 Z" fill="#1F2F4A" />
        <path d="M64 46 Q120 58 176 46 L176 54 Q120 66 64 54 Z" fill="#16223A" />
        <path d="M80 54 Q120 68 160 54 Q150 67 120 69 Q90 67 80 54 Z" fill="#0E1726" />
        <g fill="#FFB627">
          <circle cx="120" cy="31" r="5" />
          <path d="M114 31 Q100 25 89 29 Q100 34 114 34 Z" />
          <path d="M126 31 Q140 25 151 29 Q140 34 126 34 Z" />
        </g>
      </>
    ),
  },

  hospitality: {
    body: (
      <>
        {torso('#E23E33')}
        <g fill="#FFB627">
          <circle cx="108" cy="196" r="3.2" />
          <circle cx="108" cy="212" r="3.2" />
          <circle cx="108" cy="228" r="3.2" />
          <circle cx="132" cy="196" r="3.2" />
          <circle cx="132" cy="212" r="3.2" />
          <circle cx="132" cy="228" r="3.2" />
        </g>
        <path d="M103 163 L120 171 L103 179 Z" fill="#0E2F35" />
        <path d="M137 163 L120 171 L137 179 Z" fill="#0E2F35" />
        <circle cx="120" cy="171" r="4.5" fill="#0E2F35" />
      </>
    ),
    sleeve: (cx) => (
      <>
        <rect x={cx - 14.5} y="163.5" width="29" height="44" rx="14.5" fill="#E23E33" />
        <rect x={cx - 14} y="198" width="28" height="5" fill="#FFB627" />
      </>
    ),
    head: (
      <g transform="rotate(-12 138 30)">
        <rect x="112" y="14" width="52" height="28" rx="6" fill="#E23E33" />
        <rect x="112" y="33" width="52" height="7" rx="2" fill="#FFB627" />
        <ellipse cx="138" cy="14" rx="26" ry="5.5" fill="#FF5A4E" />
      </g>
    ),
  },

  chef: {
    body: (
      <>
        {torso('#FFFFFF', '#D1E0DD')}
        <g fill="#D1E0DD">
          <circle cx="106" cy="194" r="3" />
          <circle cx="106" cy="210" r="3" />
          <circle cx="106" cy="226" r="3" />
          <circle cx="134" cy="194" r="3" />
          <circle cx="134" cy="210" r="3" />
          <circle cx="134" cy="226" r="3" />
        </g>
        <path d="M100 160 Q120 172 140 160 L120 186 Z" fill="#FF5A4E" />
        <circle cx="120" cy="168" r="4" fill="#E23E33" />
      </>
    ),
    sleeve: fullSleeve('#FFFFFF', '#D1E0DD'),
    head: (
      <>
        <path
          d="M84 56 V36 C68 33 68 10 90 13 C93 2 111 0 120 7 C129 0 147 2 150 13 C172 10 172 33 156 36 V56 Z"
          fill="#fff"
          stroke="#D1E0DD"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M85 46 H155" stroke="#D1E0DD" strokeWidth="2" />
      </>
    ),
  },

  sales: {
    body: (
      <>
        {torso('#0B8478')}
        {shirtV('#FFFFFF', 206)}
        <path d="M99 152 L120 206 L111 210 L90 162 Z" fill="#086A60" />
        <path d="M141 152 L120 206 L129 210 L150 162 Z" fill="#086A60" />
        <circle cx="120" cy="220" r="3" fill="#064A44" />
      </>
    ),
    sleeve: fullSleeve('#0B8478'),
    propR: (
      <>
        <rect x="157" y="203" width="14" height="25" rx="5" fill={INK} />
        <circle cx="164" cy="210" r="2.6" fill="#FF5A4E" />
      </>
    ),
  },

  trade: {
    body: (
      <>
        {torso('#1F3A5A')}
        <path d="M100 156 L120 172 L140 156 L134 168 L120 179 L106 168 Z" fill="#16304D" />
        <path d="M120 179 V200" stroke="#16304D" strokeWidth="3" strokeLinecap="round" />
        <circle cx="120" cy="187" r="2.2" fill="#B3C8C4" />
        <circle cx="120" cy="196" r="2.2" fill="#B3C8C4" />
      </>
    ),
    sleeve: shortSleeve('#1F3A5A'),
    propL: (
      <>
        <rect x="56" y="195" width="28" height="34" rx="4" fill="#6B4423" />
        <rect x="60" y="201" width="20" height="24" rx="2" fill="#FFFFFF" />
        <rect x="65" y="191" width="10" height="7" rx="2" fill="#B3C8C4" />
        <path d="M63 207 h14 M63 212 h14 M63 217 h9" stroke="#D1E0DD" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },

  finance: {
    body: (
      <>
        {torso('#FFFFFF', '#D1E0DD')}
        <ellipse cx="120" cy="200" rx="52" ry="42" fill="#35514F" />
        <path d="M104 156 L120 204 L136 156 Z" fill="#FFFFFF" />
        <g fill="#B3C8C4">
          <circle cx="120" cy="212" r="2.6" />
          <circle cx="120" cy="223" r="2.6" />
          <circle cx="120" cy="234" r="2.6" />
        </g>
      </>
    ),
    sleeve: (cx) => (
      <>
        <rect x={cx - 14.5} y="163.5" width="29" height="44" rx="14.5" fill="#FFFFFF" stroke="#D1E0DD" strokeWidth="2" />
        <rect x={cx - 14} y="178" width="28" height="5" fill="#FF5A4E" />
      </>
    ),
    head: (
      <>
        <path d="M54 68 Q120 44 186 68" fill="none" stroke="#0B8478" strokeWidth="6" strokeLinecap="round" />
        <path d="M84 60 Q120 48 156 60 Q150 77 120 79 Q90 77 84 60 Z" fill="#1CC8B4" opacity=".78" />
      </>
    ),
    propR: (
      <>
        <rect x="153" y="200" width="22" height="28" rx="4" fill="#35514F" />
        <rect x="157" y="204" width="14" height="6" rx="1.5" fill="#C6F1EA" />
        <g fill="#B3C8C4">
          <circle cx="159" cy="215" r="1.7" />
          <circle cx="164" cy="215" r="1.7" />
          <circle cx="169" cy="215" r="1.7" />
          <circle cx="159" cy="221" r="1.7" />
          <circle cx="164" cy="221" r="1.7" />
          <circle cx="169" cy="221" r="1.7" />
        </g>
      </>
    ),
  },
};
