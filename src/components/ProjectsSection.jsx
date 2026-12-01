import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextReveal, Cloud } from './ExperienceTimeline';
import ProjectBox from './ProjectBox';

gsap.registerPlugin(ScrollTrigger);

/* The crate sits on paper and hands over to Skills on a torn sheet edge
   (see RippedSeam), so the only clouds in this section are the ones hanging
   across the seam with Experience. */
export default function ProjectsSection() {
  const topRef = useRef(null);

  /* The top band is the mirror of Experience's: the same cut-outs, the same
     bank, hanging off the seam so the sky never stops. */
  useEffect(() => {
    const wrap = topRef.current;
    if (!wrap) return undefined;
    const targets = [
      ...wrap.querySelectorAll('.cloud-art'),
      wrap.querySelector('.projects-cloud-bank'),
    ].filter(Boolean);
    if (!targets.length) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
      return undefined;
    }

    const tween = gsap.fromTo(
      targets,
      { y: -50, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        ease: 'none',
        stagger: 0.12,
        scrollTrigger: {
          trigger: wrap,
          start: 'top bottom',
          end: 'top 55%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      },
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <div id="work">
      <div className="projects-clouds-top" ref={topRef} aria-hidden="true">
        <Cloud id="w5" className="projects-cloud pc-t1" />
        <Cloud id="w6" className="projects-cloud pc-t2" />
        <Cloud id="w7" className="projects-cloud pc-t3" />
        <span className="projects-cloud-bank projects-cloud-bank--top">
          <span className="projects-cloud-bank-inner"><i /><i /><i /><i /><i /></span>
        </span>
      </div>

      <section className="projects-head">
        <span className="typewriter-terminal-tag">&gt;_ work.dir</span>
        <h2 className="projects-title">
          <TextReveal delay={0.05}>Projects</TextReveal>
        </h2>
        <p className="projects-sub">
          Real products, live in people&apos;s pockets. Pick a card from the box.
        </p>
      </section>

      <ProjectBox />
    </div>
  );
}
