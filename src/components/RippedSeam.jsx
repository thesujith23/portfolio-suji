import { useId } from 'react';

/* The seam between the paper page and the dark Skills sheet, done differently
   from the About tear: the rip tilts across the page, is pulled deep in a few
   places and runs flat in between, the cream page shows above it as paper
   thickness, and one corner of the sheet is folded back over itself with the
   page visible in the gap it opens. Static on purpose — nothing here animates,
   so reduced motion needs no special path. */

const RIP =
  'M0 62 L0 30 L10 28 L20 28 L30 28 L40 29 L50 29 L60 30 L70 28 L80 29 L90 31 '
  + 'L100 31 L110 34 L120 40 L130 32 L140 30 L150 31 L160 31 L170 31 L180 31 '
  + 'L190 28 L200 31 L210 29 L220 27 L230 26 L240 28 L250 25 L260 28 L270 28 '
  + 'L280 30 L290 30 L300 32 L310 34 L320 34 L330 32 L340 35 L350 33 L360 32 '
  + 'L370 34 L380 34 L390 36 L400 32 L410 32 L420 33 L430 33 L440 30 L450 32 '
  + 'L460 34 L470 33 L480 35 L490 37 L500 37 L510 39 L520 37 L530 37 L540 38 '
  + 'L550 35 L560 35 L570 35 L580 32 L590 32 L600 34 L610 41 L620 36 L630 28 '
  + 'L640 31 L650 31 L660 30 L670 30 L680 32 L690 30 L700 30 L710 31 L720 30 '
  + 'L730 30 L740 36 L750 30 L760 27 L770 27 L780 26 L790 27 L800 26 L810 24 '
  + 'L820 24 L830 26 L840 25 L850 25 L860 27 L870 28 L880 28 L890 28 L900 34 '
  + 'L910 35 L920 29 L930 30 L940 32 L950 30 L960 31 L970 29 L980 31 L990 29 '
  + 'L1000 31 L1010 30 L1020 27 L1030 32 L1040 33 L1050 32 L1060 33 L1070 34 '
  + 'L1080 36 L1090 48 L1100 38 L1110 37 L1120 37 L1130 36 L1140 34 L1150 32 '
  + 'L1160 34 L1170 34 L1180 33 L1190 33 L1200 32 L1210 31 L1220 32 L1230 33 '
  + 'L1240 34 L1250 36 L1260 34 L1270 34 L1280 36 L1290 36 L1300 34 L1310 36 '
  + 'L1320 34 L1330 32 L1340 33 L1350 33 L1360 35 L1370 33 L1380 32 L1390 35 '
  + 'L1400 34 L1410 34 L1420 34 L1430 36 L1440 36 L1450 36 L1460 46 L1470 40 '
  + 'L1480 41 L1490 40 L1500 41 L1510 42 L1520 43 L1530 44 L1540 42 L1550 43 '
  + 'L1560 40 L1570 42 L1580 43 L1590 42 L1600 42 L1600 42 L1600 62 Z';

/* The sheet's corner folded back onto itself: the crease runs from the tear
   down into the black, so the flap is part of the sheet and can never read as a
   shape floating over it. The cream page shows in the notch the fold opens. */
const CREASE = 'M72 34 C96 58 124 88 140 122';
const FLAP =
  'M72 34 C102 40 132 54 158 76 C176 92 190 104 206 112 L216 128 L128 128 ' +
  'C134 100 118 70 72 34 Z';
const NOTCH = 'M72 34 C110 30 158 36 196 52 L206 20 C170 8 120 12 72 34 Z';

export default function RippedSeam({ fill = '#000000' }) {
  const rid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const creamId = `rip-cream-${rid}`;
  const foldId = `rip-fold-${rid}`;
  const notchId = `rip-notch-${rid}`;
  const shadowId = `rip-shadow-${rid}`;
  const innerId = `rip-inner-${rid}`;
  const lipId = `rip-lip-${rid}`;

  return (
    <div className="skills-rip" aria-hidden="true">
      <svg className="rip-sheet" viewBox="0 0 1600 62" preserveAspectRatio="none">
        <defs>
          <linearGradient id={creamId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ded6c1" />
            <stop offset="100%" stopColor="#f6f1e4" />
          </linearGradient>
          <filter id={lipId} x="-2%" y="-60%" width="104%" height="220%">
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
        </defs>
        {/* Paper thickness: the cream page's edge, softened, so the tear reads as
            a lifted lip rather than an outline traced around every tooth. */}
        <g transform="translate(0 -3.2)" filter={`url(#${lipId})`}>
          <path d={RIP} fill={`url(#${creamId})`} opacity="0.85" />
        </g>
        <path d={RIP} fill={fill} />
      </svg>

      <svg className="rip-curl" viewBox="0 0 232 140">
        <defs>
          <linearGradient id={foldId} x1="0.15" y1="0.9" x2="0.85" y2="0.05">
            <stop offset="0%" stopColor="#1c1a17" />
            <stop offset="38%" stopColor="#453d33" />
            <stop offset="100%" stopColor="#8a7d69" />
          </linearGradient>
          <linearGradient id={notchId} x1="0" y1="1" x2="0.4" y2="0">
            <stop offset="0%" stopColor="#b9ac93" />
            <stop offset="100%" stopColor="#f7f2e6" stopOpacity="0" />
          </linearGradient>
          <filter id={shadowId} x="-40%" y="-40%" width="180%" height="200%">
            <feDropShadow dx="3" dy="7" stdDeviation="6" floodColor="#000000" floodOpacity="0.5" />
          </filter>
          <filter id={innerId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        {/* Shade the fold casts back on the page, in the notch it opens. */}
        <path d={NOTCH} fill={`url(#${notchId})`} filter={`url(#${innerId})`} />
        {/* The folded-back corner of the sheet. */}
        <path
          d={FLAP}
          fill={`url(#${foldId})`}
          filter={`url(#${shadowId})`}
          stroke="rgba(255, 255, 255, 0.14)"
          strokeWidth="1.2"
        />
        {/* Crease: the bright edge where the sheet turns over. */}
        <path d={CREASE} fill="none" stroke="rgba(255, 255, 255, 0.34)" strokeWidth="1.8" />
      </svg>

      <i className="rip-crumb rip-crumb--a" />
      <i className="rip-crumb rip-crumb--b" />
      <i className="rip-crumb rip-crumb--c" />
    </div>
  );
}
