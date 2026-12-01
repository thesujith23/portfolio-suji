import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PaperPlane from './PaperPlane';
import SkyBirds from './SkyBirds';
import { play } from '../lib/sound';

gsap.registerPlugin(ScrollTrigger);

/* The sky stage: layered photographic clouds over a generated backplate,
   pointer parallax in real perspective, a cursor window through the haze,
   cartoon birds that scatter and clouds that puff when touched. */
export default function SkyScene({ ready = false, children }) {
  const rootRef = useRef(null);
  const worldRef = useRef(null);
  const windowRef = useRef(null);
  const bloomRef = useRef(null);

  /* Pointer: depth parallax, scene tilt, haze window, bird scatter.

     Everything here is a transform. The previous version rewrote --mx/--my on
     every ticker frame to move a full-screen mask-image, and --shift to move a
     64vmax blurred bloom — two full repaints per frame over the hero. */
  useEffect(() => {
    const root = rootRef.current;
    const world = worldRef.current;
    const win = windowRef.current;
    if (!root || !world) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 861px)').matches) {
      return undefined;
    }

    const stage = root.closest('.hero-stage');
    const layers = Array.from(root.querySelectorAll('[data-depth]')).map((el) => ({
      depth: parseFloat(el.dataset.depth) || 0.3,
      x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' }),
    }));
    const rotX = gsap.quickTo(world, 'rotateX', { duration: 1.5, ease: 'power3.out' });
    const rotY = gsap.quickTo(world, 'rotateY', { duration: 1.5, ease: 'power3.out' });
    const winX = win ? gsap.quickTo(win, 'x', { duration: 0.9, ease: 'power3.out' }) : null;
    const winY = win ? gsap.quickTo(win, 'y', { duration: 0.9, ease: 'power3.out' }) : null;
    const bloomX = bloomRef.current
      ? gsap.quickTo(bloomRef.current, 'x', { duration: 1.4, ease: 'power3.out' })
      : null;

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    let lastX = -1;
    let lastY = -1;

    const move = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      // Only the live hero pays for parallax; offscreen stages are parked.
      if (stage && !stage.classList.contains('is-live')) return;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (Math.abs(pointerX - lastX) < 0.5 && Math.abs(pointerY - lastY) < 0.5) return;
        lastX = pointerX;
        lastY = pointerY;
        const nx = pointerX / window.innerWidth - 0.5;
        const ny = pointerY / window.innerHeight - 0.5;
        layers.forEach((layer) => {
          layer.x(nx * layer.depth * 84);
          layer.y(ny * layer.depth * 48);
        });
        // A shallow tilt keeps the blurred clouds from re-rasterising.
        rotX(-ny * 1.4);
        rotY(nx * 1.4);
        if (winX) winX(pointerX);
        if (winY) winY(pointerY);
        if (bloomX) bloomX(nx * 26);
      });
    };

    window.addEventListener('pointermove', move, { passive: true });

    return () => {
      window.removeEventListener('pointermove', move);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /* Scroll: layers climb at different rates inside the sticky stage. */
  useEffect(() => {
    const root = rootRef.current;
    const stage = root?.closest('.hero-stage');
    if (!root || !stage) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    /* Three depths are enough to read as parallax. Phones scrub three layers
       instead of eight: same impression, a third of the tween work. Scrub is
       short so the sky tracks the finger instead of trailing behind it. */
    const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;

    const ctx = gsap.context(() => {
      const base = { trigger: stage, start: 'top top', end: 'bottom bottom', scrub: 0.35 };
      gsap.to('.sky-item--distant', { yPercent: 16, ease: 'none', scrollTrigger: { ...base } });
      gsap.to('.sky-item--mid', { yPercent: -26, ease: 'none', scrollTrigger: { ...base } });
      gsap.to('.sky-item--near', { yPercent: -34, ease: 'none', scrollTrigger: { ...base } });
      gsap.to('.plane', { yPercent: -12, ease: 'none', scrollTrigger: { ...base } });
      if (coarse) return;
      gsap.to('.sky-item--far', { yPercent: -12, ease: 'none', scrollTrigger: { ...base } });
      gsap.to('.sky-item--far2', { yPercent: 8, ease: 'none', scrollTrigger: { ...base } });
      gsap.to('.sky-item--near2', { yPercent: -22, ease: 'none', scrollTrigger: { ...base } });
      gsap.to('.sky-warm', { opacity: 0.55, ease: 'none', scrollTrigger: { ...base } });
    }, root);

    return () => ctx.revert();
  }, []);

  /* Hide the cloud plates until the loader hands over. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.set(root.querySelectorAll('.sky-item'), { opacity: 0, y: 36 });
    gsap.set(root.querySelector('.sky-bloom'), { opacity: 0, scale: 0.86 });
  }, []);

  /* Scene entrance once the loader hands over. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !ready) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const items = gsap.to(root.querySelectorAll('.sky-item'), {
      opacity: 1, y: 0, duration: 1.7, stagger: 0.14, ease: 'power3.out',
    });
    const bloom = gsap.to(root.querySelector('.sky-bloom'), {
      opacity: 1, scale: 1, duration: 2.4, ease: 'power2.out',
    });

    return () => {
      items.kill();
      bloom.kill();
    };
  }, [ready]);

  const puff = (event) => {
    event.stopPropagation();
    const host = event.currentTarget;
    play('pop');
    /* Cartoon squash, then a ring of air snaps out of the tap. */
    gsap.fromTo(host, { scale: 0.9 }, { scale: 1.06, duration: 0.24, yoyo: true, repeat: 1, ease: 'power2.out' });
    const ring = document.createElement('span');
    ring.className = 'sky-puff-ring';
    host.appendChild(ring);
    gsap.fromTo(ring, { scale: 0.25, opacity: 0.9 }, {
      scale: 1.9, opacity: 0, duration: 0.8, ease: 'power2.out', onComplete: () => ring.remove(),
    });
    for (let i = 0; i < 6; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'sky-puff';
      host.appendChild(dot);
      gsap.set(dot, { x: 0, y: 0, opacity: 0.9, scale: 0.6 + Math.random() * 0.8 });
      gsap.to(dot, {
        x: (Math.random() - 0.5) * 120,
        y: -30 - Math.random() * 70,
        opacity: 0,
        duration: 0.9 + Math.random() * 0.5,
        ease: 'power2.out',
        onComplete: () => dot.remove(),
      });
    }
  };

  return (
    <>
      <div className="sky" ref={rootRef} aria-hidden="true">
        <div className="sky-plate" />

        <div className="sky-world" ref={worldRef}>
          <div className="sky-bloom" ref={bloomRef} />
          <div className="sky-streak" />
          <div className="sky-godrays" />

          <div className="sky-layer" data-depth="0.18">
            <div className="sky-item sky-item--distant">
              <img className="sky-cut" src="/clouds/cloud-c.png" alt="" />
            </div>
          </div>

          <div className="sky-layer" data-depth="0.34">
            <div className="sky-item sky-item--far">
              <img className="sky-cut" src="/clouds/cloud-a.png" alt="" />
            </div>
            <div className="sky-item sky-item--far2">
              <img className="sky-cut" src="/clouds/cloud-c.png" alt="" />
            </div>
          </div>

          <div className="sky-layer" data-depth="0.56">
            <div className="sky-item sky-item--mid">
              <div className="sky-cloud-hit" onClick={puff} role="presentation">
                <img className="sky-cut" src="/clouds/cloud-a.png" alt="" />
              </div>
            </div>
            <div className="sky-item sky-item--mid2">
              <div className="sky-cloud-hit" onClick={puff} role="presentation">
                <img className="sky-cut" src="/clouds/cloud-c.png" alt="" />
              </div>
            </div>
          </div>

          <div className="sky-layer" data-depth="0.85">
            <div className="sky-item sky-item--near">
              <div className="sky-cloud-hit" onClick={puff} role="presentation">
                <img className="sky-cut" src="/clouds/cloud-bank.png" alt="" />
              </div>
            </div>
            <div className="sky-item sky-item--near2">
              <img className="sky-cut" src="/clouds/cloud-a.png" alt="" />
            </div>
          </div>
        </div>

        <div className="sky-haze" />
        <div className="sky-window" ref={windowRef} aria-hidden="true" />
        <div className="sky-warm" />
        <div className="sky-scrim" />
        <PaperPlane />

        <SkyBirds mode="hero" ready={ready} />

        <div className="sky-vignette" />
      </div>
      {children}
    </>
  );
}
