/** Tag colors per category. Each pair keeps readable contrast in both themes. */
const styles: Record<string, { backgroundColor: string; color: string }> = {
  developer: { backgroundColor: "#d8d5ff", color: "#2b218f" },
  documents: { backgroundColor: "#ffd9c7", color: "#7a2500" },
  conversion: { backgroundColor: "#cfe4ff", color: "#0b3d7a" },
  security: { backgroundColor: "#ead9ff", color: "#4b1d8a" },
  finance: { backgroundColor: "#ffd6e4", color: "#85123f" },
  image: { backgroundColor: "#d5f0c8", color: "#1f5410" },
  text: { backgroundColor: "#c9f0ea", color: "#0b4f47" },
  "ai-llm": { backgroundColor: "#ffeaa0", color: "#664d00" },
};

export function categoryStyle(id: string) {
  return styles[id] ?? styles.developer;
}
