"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Jump links that stay under the header and highlight the section in view. */
export function CategoryBar({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const navRef = useRef<HTMLElement>(null);
  const ids = items.map((i) => i.id).join(",");

  useEffect(() => {
    function onScroll() {
      const list = ids.split(",");
      // The last section whose top has passed under the bar is the current one.
      let current = list[0];
      for (const id of list) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= 160) current = id;
      }
      // A short final section may never reach the bar, so use the page end.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = list[list.length - 1];
      }
      setActive(current);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ids]);

  // On narrow screens the bar scrolls sideways, so keep the current chip in view.
  useEffect(() => {
    const nav = navRef.current;
    const chip = nav?.querySelector<HTMLElement>('[aria-current="true"]');
    if (nav && chip) nav.scrollLeft = chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2;
  }, [active]);

  return (
    <nav
      ref={navRef}
      aria-label="Categories"
      className="sticky top-14 z-20 -mx-6 mt-7 flex gap-2.5 overflow-x-auto bg-base px-6 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-wrap"
    >
      {items.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={active === id ? "true" : undefined}
          className={cn(
            "shrink-0 rounded-full border-2 border-line px-4 py-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            active === id ? "bg-ink text-ink-contrast" : "bg-surface text-primary hover:bg-elevated",
          )}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}
