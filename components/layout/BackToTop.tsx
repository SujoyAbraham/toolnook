"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/** Floating button that appears once the page is scrolled well past the fold. */
export function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;

  function toTop() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      className="pop fixed bottom-14 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm font-bold text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <ArrowUp size={16} />
      Top
    </button>
  );
}
