import { useSyncExternalStore } from "react";

// One theme store for the whole app.
//   preference: "light" | "dark" | "system"   (what the user picked; saved in localStorage)
//   theme:      "light" | "dark"              (what is actually shown right now)
// "system" (the default) follows the browser/OS and updates live when it changes.
const KEY = "theme";
const QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set();

const getPreference = () => {
    try {
        const saved = localStorage.getItem(KEY);
        return saved === "light" || saved === "dark" ? saved : "system";
    } catch {
        return "system";
    }
};

const resolve = (pref) =>
    pref === "system" ? (window.matchMedia(QUERY).matches ? "dark" : "light") : pref;

function apply() {
    const theme = resolve(getPreference());
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme; // native scrollbars / form controls match
    listeners.forEach((l) => l());
}

export function setThemePreference(pref) {
    try {
        if (pref === "system") localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, pref);
    } catch {
        // storage blocked: the choice still applies until the page is closed
    }
    apply();
}

// Browser theme changed (and the user is on "Auto") -> follow it
window.matchMedia(QUERY).addEventListener("change", () => {
    if (getPreference() === "system") apply();
});
// Theme changed in another tab
window.addEventListener("storage", (e) => {
    if (e.key === KEY || e.key === null) apply();
});
apply();

const subscribe = (cb) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
};
// a plain string keeps the snapshot stable between renders
const getSnapshot = () => `${getPreference()}|${resolve(getPreference())}`;

export default function useTheme() {
    const [preference, theme] = useSyncExternalStore(subscribe, getSnapshot).split("|");

    return {
        preference,
        theme,
        setPreference: setThemePreference,
        // quick light <-> dark flip (used by the login page button)
        toggleTheme: () => setThemePreference(theme === "dark" ? "light" : "dark"),
    };
}
