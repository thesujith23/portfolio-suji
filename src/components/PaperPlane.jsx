import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { play } from '../lib/sound';

/* A folded paper plane that climbs across the open sky on a long loop and
   barrel-rolls when clicked.

   Two things keep it from reading as a white shard: every facet is closed with
   an ink edge and the underside is a cold grey-blue, so the silhouette holds
   against a bright sky; and the flight begins already in the clear right of
   the copy column with a fade, instead of clipping in at the edge behind the
   status chip. */
export default function PaperPlane() {
  const flightRef = useRef(null);
  const trailRef = useRef(null);
  const loopRef = useRef(null);

  useEffect(() => {
    const flight = flightRef.current;
    if (!flight) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    // Start right of the copy column, below the nav and the status chip.
    const startX = () => (window.innerWidth <= 860 ? window.innerWidth * 0.58 : Math.max(window.innerWidth * 0.62, 800));
    const startY = () => window.innerHeight * (window.innerWidth <= 860 ? 0.74 : 0.72);
    const endX = () => window.innerWidth * 1.16;
    const endY = () => window.innerHeight * (window.innerWidth <= 860 ? 0.24 : 0.16);

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 7, delay: 2.2 });
    tl.set(flight, { x: startX, y: startY, rotation: -7, opacity: 0 })
      .set(trailRef.current, { opacity: 0 })
      .to(flight, { opacity: 1, duration: 1, ease: 'power1.out' }, 0)
      .to(flight, { x: endX, y: endY, rotation: -2, duration: 19, ease: 'sine.inOut' }, 0)
      .to(trailRef.current, { opacity: 0.8, duration: 0.7, ease: 'power2.out' }, 0.9)
      .to(flight, { opacity: 0, duration: 1.4, ease: 'power1.in' }, 17.8)
      .to(trailRef.current, { opacity: 0, duration: 1.2, ease: 'power1.in' }, 17.8);

    return () => tl.kill();
  }, []);

  const roll = () => {
    play('whoosh');
    play('sparkle', { volume: 0.7 });
    const tilt = flightRef.current?.querySelector('.pp-tilt');
    if (!tilt) return;
    gsap.timeline()
      .to(tilt, { rotateY: '+=360', rotateX: '+=20', duration: 0.95, ease: 'power2.inOut' })
      .to(tilt, { rotateX: 0, duration: 0.4, ease: 'power2.out' }, '-=0.2');

    /* A dashed cartoon loop behind the roll, so the tap reads as a stunt
       rather than a quiet spin. */
    const loop = loopRef.current;
    if (!loop) return;
    gsap.timeline()
      .fromTo(loop, { opacity: 0, scaleX: 0.55, rotate: -34 },
        { opacity: 1, scaleX: 1, rotate: -16, duration: 0.28, ease: 'power2.out' })
      .to(loop, { opacity: 0, duration: 0.6, ease: 'power1.in' }, '+=0.45');
  };

  return (
    <div className="plane">
      <div className="pp-flight" ref={flightRef}>
        <div className="pp-bob">
          <button
            type="button"
            className="pp-hit"
            onClick={roll}
            aria-label="Send the paper plane into a barrel roll"
            data-sound="none"
            data-hover
          >
            <span className="pp-loop" ref={loopRef} aria-hidden="true" />
            <span className="pp-trail" ref={trailRef} aria-hidden="true" />
            <span className="pp-tilt">
              <svg className="pp-svg" viewBox="0 0 128 96" aria-hidden="true" focusable="false">
                <g stroke="#12395c" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
                  <polygon points="6,58 118,14 54,66" fill="#ffffff" />
                  <polygon points="54,66 118,14 76,90" fill="#cfe3f2" />
                  <polygon points="54,66 76,90 64,68" fill="#7fa8c8" />
                </g>
                {/* warm rim light along the leading fold */}
                <path d="M6 58 L118 14" stroke="#ffe9c8" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
