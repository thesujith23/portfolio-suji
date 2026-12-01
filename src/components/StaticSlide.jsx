import { useMemo } from 'react';
import { SLIDE_W, SLIDE_H, slideSvgPath } from '../lib/slidePath';

/* ── Static chute for reduced motion / no WebGL ──────────
   Lives in its own module so the phone render path can use it without pulling
   three.js into the bundle: ExperienceTimeline imports this directly, and the
   lazy ThreeSlide chunk imports it too for the reduced-motion case. */
export default function StaticSlide() {
  const path = useMemo(() => slideSvgPath(), []);

  return (
    <div className="timeline-slide" aria-hidden="true">
      <svg viewBox={`0 0 ${SLIDE_W} ${SLIDE_H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="slide-static-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff4a5e" />
            <stop offset="55%" stopColor="#f62440" />
            <stop offset="100%" stopColor="#c9182f" />
          </linearGradient>
        </defs>
        <path d={path} fill="none" stroke="#c9182f" strokeWidth="40" strokeLinecap="round" opacity="0.45" />
        <path d={path} fill="none" stroke="url(#slide-static-grad)" strokeWidth="36" strokeLinecap="round" />
        <path
          d={path}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="4"
          strokeLinecap="round"
          transform="translate(-9 0)"
        />
      </svg>
    </div>
  );
}
