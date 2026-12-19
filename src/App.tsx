import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SmoothScroll } from './components/SmoothScroll';
import { VantaBackdrop } from './components/VantaBackdrop';
import { TwistingSculpture } from './components/TwistingSculpture';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CONCEPT_SPECS = [
  { key: 'Input Pipeline', value: 'Lenis Inertial Virtual Scroll' },
  { key: 'Frame Authority', value: 'GSAP Ticker · Zero Lag Smoothing' },
  { key: 'Surface Shader', value: 'Iridescent Chrome + Fresnel Rim' },
  { key: 'Atmosphere', value: 'Vanta.js WebGL Volumetric Fog' },
];

const FEATURE_CARDS = [
  {
    index: '01',
    tag: 'SCRUBBED CHOREOGRAPHY',
    title: 'Continuous Scroll Kinematics',
    body: 'Every pixel of scroll drives rotation, focal depth, and lateral framing with scrubbed temporal damping.',
  },
  {
    index: '02',
    tag: 'PARAMETRIC GEOMETRY',
    title: 'Analytic Möbius Topology',
    body: 'High-segment surface generation with central-difference normals eliminates polygon facets and UV seams.',
  },
  {
    index: '03',
    tag: 'LAYERED COMPOSITION',
    title: 'Three-Plane Depth Stack',
    body: 'Volumetric fog, transparent Three.js sculpture, and hairline editorial typography compose in real time.',
  },
];

