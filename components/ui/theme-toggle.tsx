"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.getAttribute("data-bs-theme") === "dark";
    setTheme(isDark ? "dark" : "light");
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const nextTheme: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-bs-theme", nextTheme);
    document.documentElement.style.colorScheme = nextTheme;
    localStorage.setItem("living-it-era-theme", nextTheme);
    setTheme(nextTheme);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-toggle portal-focus"
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Light mode" : "Dark mode"}
    >
      <Sun
        size={16}
        style={{
          transform: mounted && theme === "light" ? "rotate(0) scale(1)" : "rotate(-90deg) scale(0.5)",
          opacity: mounted && theme === "light" ? 1 : 0,
        }}
      />
      <Moon
        size={16}
        style={{
          transform: mounted && theme === "dark" ? "rotate(0) scale(1)" : "rotate(90deg) scale(0.5)",
          opacity: mounted && theme === "dark" ? 1 : 0,
        }}
      />
    </button>
  );
}
