import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

import ThemeToggle from "./components/ThemeToggle";
import ErrorBanner from "./components/ErrorBanner";
import LoginForm from "./components/LoginForm";
import SignUpForm from "./components/SignUpForm";
import GoogleAuthButton from "./components/GoogleAuthButton";
import useTheme from "./hooks/useTheme";

export default function AuthPage() {
    const [params] = useSearchParams();
    // /authentication?mode=signup opens the Sign up tab (used by the Navbar button)
    const [isLogin, setIsLogin] = useState(params.get("mode") !== "signup");
    const [error, setError] = useState("");
    const { theme, toggleTheme } = useTheme();

    // Forms unmount on switch, so their fields reset automatically
    const switchMode = (login) => {
        setIsLogin(login);
        setError("");
    };

    return (
        <div className="min-h-screen bg-muted/40 flex items-center justify-center p-4">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />

            <Card className="w-full max-w-md shadow-sm">
                <CardHeader className="pb-2">
                    <Tabs value={isLogin ? "login" : "signup"} onValueChange={(v) => switchMode(v === "login")}>
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="login">Log in</TabsTrigger>
                            <TabsTrigger value="signup">Sign up</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </CardHeader>

                <CardContent className="space-y-4 pt-4">
                    <ErrorBanner message={error} />

                    {isLogin ? <LoginForm setError={setError} /> : <SignUpForm setError={setError} />}

                    {/* Divider */}
                    <div className="flex items-center gap-3">
                        <Separator className="flex-1" />
                        <span className="text-xs text-muted-foreground">or</span>
                        <Separator className="flex-1" />
                    </div>

                    <GoogleAuthButton theme={theme} setError={setError} />

                    {/* Footer switch */}
                    <p className="text-center text-sm text-muted-foreground">
                        {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
                        <button
                            type="button"
                            onClick={() => switchMode(!isLogin)}
                            className="font-medium text-foreground underline underline-offset-4 hover:opacity-80"
                        >
                            {isLogin ? "Sign up" : "Log in"}
                        </button>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
