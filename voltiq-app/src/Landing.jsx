import { useEffect } from "react";
import { motion } from "motion/react";
import { useLocation } from "react-router-dom";
import LandingResultsPreview from "./LandingResultsPreview.jsx";
import { useVoltiqMotion } from "./motion-voltiq.js";
import "./Landing.css";

const HASH_SECTION_IDS = new Set(["how-voltiq-works", "results-preview", "savings", "how-it-works", "site-footer"]);

function HowCardIcon({ name }) {
  const c = "voltiq-landing__how-voltiq-card-icon-svg";
  switch (name) {
    case "bolt":
      return (
        <svg className={c} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M11 21h-1l1-7H6.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.87 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z"
          />
        </svg>
      );
    case "receipt":
      return (
        <svg className={c} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M19.5 3.5L18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2v14H3v3c0 1.66 1.34 3 3 3h12c1.66 0 3-1.34 3-3V2l-1.5 1.5zM19 19c0 .55-.45 1-1 1s-1-.45-1-1v-1H6v-1h13V5H6V4h13v15z"
          />
          <path fill="currentColor" d="M8 17h8v2H8zm0-4h8v2H8zm0-4h5v2H8z" opacity="0.85" />
        </svg>
      );
    case "chart":
      return (
        <svg className={c} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"
          />
          <path fill="currentColor" d="M7 12h2v5H7zm4-3h2v8h-2zm4-3h2v11h-2z" />
        </svg>
      );
    case "check":
      return (
        <svg className={c} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
          />
        </svg>
      );
    default:
      return null;
  }
}

const HOW_VOLTIQ_CELLS = [
  {
    icon: "bolt",
    title: "Your real inputs",
    body: "Zip, utility rate, home size, cooling habits, and the appliances you actually own shape every estimate.",
  },
  {
    icon: "receipt",
    title: "Optional bill anchor",
    body: "Enter your last bill total—or upload a photo—and we align the monthly number before splitting usage across categories.",
  },
  {
    icon: "chart",
    title: "Plain-language model",
    body: "We turn your answers into kWh and dollars in a way that fits your home—not a generic national average.",
  },
  {
    icon: "check",
    title: "Results you can scan",
    body: "Color-coded categories, a simple chart, and savings ideas with optional shopping links when you want to act.",
  },
];

