import { useEffect, useState } from "react";
import { Toaster as Sonner } from "sonner";

const getTheme = () =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

const Toaster = (props) => {
  const [theme, setTheme] = useState(getTheme);

  // Follow the "dark" class on <html> that the theme switcher toggles
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(getTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      style={{
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--popover-foreground)",
        "--normal-border": "var(--border)",
      }}
      {...props}
    />
  );
};

export { Toaster };