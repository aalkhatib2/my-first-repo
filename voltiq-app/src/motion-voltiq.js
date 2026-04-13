import { useReducedMotion } from "motion/react";

/** Shared springs + reduced-motion guard for Voltiq / landing (overdrive C + B). */
export function useVoltiqMotion() {
  const reduced = useReducedMotion();

  const none = { duration: 0 };

  const stepTransition = reduced
    ? none
    : { type: "spring", stiffness: 400, damping: 34, mass: 0.85 };

  const softSpring = reduced ? none : { type: "spring", stiffness: 360, damping: 30, mass: 0.88 };

  const tapSpring = reduced ? none : { type: "spring", stiffness: 540, damping: 26, mass: 0.75 };

  const stagger = reduced ? 0 : 0.06;

  /** Short opacity/y crossfades (hints, inline reveals) — ease-out quint feel */
  const quickFade = reduced ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] };

  /** Primary CTA hover lift — subtle, disabled when reduced motion */
  const hoverPrimary = reduced ? undefined : { scale: 1.015 };

  return { reduced, stepTransition, softSpring, tapSpring, stagger, quickFade, hoverPrimary, none };
}
