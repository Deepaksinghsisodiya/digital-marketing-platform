"use client";

import React from "react";
import { motion } from "framer-motion";
import { useInView } from "./useInView";
import { useReducedMotion } from "./useReducedMotion";

interface GradientTextProps {
  children: React.ReactNode;
  className?: string;
  gradient?: string;
}

export const GradientText: React.FC<GradientTextProps> = ({
  children,
  className = "",
  gradient,
}) => {
  const [ref, inView] = useInView<HTMLSpanElement>({ threshold: 0.1, once: true });
  const isReduced = useReducedMotion();

  const backgroundImage = gradient || "var(--nexora-gradient-brand)";

  if (isReduced) {
    return (
      <span
        className={`bg-clip-text text-transparent ${className}`}
        style={{ backgroundImage }}
      >
        {children}
      </span>
    );
  }

  return (
    <motion.span
      ref={ref as React.Ref<never>}
      className={`bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage,
      }}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.span>
  );
};
