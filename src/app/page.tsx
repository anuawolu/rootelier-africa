"use client";

import Image from "next/image";
import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";

const YOUTUBE_SERIES_URL = "https://www.youtube.com/@RootelierAfrica";
const SERIES_THUMB_SRC = "/series/thumbnail.jpeg";

const SHUFFLE_MATERIALS = [
  {
    label: "Pottery",
    src: "/materials/pottery.jpeg",
    origin: "Origin — Suame, Ghana · Est. 1700s",
    caption:
      "Hand-thrown clay vessels, shaped on the wheel and fired using techniques passed through generations.",
  },
  {
    label: "Basketry",
    src: "/materials/basketry.jpeg",
    origin: "Origin — Bolgatanga, Ghana · Est. 1800s",
    caption:
      "Palm fronds woven by hand into baskets, each pattern carrying its own regional signature.",
  },
  {
    label: "Weaving",
    src: "/materials/weaving.jpeg",
    origin: "Origin — Kano, Nigeria · Est. 1500s",
    caption:
      "Strip-woven cloth on traditional looms, threads dyed in deep indigo before they meet the frame.",
  },
  {
    label: "Wood carving",
    src: "/materials/wood-carving.jpeg",
    origin: "Origin — Esie, Nigeria · Est. 1900s",
    caption:
      "Utensils and vessels carved from teak, sanded smooth and finished by hand.",
  },
] as const;

type ShuffleRole = "main" | "thumb" | "hidden" | "out";

/** Role progression for each tile: main → out → hidden → thumb → main */
const ROLE_CYCLE: ShuffleRole[] = ["main", "out", "hidden", "thumb"];
/** Starting offset in ROLE_CYCLE for materials [0..3] */
const ROLE_START = [0, 3, 2, 1] as const;

function roleForMaterial(step: number, materialIndex: number): ShuffleRole {
  return ROLE_CYCLE[(ROLE_START[materialIndex] + step) % ROLE_CYCLE.length];
}

const SHUFFLE_INTERVAL_MS = 4200;
const SHUFFLE_TRANSFORM_MS = 1400;
/** Intro: photos fade in first; the caption follows once they have settled. */
const CAPTION_DELAY_MS = 1100;

type TileMotion = "exiting" | "snap";

/** R with a leaf for a leg, inside a round badge. The badge is part of the SVG, so it scales as one piece. */
function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="logo-badge-bg" cx="50" cy="50" r="50" />
      <path
        className="logo-badge-fg"
        fillRule="evenodd"
        transform="translate(16.26 80.46) scale(0.0883)"
        d="M219 -358H330.6C346.5 -80.2 542.8 33.5 712 6C653 -205.4 532.2 -326.8 410.2 -361.6Q428.7 -368.3 446 -378.5Q486 -402 511 -440.5Q536 -479 536 -530Q536 -584 513 -617.5Q490 -651 452.5 -669Q415 -687 371 -693.5Q327 -700 284 -700H52L54 -688Q88 -688 107.5 -682Q127 -676 136 -656Q145 -636 147.5 -594Q150 -552 150 -479V-226Q150 -153 147.5 -110Q145 -67 136 -46Q127 -25 107.5 -18.5Q88 -12 54 -12L52 0H320L318 -12Q284 -12 264.5 -18.5Q245 -25 235 -46Q225 -67 222 -110Q219 -153 219 -226ZM219 -677H284Q367 -677 412.5 -640Q458 -603 458 -528Q458 -471 433.5 -436.5Q409 -402 369 -386Q329 -370 282 -370H219ZM376 -304C474 -262 576 -170 656 -36C558 -142 446 -230 376 -304Z"
      />
    </svg>
  );
}

type SocialLink = { label: string; href: string | null; icon: ReactNode };

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

