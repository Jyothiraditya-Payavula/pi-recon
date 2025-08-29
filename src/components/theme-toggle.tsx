"use client";

import { Moon, Sun } from "lucide-react";
import * as React from "react";
import { ThemeContext } from "./theme-provider";

export function ThemeToggle() {
  const { theme, setTheme } = React.useContext(ThemeContext);
  const isDark = theme === "dark";
  return (
    <button
      aria-label="Toggle theme"
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background hover:bg-accent"
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}


