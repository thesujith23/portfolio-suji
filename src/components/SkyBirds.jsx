import { forwardRef, useEffect, useId, useImperativeHandle, useRef } from 'react';
import gsap from 'gsap';

/* One flock, two homes.

   The loader flies these across the paper while the portfolio sets itself, and
   the hero flies the very same birds out of the same upper-left lane when the
   sheet tears. Same shapes, same sizes, same colours, so the hand-over reads as
   one continuous flock instead of two separate animations.

   The volume is faked, not rendered: the body is a flat SVG, but each wing is a
   real 3D plane on its own hinge (`perspective` + `rotate3d`), the near and far
   wings flap in opposite phase, and the body banks in Y. That is enough to read
   as a small bird with depth, and it costs paint instead of a WebGL context —
   which the loader cannot afford before it has even shown its title. */

const LOADER_BIRDS = [
  { size: 62, top: '20%', left: '8%', cross: '8.6s', crossDelay: '-1.8s', flap: '0.44s', flapDelay: '-0.1s' },
  { size: 46, top: '34%', left: '18%', cross: '10.4s', crossDelay: '-5.2s', flap: '0.54s', flapDelay: '-0.3s' },
  { size: 52, top: '66%', left: '40%', cross: '9.4s', crossDelay: '-3.6s', flap: '0.48s', flapDelay: '-0.05s' },
];

/* Hero positions live in CSS (`.bird--h1` … `.bird--h4`) so the phone layout
   can lift the flock into the clear band above the copy without fighting an
   inline style. */
const HERO_BIRDS = [
  { size: 62, flap: '0.44s', flapDelay: '-0.1s', drift: '17s', driftDelay: '-2s' },
  { size: 46, flap: '0.54s', flapDelay: '-0.3s', drift: '21s', driftDelay: '-9s' },
  { size: 70, flap: '0.42s', flapDelay: '-0.05s', drift: '15s', driftDelay: '-12s' },
  { size: 44, flap: '0.58s', flapDelay: '-0.38s', drift: '24s', driftDelay: '-5s' },
];

