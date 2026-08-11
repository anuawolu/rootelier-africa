"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

const MATERIALS = [
  {
    title: "Textiles",
    description:
      "Woven cloths, resist-dyed patterns, and hand-spun fibers that carry lineage into modern garments and interiors.",
    swatch: "swatch-textiles",
  },
  {
    title: "Basketry",
    description:
      "Coil, plait, and weave techniques that turn grass, raffia, and palm into vessels of daily life and design.",
    swatch: "swatch-basketry",
  },
  {
    title: "Pottery",
    description:
      "Earth shaped by fire — functional vessels and sculptural forms rooted in regional clay traditions.",
    swatch: "swatch-pottery",
  },
  {
    title: "Wood carving",
    description:
      "Carved stools, masks, and furniture where grain, tool marks, and ceremony meet contemporary craft.",
    swatch: "swatch-wood",
  },
] as const;

const YOUTUBE_SERIES_URL = "https://www.youtube.com/@RootelierAfrica";

export default function Home() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const nodes = root.querySelectorAll<HTMLElement>(".reveal");

    if (prefersReduced) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  }

  return (
    <div ref={pageRef}>
      <div className="grain" aria-hidden="true" />

      <header className="site-header">
        <div className="wrap">
          <nav aria-label="Primary">
            <ul className="nav-links">
              <li>
                <a href="#about">About</a>
              </li>
              <li>
                <a href="#materials">Materials</a>
              </li>
              <li>
                <a href="#series">Series</a>
              </li>
            </ul>
          </nav>
          <a className="nav-cta" href="#contact">
            Partner with us
          </a>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-brand">
          <div className="wrap hero-inner hero-enter">
            <p className="brand" id="hero-brand">
              Rootelier
              <span>Africa</span>
            </p>
            <h1>The stories inside every material.</h1>
            <p className="hero-intro">
              A design-led storytelling platform exploring African textiles,
              basketry, pottery, and wood carving — and the businesses shaping
              them into modern products.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#materials">
                Explore materials
              </a>
              <a className="btn btn-ghost" href="#series">
                Watch the series
              </a>
            </div>
          </div>
        </section>

        <section className="section about" id="about" aria-labelledby="about-heading">
          <div className="wrap about-grid">
            <div className="reveal">
              <span className="section-label">About</span>
              <h2 id="about-heading">Rooted in craft. Made for now.</h2>
            </div>
            <div className="about-copy">
              <div className="reveal reveal-delay-1">
                <p>
                  Rootelier Africa documents the makers, materials, and
                  businesses translating African craft into contemporary design.
                  We look closely at process — dye pits, coil baskets, kiln fire,
                  chisel marks — so the people behind the products stay visible.
                </p>
                <p>
                  Our mission is to{" "}
                  <strong>
                    connect cultural memory with modern enterprise
                  </strong>
                  : giving designers, founders, and curious audiences a richer
                  vocabulary for African material culture.
                </p>
              </div>
              <aside className="about-aside reveal reveal-delay-2">
                <p>
                  Every thread, coil, vessel, and carved form holds a story worth
                  telling carefully.
                </p>
              </aside>
            </div>
          </div>
        </section>

        <section
          className="section materials"
          id="materials"
          aria-labelledby="materials-heading"
        >
          <div className="wrap">
            <div className="materials-head reveal">
              <span className="section-label">Materials</span>
              <h2 id="materials-heading">Four craft languages we follow</h2>
              <p className="lede">
                From loom to lathe, these materials shape the stories we tell —
                and the businesses bringing them into new rooms, wardrobes, and
                markets.
              </p>
            </div>

            <div className="material-grid">
              {MATERIALS.map((material, index) => (
                <article
                  key={material.title}
                  className={`material-card reveal reveal-delay-${index % 3}`}
                >
                  <div
                    className={`material-swatch ${material.swatch}`}
                    aria-hidden="true"
                  />
                  <h3>{material.title}</h3>
                  <p>{material.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section series" id="series" aria-labelledby="series-heading">
          <div className="wrap series-grid">
            <div className="reveal">
              <span className="section-label">New Series</span>
              <h2 id="series-heading">From workshop to screen</h2>
              <p className="lede">
                Follow makers and material innovators across the continent —
                short films that sit with process, place, and the businesses
                building on tradition.
              </p>
              <a
                className="btn btn-primary"
                href={YOUTUBE_SERIES_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Watch on YouTube
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            <a
              className="series-panel reveal reveal-delay-1"
              href={YOUTUBE_SERIES_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Rootelier Africa series on YouTube"
            >
              <span className="play" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor" />
                </svg>
              </span>
            </a>
          </div>
        </section>

        <section
          className="section contact"
          id="contact"
          aria-labelledby="contact-heading"
        >
          <div className="wrap contact-grid">
            <div className="contact-copy reveal">
              <span className="section-label">Partnerships</span>
              <h2 id="contact-heading">Build with us</h2>
              <p className="lede">
                Brands, makers, and cultural partners — if you work with African
                materials and want to tell that story with care, we would love to
                hear from you.
              </p>
              <p className="contact-note">
                Tell us who you are and what you make. We read every note.
              </p>
            </div>

            <form className="contact-form reveal reveal-delay-1" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Your name"
                />
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@studio.com"
                />
              </div>
              <div className="field">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  required
                  placeholder="What are you making, and how can we collaborate?"
                />
              </div>
              <button className="btn btn-primary" type="submit">
                Send message
              </button>
              {submitted ? (
                <p className="form-status" role="status">
                  Thank you — we will be in touch soon.
                </p>
              ) : null}
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-row">
          <p className="footer-brand">Rootelier Africa</p>
          <p className="footer-meta">
            © {new Date().getFullYear()} · Stories in every material
          </p>
        </div>
      </footer>
    </div>
  );
}
