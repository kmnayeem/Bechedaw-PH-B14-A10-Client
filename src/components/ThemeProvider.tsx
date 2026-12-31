
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface ThemeContextType {
  dark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  dark: false,
  toggleTheme: () => {},
});

export function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const isDark = localStorage.getItem("theme") === "dark";

      document.documentElement.classList.toggle("dark", isDark);
      document.documentElement.style.colorScheme = isDark
        ? "dark"
        : "light";

      setDark(isDark);
    } catch {
      setDark(false);
    } finally {
      setMounted(true);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    if (!mounted) return;

    const newDark = !dark;

    document.documentElement.classList.toggle("dark", newDark);
    document.documentElement.style.colorScheme = newDark
      ? "dark"
      : "light";

    try {
      localStorage.setItem("theme", newDark ? "dark" : "light");
    } catch {
      // Theme still works if localStorage is unavailable.
    }

    setDark(newDark);
  }, [dark, mounted]);

  return (
    <ThemeContext.Provider
      value={{
        dark: mounted && dark,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
