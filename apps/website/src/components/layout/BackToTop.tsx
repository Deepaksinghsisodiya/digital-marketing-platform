"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useReducedMotion } from "../motion/useReducedMotion";

export const BackToTop: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const isReduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 450);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: isReduced ? "auto" : "smooth",
        })
      }
      aria-label="Back to top"
      title="Back to top"
      className="hidden sm:inline-flex fixed bottom-6 left-6 z-30 items-center justify-center w-10 h-10 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 text-slate-700 hover:text-primary hover:border-primary/40 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
};
