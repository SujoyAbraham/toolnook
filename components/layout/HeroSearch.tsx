"use client";

import { useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { type Tool } from "@/lib/tools-registry";
import { useToolSearch } from "@/lib/useToolSearch";
import { cn } from "@/lib/utils";

/** Type-ahead search box on the home page. */
export function HeroSearch({ tools }: { tools: Tool[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [index, setIndex] = useState(0);
  const results = useToolSearch(tools, query, 6);
  const open = focused && query.trim().length > 0;

  const go = (tool: Tool) => router.push(`/tools/${tool.slug}`);

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") return setQuery("");
    if (!open) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setIndex((i) => Math.max(0, Math.min(i + step, results.length - 1)));
    } else if (e.key === "Enter" && results[index]) {
      e.preventDefault();
      go(results[index]);
    }
  }

  return (
    <div className="relative">
      <div className="pop flex items-center gap-3 rounded-2xl bg-surface px-5 focus-within:ring-2 focus-within:ring-accent">
        <Search size={18} className="shrink-0 text-muted" />
        <input
          role="combobox"
          aria-label="Search tools"
          aria-expanded={open}
          aria-controls="hero-results"
          aria-activedescendant={open && results[index] ? `hero-${results[index].slug}` : undefined}
          spellCheck={false}
          autoComplete="off"
          placeholder="Search tools, e.g. “merge pdf”"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={onKeyDown}
          className="h-14 min-w-0 flex-1 bg-transparent text-primary outline-none placeholder:text-muted"
        />
      </div>
      {open && (
        <ul id="hero-results" role="listbox" className="pop absolute inset-x-0 top-full z-30 mt-2 rounded-2xl bg-surface py-1">
          {results.length === 0 && <li className="px-5 py-4 text-sm text-muted">No tools found.</li>}
          {results.map((tool, i) => (
            <li
              key={tool.slug}
              id={`hero-${tool.slug}`}
              role="option"
              aria-selected={i === index}
              // Keep focus in the box so the list does not close before the click.
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setIndex(i)}
              onClick={() => go(tool)}
              className={cn("cursor-pointer px-5 py-2", i === index && "bg-elevated")}
            >
              <span className="block text-sm font-semibold text-primary">{tool.name}</span>
              <span className="block truncate text-xs text-muted">{tool.description}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