export function App() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Top navbar live scroll-progress bar
      gsap.to('.scroll-progress-bar', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#editorial-root',
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });

      // Hero load mask-reveal
      gsap.from('.hero-mask-reveal', {
        yPercent: 110,
        opacity: 0,
        duration: 1.1,
        stagger: 0.1,
        ease: 'power4.out',
        delay: 0.1,
      });

      gsap.from('.hero-fade-in', {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.35,
      });

      // Scroll-triggered text mask-reveals for Concept, Features, and Finale
      gsap.utils.toArray<HTMLElement>('.reveal-group').forEach((group) => {
        const lines = group.querySelectorAll('.scroll-mask-reveal');
        if (lines.length === 0) return;

        gsap.from(lines, {
          yPercent: 110,
          opacity: 0,
          duration: 0.95,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: group,
            start: 'top 80%',
            once: true,
          },
        });
      });

      // Section 3: Glassmorphic cards stagger reveal
      gsap.from('.glass-card', {
        y: 44,
        opacity: 0,
        duration: 0.85,
        stagger: 0.16,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#features',
          start: 'top 72%',
          once: true,
        },
      });
    },
    { scope: rootRef }
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <SmoothScroll>
      <div ref={rootRef}>
        {/* Layer 0: Vanta.js Atmospheric Backdrop */}
        <VantaBackdrop />

        {/* Layer 1: Fixed Three.js Twisting Möbius Sculpture */}
        <TwistingSculpture scrollContainerSelector="#editorial-root" />

        {/* Fixed Top Navbar with Live Scroll Progress */}
        <header className="navbar">
          <a
            href="#hero"
            className="nav-brand"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('hero');
            }}
          >
            <span className="nav-dot" />
            <span>Kinetic Lab</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            <a
              href="#concept"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('concept');
              }}
            >
              01 Concept
            </a>
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('features');
              }}
            >
              02 Features
            </a>
            <a
              href="#finale"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('finale');
              }}
            >
              03 Finale
            </a>
          </nav>

          <span className="nav-meta">Motion · WebGL · Lenis</span>

          <div className="scroll-progress-track" aria-hidden="true">
            <div className="scroll-progress-bar" />
          </div>
        </header>

        {/* Layer 2: Lenis-Style Editorial UI */}
        <main id="editorial-root" className="editorial-root">
          {/* Section 1: Hero */}
          <section id="hero" className="editorial-section hero-section">
            <div className="hero-top-meta hero-fade-in">
              <span className="mono-label">ISSUE 01 // SCROLL-DRIVEN STUDY</span>
              <span className="mono-label">
                STATUS: <span className="accent-text">ACTIVE</span>
              </span>
            </div>

            <div className="hero-headline-wrap">
              <h1 className="hero-display">
                <span className="mask-line">
                  <span className="mask-inner hero-mask-reveal">Kinetic</span>
                </span>
                <span className="mask-line">
                  <span className="mask-inner hero-mask-reveal">
                    Motion <span className="accent-text">&amp;</span>
                  </span>
                </span>
                <span className="mask-line">
                  <span className="mask-inner hero-mask-reveal">
                    Interaction Lab
                  </span>
                </span>
              </h1>
            </div>

            <div className="hero-footer-grid">
              <div className="hero-stat hero-fade-in">
                <span className="mono-label">00 / THESIS</span>
                <p>
                  Precision scroll choreography binding volumetric WebGL shaders
                  and parametric chrome geometry to inertial scroll.
                </p>
              </div>
              <div className="hero-stat hero-fade-in">
                <span className="mono-label">01 / STACK</span>
                <p>
                  Lenis smooth scroll, GSAP ScrollTrigger scrub, Three.js studio
                  lighting, and Vanta atmospheric fog.
                </p>
              </div>
              <div className="hero-stat hero-fade-in">
                <span className="mono-label">02 / DIRECTIVE</span>
                <p>Scroll down to twist, frame, and inspect the form.</p>
              </div>
            </div>
          </section>

          {/* Section 2: Concept */}
          <section id="concept" className="editorial-section concept-section">
            <div className="concept-grid">
              <div className="concept-copy reveal-group">
                <span className="mono-label">
                  <span className="accent-text">01</span> / Concept
                </span>
                <h2 className="section-display">
                  <span className="mask-line">
                    <span className="mask-inner scroll-mask-reveal">
                      Sculpted by
                    </span>
                  </span>
                  <span className="mask-line">
                    <span className="mask-inner scroll-mask-reveal">
                      scroll inertia.
                    </span>
                  </span>
                </h2>
                <p className="editorial-lead">
                  Instead of treating WebGL as a passive background, the ribbon
                  responds as a physical counterweight to your scroll velocity—
                  rotating 180 degrees and clearing space for editorial cadence.
                </p>

                <div className="spec-table">
                  {CONCEPT_SPECS.map((spec) => (
                    <div key={spec.key} className="spec-row">
                      <span className="spec-key">{spec.key}</span>
                      <span className="spec-val">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Features */}
          <section id="features" className="editorial-section features-section">
            <div className="features-layout">
              <div className="features-column">
                <div className="features-header reveal-group">
                  <span className="mono-label">
                    <span className="accent-text">02</span> / Architecture
                  </span>
                  <h2 className="section-display">
                    <span className="mask-line">
                      <span className="mask-inner scroll-mask-reveal">
                        Three-layer
                      </span>
                    </span>
                    <span className="mask-line">
                      <span className="mask-inner scroll-mask-reveal">
                        depth engine.
                      </span>
                    </span>
                  </h2>
                </div>

                <div className="glass-stack">
                  {FEATURE_CARDS.map((card) => (
                    <article key={card.index} className="glass-card">
                      <div className="glass-card-top">
                        <span className="glass-card-index">{card.index}</span>
                        <span className="mono-label">{card.tag}</span>
                      </div>
                      <h3>{card.title}</h3>
                      <p>{card.body}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Finale / CTA */}
          <section id="finale" className="editorial-section finale-section">
            <div className="finale-center reveal-group">
              <span className="mono-label">
                <span className="accent-text">03</span> / Finale
              </span>
              <h2 className="finale-display">
                <span className="mask-line">
                  <span className="mask-inner scroll-mask-reveal">
                    Motion as
                  </span>
                </span>
                <span className="mask-line">
                  <span className="mask-inner scroll-mask-reveal">
                    typography.
                  </span>
                </span>
              </h2>
              <p className="finale-sub">
                Built as a modular kinetic foundation—swap copy, shaders, or
                scroll keyframes without breaking the render pipeline.
              </p>
              <button
                type="button"
                className="cta-button"
                onClick={() => scrollToSection('hero')}
              >
                <span>Return to Top</span>
                <span className="accent-text">↑</span>
              </button>
            </div>

            <footer className="finale-footer">
              <span className="mono-label">
                KINETIC MOTION &amp; INTERACTION LAB
              </span>
              <span className="mono-label">
                LENIS · GSAP SCROLLTRIGGER · THREE.JS · VANTA
              </span>
            </footer>
          </section>
        </main>
      </div>
    </SmoothScroll>
  );
}

export default App;
