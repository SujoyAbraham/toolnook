"use client";

import { useMemo } from "react";
import Fuse, { type Expression } from "fuse.js";
import { type Tool } from "@/lib/tools-registry";

/** Fuzzy search over tools, shared by the top bar and the home page. */
export function useToolSearch(tools: Tool[], query: string, limit = 8): Tool[] {
  const fuse = useMemo(
    () =>
      new Fuse(tools, {
        keys: [
          { name: "name", weight: 0.5 },
          { name: "keywords", weight: 0.3 },
          { name: "description", weight: 0.2 },
        ],
        threshold: 0.4,
        ignoreLocation: true,
      }),
    [tools],
  );

  return useMemo(() => {
    const q = query.trim();
    if (!q) return tools.slice(0, limit);
    // Match each word on its own, so "merge pdf" finds "PDF Merge".
    const everyWord: Expression = {
      $and: q.split(/\s+/).map((w): Expression => {
        const fields: Expression[] = [{ name: w }, { keywords: w }, { description: w }];
        return { $or: fields };
      }),
    };
    return fuse.search(everyWord).map((r) => r.item).slice(0, limit);
  }, [query, fuse, tools, limit]);
}
