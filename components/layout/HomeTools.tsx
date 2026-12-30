"use client";

import Link from "next/link";
import { CircleCheck, Lock } from "lucide-react";
import { categories, getCategory, getToolsByCategory, tools as allTools, type Tool } from "@/lib/tools-registry";
import { useEffectiveHidden } from "@/lib/visibility-client";
import { categoryStyle } from "@/lib/category-style";
import { HeroSearch } from "@/components/layout/HeroSearch";
import { Icon } from "@/components/ui/Icon";
import { CategoryBar } from "@/components/layout/CategoryBar";

function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="pop flex flex-col gap-2.5 rounded-2xl bg-surface p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
          style={categoryStyle(tool.category)}
        >
          <Icon name={tool.icon} size={14} strokeWidth={2} />
          {getCategory(tool.category)?.label}
        </span>
        {tool.isNew && <span className="text-[10px] font-bold uppercase tracking-wider text-accent">New</span>}
      </span>
      <span className="text-lg font-bold leading-snug text-primary">{tool.name}</span>
      <span className="text-sm leading-relaxed text-muted">{tool.description}</span>
    </Link>
  );
}

const grid = "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export function HomeTools({ hidden }: { hidden: string[] }) {
  const hiddenSet = new Set(useEffectiveHidden(hidden));
  const visible = allTools.filter((t) => !hiddenSet.has(t.slug));
  const popular = visible.filter((t) => t.isPopular).slice(0, 4);
  const groups = categories
    .map((category) => ({ category, items: getToolsByCategory(category.id).filter((t) => !hiddenSet.has(t.slug)) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 sm:py-14">
      <section className="flex flex-col gap-8 lg:flex-row lg:items-end">
        <div className="flex-1">
          <h1 className="font-display text-5xl font-bold leading-[1.02] text-primary sm:text-7xl">
            A little nook.
            <br />
            A lot of power.
          </h1>
          <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-base font-semibold text-primary">
            <li className="flex basis-full items-center gap-1.5">
              <Lock size={18} className="text-success" aria-hidden />
              Your data never leaves your browser
            </li>
            {["No sign-ups", "No uploads", "100% client-side"].map((claim) => (
              <li key={claim} className="flex items-center gap-1.5">
                <CircleCheck size={19} strokeWidth={2.25} className="text-success" aria-hidden />
                {claim}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-4 lg:w-[26rem]">
          <p className="text-lg leading-relaxed text-primary">
            Hi 👋 I built this because I was tired of uploading private files to random websites.
            So here, nothing you drop in goes anywhere.
          </p>
          <p className="text-sm font-semibold text-muted">
            {visible.length} free tools ·{" "}
            <Link href="/contact" className="text-accent underline">Say hello</Link>
          </p>
          <HeroSearch tools={visible} />
        </div>
      </section>

      <CategoryBar
        items={[
          ...(popular.length > 0 ? [{ id: "popular", label: "Popular" }] : []),
          ...groups.map(({ category }) => ({ id: category.id, label: category.label })),
        ]}
      />

      {popular.length > 0 && (
        <section id="popular" className="mt-6 scroll-mt-32">
          <SectionHeading label="Popular" count={popular.length} />
          <div className={grid}>
            {popular.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>
      )}

      {groups.map(({ category, items }) => (
        <section key={category.id} id={category.id} className="mt-14 scroll-mt-32">
          <SectionHeading label={category.label} description={category.description} count={items.length} />
          <div className={grid}>
            {items.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function SectionHeading({ label, description, count }: { label: string; description?: string; count: number }) {
  return (
    <div className="mb-5">
      <h2 className="font-display flex items-baseline gap-2 text-2xl font-bold text-primary">
        {label}
        <span className="text-sm font-medium tabular-nums text-muted">{count}</span>
      </h2>
      {description && <p className="text-sm text-muted">{description}</p>}
    </div>
  );
}