const SOCIAL_LINKS: SocialLink[] = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/rootelierafrica",
    icon: (
      <svg {...iconProps}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@RootelierAfrica",
    icon: (
      <svg {...iconProps}>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com/rootelierafrica",
    icon: (
      <svg {...iconProps}>
        <path d="M4.5 4.5l15 15M19.5 4.5l-15 15" />
      </svg>
    ),
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@rootelierafrica",
    icon: (
      <svg {...iconProps}>
        <path d="M14 3.5v11.2a3.7 3.7 0 1 1-3.7-3.7" />
        <path d="M14 3.5c.3 2.4 1.9 4 4.5 4.2" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/rootelier-africa-519b69372/",
    icon: (
      <svg {...iconProps}>
        <path d="M6.5 10v7.5M6.5 6.6v.1" />
        <path d="M11 17.5V10M11 13a3 3 0 0 1 6 0v4.5" />
      </svg>
    ),
  },
];

function SocialLinks() {
  return (
    <ul className="social-links" aria-label="Rootelier Africa on social media">
      {SOCIAL_LINKS.map(({ label, href, icon }) => (
        <li key={label}>
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer me" aria-label={label}>
              {icon}
            </a>
          ) : (
            <span className="social-placeholder" aria-label={`${label} (coming soon)`} title="Coming soon">
              {icon}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [formStatus, setFormStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [shuffleStep, setShuffleStep] = useState(0);
  const [captionVisible, setCaptionVisible] = useState(false);
  const [stageReady, setStageReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Slide-over stack: a panel taller than the screen pins only once its bottom
  // (and its buttons) have scrolled into view, then the next panel slides over.
  useEffect(() => {
    const panels = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".slide-up:not(.contact):not(.site-footer), .hero",
      ),
    );
    const update = () => {
      const viewport = window.innerHeight;
      panels.forEach((panel) => {
        const top = Math.min(0, viewport - panel.offsetHeight);
        panel.style.top = `${top}px`;
      });
    };
    update();
    const observer = new ResizeObserver(update);
    panels.forEach((panel) => observer.observe(panel));
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  const [captionMaterial, setCaptionMaterial] = useState<
    (typeof SHUFFLE_MATERIALS)[number]
  >(SHUFFLE_MATERIALS[0]);
  const [tileMotion, setTileMotion] = useState<Record<number, TileMotion>>(
    {},
  );
  const captionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const shuffleStepRef = useRef(0);

  function tileClassName(index: number) {
    const motion = tileMotion[index];
    if (motion === "exiting") return "hero-tile is-exiting";
    if (motion === "snap") return "hero-tile is-hidden is-snap";
    return `hero-tile is-${roleForMaterial(shuffleStep, index)}`;
  }

  // Intro, step 1: wait for the featured photo, then fade the photos in.
  useEffect(() => {
    let done = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const markReady = () => {
      if (done) return;
      done = true;
      requestAnimationFrame(() => setStageReady(true));
    };

    const main = document.querySelector<HTMLImageElement>(
      ".hero-tile.is-main img",
    );
    if (!main || main.complete) {
      markReady();
    } else {
      main.addEventListener("load", markReady, { once: true });
      timers.push(setTimeout(markReady, 2500)); // never leave the hero blank
    }

    return () => {
      done = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  // Intro, step 2: once the photos are in, bring the caption in after them.
  useEffect(() => {
    if (!stageReady) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = setTimeout(
      () => setCaptionVisible(true),
      prefersReduced ? 0 : CAPTION_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [stageReady]);

  useEffect(() => {
    // Intro, step 3: the shuffle only starts after the intro has played.
    if (!stageReady) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    function beginLeftExit(exitingIndices: number[]) {
      setTileMotion((current) => {
        const updated = { ...current };
        exitingIndices.forEach((index) => {
          updated[index] = "exiting";
        });
        return updated;
      });

      const timer = setTimeout(() => {
        setTileMotion((current) => {
          const updated = { ...current };
          exitingIndices.forEach((index) => {
            updated[index] = "snap";
          });
          return updated;
        });

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTileMotion((current) => {
              const updated = { ...current };
              exitingIndices.forEach((index) => {
                delete updated[index];
              });
              return updated;
            });
          });
        });
      }, SHUFFLE_TRANSFORM_MS);

      exitTimersRef.current.push(timer);
    }

    function materialForMain(step: number) {
      return (
        SHUFFLE_MATERIALS[
          SHUFFLE_MATERIALS.findIndex(
            (_, index) => roleForMaterial(step, index) === "main",
          )
        ] ?? SHUFFLE_MATERIALS[0]
      );
    }

    function advanceShuffle() {
      const prev = shuffleStepRef.current;
      const next = (prev + 1) % SHUFFLE_MATERIALS.length;
      shuffleStepRef.current = next;

      const exitingIndices: number[] = [];
      for (let index = 0; index < SHUFFLE_MATERIALS.length; index += 1) {
        if (
          roleForMaterial(prev, index) === "out" &&
          roleForMaterial(next, index) === "hidden"
        ) {
          exitingIndices.push(index);
        }
      }

      if (exitingIndices.length && !prefersReduced) {
        beginLeftExit(exitingIndices);
      }

      if (prefersReduced) {
        setShuffleStep(next);
        setCaptionMaterial(materialForMain(next));
        setCaptionVisible(true);
        return;
      }

      // Hide caption quickly; keep it gone until the photo settle finishes
      setCaptionVisible(false);
      setShuffleStep(next);

      if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
      captionTimerRef.current = setTimeout(() => {
        // Frames have stopped — swap copy, then fade caption in
        setCaptionMaterial(materialForMain(next));
        requestAnimationFrame(() => {
          setCaptionVisible(true);
        });
        captionTimerRef.current = null;
      }, SHUFFLE_TRANSFORM_MS);
    }

    const intervalId = setInterval(() => {
      advanceShuffle();
    }, SHUFFLE_INTERVAL_MS);

    return () => {
      clearInterval(intervalId);
      if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
      exitTimersRef.current.forEach(clearTimeout);
      exitTimersRef.current = [];
    };
  }, [stageReady]);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    setFormStatus("loading");
    setFormError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setFormStatus("error");
        setFormError(
          payload?.error ?? "Unable to send your message. Please try again.",
        );
        return;
      }

      form.reset();
      setFormStatus("success");
    } catch {
      setFormStatus("error");
      setFormError("Unable to send your message. Please try again.");
    }
  }

  return (
    <div ref={pageRef}>
      <div className="grain" aria-hidden="true" />

      <main>
        <header className="site-header">
          <a className="hero-logo" href="#top" aria-label="Rootelier Africa — home">
            <LogoMark className="logo-mark" />
            <span>Rootelier Africa</span>
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
              focusable="false"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
          <nav
            id="primary-nav"
            className={`site-nav${menuOpen ? " is-open" : ""}`}
            aria-label="Primary"
          >
            <ul className="hero-nav-links" onClick={() => setMenuOpen(false)}>
              <li>
                <a href="#about">About</a>
              </li>
              <li>
                <a href="#series">Series</a>
              </li>
              <li>
                <a
                  href="https://rootelierafrica.substack.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Articles
                </a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
            </ul>
          </nav>
        </header>

        <section className="hero" id="top" aria-label="Rootelier">
          <div className="hero-body">
            <div className="hero-shuffle">
              <div
                className={`hero-stage${stageReady ? " is-ready" : ""}`}
                aria-hidden="true"
              >
                {SHUFFLE_MATERIALS.map((material, index) => (
                  <figure
                    key={material.label}
                    className={tileClassName(index)}
                  >
                    <Image
                      className="hero-tile-image"
                      src={material.src}
                      alt=""
                      fill
                      sizes="(max-width: 720px) 280px, 480px"
                      priority={index === 0}
                    />
                    <figcaption>{material.label}</figcaption>
                  </figure>
                ))}
              </div>

              <div
                className={`hero-caption${captionVisible ? " is-visible" : ""}`}
              >
                <p className="hero-caption-name">{captionMaterial.label}</p>
                <p className="hero-caption-origin">{captionMaterial.origin}</p>
                <p className="hero-caption-copy">{captionMaterial.caption}</p>
              </div>
            </div>
          </div>
        </section>

        <section
          className="slide-up story"
          id="story"
          aria-labelledby="story-heading"
        >
          <div className="story-brand-wrap">
            <h1 id="story-heading" className="story-brand">
              ROOTELIER AFRICA
            </h1>
          </div>
        </section>

        <section
          className="slide-up section about"
          id="about"
          aria-labelledby="about-heading"
        >
          <div className="wrap about-grid">
            <div className="reveal">
              <span className="section-label">About us</span>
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
                <p className="about-aside-attr">— Anu Awolu, Founder</p>
              </aside>
            </div>
          </div>
        </section>

        <section
          className="slide-up section series"
          id="series"
          aria-labelledby="series-heading"
        >
          <div className="wrap series-grid">
            <div className="series-copy reveal">
              <span className="section-label">New Series</span>
              <h2 id="series-heading">From workshop to screen</h2>
              <p className="lede">
                Follow makers and material innovators across the continent —
                short films that sit with process, place, and the businesses
                building on tradition.
              </p>
            </div>

            <div className="series-actions reveal reveal-delay-1">
                <a
                  className="btn btn-primary"
                  href={YOUTUBE_SERIES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Watch on YouTube
                  <svg
                    className="btn-arrow"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M7 17L17 7M8 7h9v9" />
                  </svg>
                </a>
                <a
                  className="btn btn-series-secondary"
                  href={YOUTUBE_SERIES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View all episodes
                </a>
            </div>

            <a
              className="series-panel reveal reveal-delay-2"
              href={YOUTUBE_SERIES_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Rootelier Africa series on YouTube"
            >
              <Image
                className="series-thumb"
                src={SERIES_THUMB_SRC}
                alt="Rootelier Africa series episode thumbnail"
                fill
                sizes="(max-width: 860px) 100vw, 40vw"
              />
              <span className="play" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor" />
                </svg>
              </span>
            </a>
          </div>
        </section>

        <section
          className="slide-up section contact"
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
                  disabled={formStatus === "loading"}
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
                  disabled={formStatus === "loading"}
                />
              </div>
              <div className="field">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  required
                  placeholder="What are you making, and how can we collaborate?"
                  disabled={formStatus === "loading"}
                />
              </div>
              <button
                className="btn btn-primary"
                type="submit"
                disabled={formStatus === "loading"}
              >
                {formStatus === "loading" ? "Sending…" : "Send message"}
              </button>
              {formStatus === "success" ? (
                <p className="form-status" role="status">
                  Thank you — we will be in touch soon.
                </p>
              ) : null}
              {formStatus === "error" && formError ? (
                <p className="form-status form-status-error" role="alert">
                  {formError}
                </p>
              ) : null}
            </form>
          </div>
        </section>

        <footer className="slide-up site-footer">
          <div className="wrap footer-row">
            <p className="footer-brand">
              <LogoMark className="logo-mark" />
              <span>Rootelier Africa</span>
            </p>
            <SocialLinks />
            <p className="footer-meta">
              {new Date().getFullYear()} © Rootelier Africa
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