export default function Landing({ onStart }) {
  const { reduced, softSpring, tapSpring, stagger, hoverPrimary } = useVoltiqMotion();
  const location = useLocation();

  useEffect(() => {
    const id = location.hash.replace(/^#/, "");
    if (!HASH_SECTION_IDS.has(id)) return;
    const el = document.getElementById(id);
    if (!el) return;
    const prefersReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: prefersReduce ? "auto" : "smooth", block: "start" });
  }, [location.hash, location.pathname]);

  const heroChild = {
    hidden: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: reduced ? { duration: 0 } : softSpring,
    },
  };

  return (
    <div className="voltiq-landing">
      <div className="voltiq-landing__scroll-progress" aria-hidden="true" />
      <main id="main-content" className="voltiq-landing__main">
        <motion.section
          className="voltiq-landing__hero"
          aria-labelledby="landing-hero-heading"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: {
              transition: { staggerChildren: stagger, delayChildren: reduced ? 0 : 0.06 },
            },
          }}
        >
          <motion.p className="voltiq-landing__eyebrow" variants={heroChild}>
            For U.S. homeowners &amp; renters
          </motion.p>
          <motion.h1 id="landing-hero-heading" className="voltiq-landing__headline" variants={heroChild}>
            Finally see where your electricity bill goes
          </motion.h1>
          <motion.p className="voltiq-landing__sub" variants={heroChild}>
            Answer a few plain-English questions. Get a categorized breakdown of cost and usage—not a wall of utility jargon.
            Optionally paste your last bill so totals line up with what you actually paid.
          </motion.p>
          <motion.p className="voltiq-landing__hero-sample" variants={heroChild}>
            <a href="#results-preview" className="voltiq-landing__hero-sample-link">
              See a sample breakdown
            </a>
            <span className="voltiq-landing__hero-sample-muted" aria-hidden="true">
              {" "}
              — know what you&apos;ll get first.
            </span>
          </motion.p>
          <motion.div className="voltiq-landing__hero-actions" variants={heroChild}>
            <motion.button
              type="button"
              className="voltiq-landing__cta-primary"
              onClick={onStart}
              whileHover={hoverPrimary}
              whileTap={reduced ? undefined : { scale: 0.98 }}
              transition={tapSpring}
            >
              Start your breakdown
            </motion.button>
            <motion.a
              className="voltiq-landing__cta-secondary"
              href="#how-it-works"
              whileHover={reduced ? undefined : { x: 3 }}
              whileTap={reduced ? undefined : { scale: 0.98 }}
              transition={tapSpring}
            >
              How it works
            </motion.a>
          </motion.div>
        </motion.section>

        <section
          className="voltiq-landing__preview-section"
          id="results-preview"
          aria-labelledby="preview-heading"
        >
          <motion.h2
            id="preview-heading"
            className="voltiq-landing__preview-section-title"
            initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={reduced ? { duration: 0 } : softSpring}
          >
            See what you&apos;ll actually get
          </motion.h2>
          <p className="voltiq-landing__preview-section-lede">
            Interactive sample—tap <strong>By cost</strong> / <strong>By usage</strong> and each row. Your real results
            use the same layout after you run the estimator.
          </p>
          <LandingResultsPreview />
        </section>

        <section className="voltiq-landing__how-voltiq" id="how-voltiq-works" aria-labelledby="how-voltiq-heading">
          <motion.h2
            id="how-voltiq-heading"
            className="voltiq-landing__how-voltiq-title"
            initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={reduced ? { duration: 0 } : softSpring}
          >
            How Voltiq works
          </motion.h2>
          <p className="voltiq-landing__how-voltiq-lede">
            Three steps. One minute. Finally know where your money goes.
          </p>
          <div className="voltiq-landing__how-voltiq-grid">
            {HOW_VOLTIQ_CELLS.map((cell, i) => (
              <motion.article
                key={cell.title}
                className="voltiq-landing__how-voltiq-card"
                initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  ...(reduced ? { duration: 0 } : softSpring),
                  delay: reduced ? 0 : i * 0.05,
                }}
              >
                <div className="voltiq-landing__how-voltiq-card-head">
                  <span className="voltiq-landing__how-voltiq-card-icon" aria-hidden="true">
                    <HowCardIcon name={cell.icon} />
                  </span>
                  <h3 className="voltiq-landing__how-voltiq-card-title">{cell.title}</h3>
                </div>
                <p className="voltiq-landing__how-voltiq-card-copy">{cell.body}</p>
              </motion.article>
            ))}
          </div>
          <p className="voltiq-landing__how-voltiq-foot">
            For limitations, bill reading notes, and affiliate rules, see the{" "}
            <a href="#site-footer">site footer</a>.
          </p>
        </section>

        <section className="voltiq-landing__panels" aria-label="What you get">
          {[
            {
              className: "voltiq-landing__panel",
              title: "Readable categories",
              copy:
                "Cooling, major appliances, and always-on loads—grouped the way you think about your home, not a rate schedule.",
            },
            {
              className: "voltiq-landing__panel voltiq-landing__panel--accent",
              title: "Optional bill anchor",
              copy:
                "Add your last bill amount and we align the monthly total to that number before splitting usage across categories.",
            },
            {
              className: "voltiq-landing__panel",
              title: "Ideas to save",
              copy:
                "Practical tips based on your mix of appliances—framed as suggestions, not scare tactics.",
            },
          ].map((panel, i) => (
            <motion.article
              key={panel.title}
              className={panel.className}
              initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-56px 0px -80px 0px" }}
              transition={{
                ...(reduced ? { duration: 0 } : softSpring),
                delay: reduced ? 0 : i * 0.07,
              }}
            >
              <h2 className="voltiq-landing__panel-title">{panel.title}</h2>
              <p className="voltiq-landing__panel-copy">{panel.copy}</p>
            </motion.article>
          ))}
        </section>

        <section className="voltiq-landing__steps-wrap" id="how-it-works" aria-labelledby="how-heading">
          <motion.h2
            id="how-heading"
            className="voltiq-landing__section-title"
            initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={reduced ? { duration: 0 } : softSpring}
          >
            How it works
          </motion.h2>
          <ol className="voltiq-landing__steps">
            {[
              {
                n: "1",
                title: "Location & rate",
                copy: "Zip and utility (or your own $/kWh) set the price side of the math.",
              },
              {
                n: "2",
                title: "Your home",
                copy: "Size, cooling habits, and which appliances you run—no engineering quiz.",
              },
              {
                n: "3",
                title: "Your breakdown",
                copy: "Charts, totals, and savings ideas you can scan in about a minute.",
              },
            ].map((row, i) => (
              <motion.li
                key={row.n}
                className="voltiq-landing__step"
                initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-48px 0px -90px 0px" }}
                transition={{
                  ...(reduced ? { duration: 0 } : softSpring),
                  delay: reduced ? 0 : i * 0.09,
                }}
              >
                <span className="voltiq-landing__step-num" aria-hidden="true">
                  {row.n}
                </span>
                <div>
                  <h3 className="voltiq-landing__step-title">{row.title}</h3>
                  <p className="voltiq-landing__step-copy">{row.copy}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </section>

        <motion.section
          className="voltiq-landing__honesty"
          aria-label="Accuracy note"
          initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={reduced ? { duration: 0 } : softSpring}
        >
          <p>
            <strong>Honest math.</strong> Without a real bill amount, results are modeled estimates—not a substitute for your
            utility&apos;s official statement. With your bill total, we keep the monthly number honest and distribute usage from there.
          </p>
        </motion.section>

        <section className="voltiq-landing__savings" id="savings" aria-labelledby="savings-heading">
          <motion.h2
            id="savings-heading"
            className="voltiq-landing__savings-title"
            initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={reduced ? { duration: 0 } : softSpring}
          >
            Savings ideas, without the lecture
          </motion.h2>
          <p className="voltiq-landing__savings-copy">
            After your breakdown, Voltiq suggests realistic next steps—LEDs, thermostat habits, HVAC maintenance, and
            similar. When it helps, we link to products on Amazon; those links may earn a small commission at no extra
            cost to you (see footer for the full Amazon Associates disclosure).
          </p>
          <motion.button
            type="button"
            className="voltiq-landing__cta-primary voltiq-landing__savings-cta"
            onClick={onStart}
            whileHover={hoverPrimary}
            whileTap={reduced ? undefined : { scale: 0.98 }}
            transition={tapSpring}
          >
            Start your breakdown
          </motion.button>
        </section>

        <motion.section
          className="voltiq-landing__bottom-cta"
          aria-label="Get started"
          initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={reduced ? { duration: 0 } : softSpring}
        >
          <motion.button
            type="button"
            className="voltiq-landing__cta-primary"
            onClick={onStart}
            whileHover={hoverPrimary}
            whileTap={reduced ? undefined : { scale: 0.98 }}
            transition={tapSpring}
          >
            Start your breakdown
          </motion.button>
        </motion.section>
      </main>
    </div>
  );
}
