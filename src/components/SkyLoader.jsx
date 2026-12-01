import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import TornEdge from './TornEdge';
import SkyBirds from './SkyBirds';
import { play } from '../lib/sound';

const PAPER = '#F4F5F7';

const pad = (value) => String(value).padStart(3, '0');

/* Title card: a wordmark on paper, a small flock of cartoon birds crossing it,
   and after a full three seconds the sheet tears along its own rip and the two
   halves part to hand over to the live hero.

   Only two things are set on the sheet — the name and the word "portfolio" —
   so the hold reads in one glance and the counter and its track carry the
   waiting. The split is slow and starts a beat late on the lower half, so the
   paper looks torn rather than parted. */
export default function SkyLoader({ onDone, onGone }) {
  const rootRef = useRef(null);
  const contentRef = useRef(null);
  const topRef = useRef(null);
  const bottomRef = useRef(null);
  const fillRef = useRef(null);
  const countRef = useRef(null);
  const flockRef = useRef(null);
  const doneRef = useRef(false);
  const tlRef = useRef(null);

  /* Two beats, not one: `onDone` wakes the hero at 3.0s so its copy enters
     behind the opening sheet, and only `onGone` (once the halves have cleared
     the screen) takes the loader out of the tree. Unmounting on `onDone` used
     to make the paper vanish instead of tear. */
  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone?.();
  }, [onDone]);

  const done = useCallback(() => {
    finish();
    onGone?.();
  }, [finish, onGone]);

  const skip = useCallback(() => {
    if (doneRef.current) return;
    const tl = tlRef.current;
    if (tl) tl.progress(1);
    done();
  }, [done]);

  /* One writer for both halves of the readout, so the bar and the number can
     never disagree. */
  const paint = useCallback((value) => {
    const pct = Math.max(1, Math.min(100, Math.round(value)));
    if (countRef.current) countRef.current.textContent = pad(pct);
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${pct / 100})`;
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      paint(100);
      const fade = gsap.to(root, { autoAlpha: 0, duration: 0.36, delay: 0.04, ease: 'power1.out' });
      const timer = window.setTimeout(done, 400);
      return () => {
        window.clearTimeout(timer);
        fade.kill();
      };
    }

    const counter = { value: 0 };
    const tl = gsap.timeline();
    tlRef.current = tl;

    tl.fromTo('.tl-brand', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.62, ease: 'power3.out' }, 0.08)
      .fromTo('.tl-portfolio', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.24)
      .fromTo('.tl-progress', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.34)
      /* Linear, all the way: a percentage that crawls and then rushes reads as
         a fake. It runs the whole hold and lands on 100 a beat before the tear. */
      .to(
        counter,
        {
          value: 100,
          duration: 2.86,
          ease: 'none',
          onUpdate: () => paint(counter.value),
        },
        0.04,
      )
      /* 100% gets its own small arrival, so the hold ends on a beat rather than
         a number that simply stops moving. */
      .add(() => paint(100), 2.9)
      .to(fillRef.current, { boxShadow: '0 0 14px rgba(246, 36, 64, 0.55)', duration: 0.14, ease: 'power1.out' }, 2.9)
      .to('.tl-count', { color: '#08243c', duration: 0.14, ease: 'power1.out' }, 2.9)
      .to(contentRef.current, { opacity: 0, y: -18, duration: 0.32, ease: 'power2.in' }, 2.94)
      .add(() => play('whoosh'), 2.94)
      .add(() => flockRef.current?.exit(), 2.96)
      /* Hero goes live on the third second, as the paper starts to part. */
      .add(finish, 3.0)
      /* 1.35s, and the lower half leaves a beat later: a torn sheet never parts
         perfectly symmetrically, and that lag is what makes it read as a tear
         instead of a sliding door. The extra travel (-108/108) carries the 34px
         rip overhang off screen so the halves do not lean on the fade. */
      .to(topRef.current, { yPercent: -108, duration: 1.35, ease: 'power2.inOut' }, 3.0)
      .to(bottomRef.current, { yPercent: 108, duration: 1.35, ease: 'power2.inOut' }, 3.08)
      .to(root, { autoAlpha: 0, duration: 0.3, ease: 'power1.out' }, 4.14)
      .add(() => onGone?.(), 4.44);

    return () => {
      tl.kill();
      tlRef.current = null;
    };
  }, [finish, done, onGone, paint]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Enter' || event.key === 'Escape' || event.key === ' ') skip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [skip]);

  return (
    <div className="title-loader" ref={rootRef} aria-hidden="true" onClick={skip}>
      <div className="tl-half tl-half--top" ref={topRef}>
        <TornEdge className="tl-rip tl-rip--bottom" edge="top" fill={PAPER} shadow={false} rim="transparent" />
      </div>
      <div className="tl-half tl-half--bottom" ref={bottomRef}>
        <TornEdge className="tl-rip tl-rip--top" edge="bottom" fill={PAPER} shadow={false} rim="transparent" />
      </div>

      <div className="title-loader__content" ref={contentRef}>
        <div className="tl-center">
          <div className="tl-brand">Sujith<span className="tl-dot">.</span></div>
          <p className="tl-portfolio">Portfolio</p>

          <div className="tl-progress">
            <span className="tl-track">
              <span className="tl-fill" ref={fillRef} />
            </span>
            <span className="tl-count"><span ref={countRef}>001</span>%</span>
          </div>
        </div>
      </div>

      <SkyBirds mode="loader" ref={flockRef} />
    </div>
  );
}
