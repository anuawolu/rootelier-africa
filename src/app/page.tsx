"use client";

import Image from "next/image";
import { FormEvent, useEffect, useRef, useState } from "react";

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

type TileMotion = "exiting" | "snap";

export default function Home() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [formStatus, setFormStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [shuffleStep, setShuffleStep] = useState(0);
  const [captionVisible, setCaptionVisible] = useState(true);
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

  useEffect(() => {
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
  }, []);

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
          <a className="hero-logo" href="#top">
            Rootelier Africa
          </a>
          <nav aria-label="Primary">
            <ul className="hero-nav-links">
              <li>
                <a href="#about">About</a>
              </li>
              <li>
                <a href="#series">Series</a>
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
              <div className="hero-stage" aria-hidden="true">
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
            <h2 id="story-heading" className="story-brand">
              ROOTELIER AFRICA
            </h2>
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
            <div className="reveal">
              <span className="section-label">New Series</span>
              <h2 id="series-heading">From workshop to screen</h2>
              <p className="lede">
                Follow makers and material innovators across the continent —
                short films that sit with process, place, and the businesses
                building on tradition.
              </p>
              <div className="series-actions">
                <a
                  className="btn btn-primary"
                  href={YOUTUBE_SERIES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Watch on YouTube
                  <span aria-hidden="true">↗</span>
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
            </div>

            <a
              className="series-panel reveal reveal-delay-1"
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
            <p className="footer-brand">Rootelier Africa</p>
            <p className="footer-meta">
              © {new Date().getFullYear()} · Stories in every material
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
