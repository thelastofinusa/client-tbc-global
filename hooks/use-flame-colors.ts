import React from "react";

const FLAME_FALLBACK = [
  "#1a0906",
  "#6e3529",
  "#9d503f",
  "#d24730",
  "#f5c27b",
] as const;

export function useFlameColors() {
  const [colors, setColors] = React.useState<string[]>([...FLAME_FALLBACK]);

  React.useEffect(() => {
    const read = () => {
      const styles = getComputedStyle(document.documentElement);
      const next = [
        "--flame-1",
        "--flame-2",
        "--flame-3",
        "--flame-4",
        "--flame-5",
      ].map(
        (token, i) =>
          styles.getPropertyValue(token).trim() || FLAME_FALLBACK[i],
      );
      setColors(next);
    };

    read();

    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  return colors;
}
