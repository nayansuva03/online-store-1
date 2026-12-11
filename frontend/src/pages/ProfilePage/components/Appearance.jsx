import { Monitor, Moon, Sun } from "lucide-react";
import useTheme from "@/hooks/useTheme";

const OPTIONS = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "Auto", icon: Monitor },
];

export default function Appearance() {
    const { preference, theme, setPreference } = useTheme();

    return (
        <section className="rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold">Appearance</h2>
            <p className="mt-1 text-sm text-muted-foreground">
                {preference === "system"
                    ? `Auto follows your browser. It is ${theme} right now.`
                    : `Always ${preference}. Choose Auto to follow your browser instead.`}
            </p>

            <div role="radiogroup" aria-label="Theme" className="mt-5 grid grid-cols-3 gap-2 sm:max-w-md">
                {OPTIONS.map(({ value, label, icon: Icon }) => {
                    const active = preference === value;
                    return (
                        <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setPreference(value)}
                            className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                                active
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border hover:bg-muted"
                            }`}
                        >
                            <Icon size={16} /> {label}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
