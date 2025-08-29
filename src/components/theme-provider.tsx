"use client";

import * as React from "react";

type Theme = "light" | "dark" | "system";

export function ThemeProvider({
  children,
  attribute = "class",
  defaultTheme = "system",
  enableSystem = true,
}: {
  children: React.ReactNode;
  attribute?: string;
  defaultTheme?: Theme;
  enableSystem?: boolean;
}) {
  const [theme, setTheme] = React.useState<Theme>(() => {
    if (typeof window === "undefined") return defaultTheme;
    return (localStorage.getItem("theme") as Theme) || defaultTheme;
  });

  React.useEffect(() => {
    const root = window.document.documentElement;
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
    const resolved = theme === "system" && enableSystem ? system : theme;
    root.classList.remove("light", "dark");
    root.classList.add(resolved);
    if (attribute !== "class") {
      root.setAttribute(attribute, resolved);
    }
    localStorage.setItem("theme", theme);
  }, [theme, attribute, enableSystem]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const ThemeContext = React.createContext<{
  theme: Theme;
  setTheme: (t: Theme) => void;
}>({ theme: "system", setTheme: () => {} });