function BirdArt() {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bodyId = `bird-body-${raw}`;

  return (
    <svg className="bird__art" viewBox="0 0 68 46" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={bodyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#55809f" />
          <stop offset="1" stopColor="#2b5069" />
        </linearGradient>
      </defs>

      {/* Far wing: behind the body, darker, opposite phase. */}
      <g className="bird__wing bird__wing--far">
        <path
          d="M33 24c-5-9-2-14 4-13 4 1 7 7 7 13z"
          fill="#3a5d76"
          stroke="#12395c"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </g>

      {/* Tail fan. */}
      <path
        className="bird__tail"
        d="M18 28 3 20l3 14 12 3z"
        fill="#274b64"
        stroke="#12395c"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Body + head as one silhouette, so no seam cuts across the neck. */}
      <path
        className="bird__body"
        d="M14 30c-1-7 5-13 13-14 4-5 12-6 18-4 5 2 8 5 9 9l9 2-9 5c-2 7-9 12-19 12-12 0-20-4-21-10z"
        fill={`url(#${bodyId})`}
        stroke="#12395c"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      <ellipse className="bird__belly" cx="31" cy="34" rx="11" ry="5.6" fill="#f2ecdd" opacity="0.9" />
      <path d="M17 19c5-5 13-7 20-5" fill="none" stroke="#f7fbff" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />

      {/* Beak + eye. */}
      <path d="M57 21l10 3.4L57 28z" fill="#e8a33c" stroke="#12395c" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="49" cy="19.5" r="2.7" fill="#0c2a3e" />
      <circle cx="50" cy="18.5" r="0.9" fill="#ffffff" />

      {/* Near wing: the one that reads in front of the body. */}
      <g className="bird__wing bird__wing--near">
        <path
          d="M31 24c-4-8-1-13 5-12 5 1 8 7 8 13 0 5-3 8-7 7-3-1-5-5-6-8z"
          fill="#5e8aa8"
          stroke="#12395c"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

function Bird({ bird, perched = false, place = false, className = '', innerRef }) {
  const style = {
    '--size': `${bird.size}px`,
    '--flap': bird.flap,
    '--flap-delay': bird.flapDelay,
  };
  if (place) {
    style.top = bird.top;
    style.left = bird.left;
  }
  if (bird.drift) {
    style['--drift'] = bird.drift;
    style['--drift-delay'] = bird.driftDelay;
  }
  if (bird.cross) {
    style['--cross'] = bird.cross;
    style['--cross-delay'] = bird.crossDelay;
  }

  return (
    <span
      className={`bird${perched ? ' bird--perch' : ''}${className ? ` ${className}` : ''}`}
      style={style}
      ref={innerRef}
    >
      <span className="bird__3d">
        <span className="bird__loop">
          <span className="bird__drift">
            <BirdArt />
          </span>
        </span>
      </span>
    </span>
  );
}

const SkyBirds = forwardRef(function SkyBirds({ mode = 'hero', ready = false }, ref) {
  const rootRef = useRef(null);
  const birdRefs = useRef([]);
  const leadRef = useRef(null);

  /* The loader calls this as the tear begins: the flock leaves up-left, which
     is exactly where the hero's flock enters from a frame later. */
  useImperativeHandle(ref, () => ({
    exit() {
      const root = rootRef.current;
      if (!root) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.to(root, { x: '-58vw', y: '-46vh', opacity: 0, duration: 0.78, ease: 'power3.in' });
    },
  }), []);

  useEffect(() => {
    if (mode !== 'hero') return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    const birds = birdRefs.current.filter(Boolean);
    if (!birds.length) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(birds, { opacity: 1 });
      return () => gsap.set(birds, { clearProps: 'opacity,transform' });
    }
    if (!ready) return undefined;

    /* Entrance: out of the same upper-left lane the loader flock exited to. */
    const intro = gsap.fromTo(
      birds,
      { x: '-44vw', y: '-28vh', rotate: -12, opacity: 0 },
      { x: 0, y: 0, rotate: 0, opacity: 1, duration: 1.55, stagger: 0.13, ease: 'power3.out', delay: 0.3 },
    );

    /* One scout keeps breaking formation to loop past the headline. It lives
       on its own wrapper so the entrance and the scatter can never fight it
       for the same transform. */
    const lead = leadRef.current;
    let scout = null;
    if (lead) {
      scout = gsap.timeline({ repeat: -1, repeatDelay: 9, delay: 9.5 });
      scout
        .to(lead, { x: -150, y: 54, rotate: -9, duration: 1.3, ease: 'sine.inOut' })
        .to(lead, { x: -40, y: 210, rotate: 7, duration: 1.7, ease: 'sine.inOut' })
        .to(lead, { x: 170, y: 120, rotate: 12, duration: 1.5, ease: 'sine.inOut' })
        .to(lead, { x: 0, y: 0, rotate: 0, duration: 1.7, ease: 'sine.inOut' });
    }

    /* The pointer's approach scatters the nearer birds, then they drift back. */
    const scared = Object.create(null);
    const stage = root.closest('.hero-stage');
    let pointerX = 0;
    let pointerY = 0;
    let lastScatter = 0;

    const scatter = () => {
      if (stage && !stage.classList.contains('is-live')) return;
      const stamp = performance.now();
      if (stamp - lastScatter < 140) return;
      lastScatter = stamp;

      birds.forEach((el, index) => {
        if (scared[index]) return;
        const box = el.getBoundingClientRect();
        if (!box.width) return;
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;
        if (Math.hypot(pointerX - cx, pointerY - cy) > 165) return;

        scared[index] = true;
        const away = cx < pointerX ? -1 : 1;
        gsap.timeline({ onComplete: () => { scared[index] = false; } })
          .to(el, { x: away * 150, y: -76, rotate: away * 10, opacity: 0.15, duration: 0.72, ease: 'power2.out' })
          .to(el, { x: 0, y: 0, rotate: 0, opacity: 1, duration: 1.9, ease: 'power2.inOut' }, '+=1.5');
      });
    };

    let frame = 0;
    const move = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        scatter();
      });
    };

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      window.addEventListener('pointermove', move, { passive: true });
    }

    return () => {
      window.removeEventListener('pointermove', move);
      if (frame) cancelAnimationFrame(frame);
      intro.kill();
      scout?.kill();
      birds.forEach((el) => {
        gsap.killTweensOf(el);
        gsap.set(el, { clearProps: 'opacity,transform' });
      });
      if (lead) gsap.set(lead, { clearProps: 'transform' });
    };
  }, [mode, ready]);

  const list = mode === 'loader' ? LOADER_BIRDS : HERO_BIRDS;

  return (
    <span className={`flock flock--${mode}`} ref={rootRef} aria-hidden="true">
      {list.map((bird, index) => (
        <Bird
          key={`${mode}-${bird.size}-${index}`}
          bird={bird}
          place={mode === 'loader'}
          className={mode === 'hero' ? `bird--h${index + 1}` : undefined}
          innerRef={(el) => {
            birdRefs.current[index] = el;
            if (index === 0) leadRef.current = el?.querySelector('.bird__loop') || null;
          }}
        />
      ))}

      {mode === 'loader' && (
        <Bird
          perched
          place
          bird={{ size: 44, top: '45%', left: 'calc(50% + 136px)', flap: '0.5s', flapDelay: '-0.2s' }}
          className="bird--on-rule"
        />
      )}
    </span>
  );
});

export default SkyBirds;
