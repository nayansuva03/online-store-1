import React, { useState, useRef, useEffect } from "react";
import { Mail, Lock, User, AlertCircle, Eye, EyeOff, Sun, Moon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { GoogleLogin } from "@react-oauth/google";
import { toast } from "sonner";

import { setUser } from "@/redux/slices/userSlice";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const API = import.meta.env.VITE_BACKEND_URL;

const EMPTY_FORM = {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
};

/* ---------- Reusable input with a left icon ---------- */
const IconInput = React.forwardRef(({ icon: Icon, className = "", ...props }, ref) => (
    <div className="relative">
        <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        <Input ref={ref} className={`pl-9 ${className}`} {...props} />
    </div>
));
IconInput.displayName = "IconInput";

/* ---------- Password input with show / hide eye ---------- */
const PasswordInput = React.forwardRef((props, ref) => {
    const [visible, setVisible] = useState(false);
    return (
        <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
                ref={ref}
                type={visible ? "text" : "password"}
                className="pl-9 pr-10"
                {...props}
            />
            <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
                {visible ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
        </div>
    );
});
PasswordInput.displayName = "PasswordInput";

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Refs for Enter-to-next-field navigation
    const loginRefs = useRef([]);
    const signupRefs = useRef([]);

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [formData, setFormData] = useState(EMPTY_FORM);

    // Theme: saved choice -> otherwise system preference
    const [theme, setTheme] = useState(() => {
        const saved = localStorage.getItem("theme");
        if (saved === "light" || saved === "dark") return saved;
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    });

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setError("");
    };

    const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const switchMode = (login) => {
        setIsLogin(login);
        setError("");
        setFormData(EMPTY_FORM);
    };

    // Enter moves to the next field; on the last field it submits the form
    const handleFieldKeyDown = (e, refsArray, index) => {
        if (e.key !== "Enter") return;
        const isLast = index === refsArray.current.length - 1;
        if (!isLast) {
            e.preventDefault();
            refsArray.current[index + 1]?.focus();
        }
    };

    /* ---------------- Auth handlers ---------------- */
    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!formData.email || !formData.password) {
            setError("Please fill in all fields");
            return;
        }
        if (!validateEmail(formData.email)) {
            setError("Please enter a valid email address");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                // Account exists but the email was never verified -> send a new OTP
                if (data.needsVerification) {
                    const otpRes = await fetch(`${API}/api/auth/signin/send-otp`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({ email: data.email }),
                    });
                    const otpData = await otpRes.json();
                    if (!otpRes.ok) throw new Error(otpData.message);

                    toast.info("Please verify your email first");
                    navigate("/verify-otp", { state: { email: data.email } });
                    return;
                }
                throw new Error(data.message);
            }

            dispatch(setUser(data.user));
            toast.success("Logged in successfully");
            navigate("/");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSignUpSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const { firstName, email, password, confirmPassword } = formData;

        if (!firstName || !email || !password || !confirmPassword) {
            setError("Please fill in all fields");
            return;
        }
        if (!validateEmail(email)) {
            setError("Please enter a valid email address");
            return;
        }
        if (password.length < 8) {
            setError("Password must be at least 8 characters");
            return;
        }
        if (password.length > 72) {
            setError("Password can be at most 72 characters");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);
        try {
            // Step 1: save the signup details
            const saveRes = await fetch(`${API}/api/auth/signin`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ firstName, lastName: formData.lastName, email, password }),
            });
            const saveData = await saveRes.json();
            if (!saveRes.ok) throw new Error(saveData.message);

            // Step 2: email the OTP
            const otpRes = await fetch(`${API}/api/auth/signin/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email }),
            });
            const otpData = await otpRes.json();
            if (!otpRes.ok) throw new Error(otpData.message);

            toast.success("Verification code sent to your email");
            // Only the email is needed on the OTP page (never pass the password around)
            navigate("/verify-otp", { state: { email } });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const response = await fetch(`${API}/api/auth/google`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ credential: credentialResponse.credential }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message);

            dispatch(setUser(data.user));
            toast.success("Logged in successfully");
            navigate("/");
        } catch (err) {
            console.error(err);
            setError(err.message);
        }
    };

    /* ---------------- Render ---------------- */
    return (
        <div className="min-h-screen bg-muted/40 flex items-center justify-center p-4">
            {/* Theme switcher */}
            <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                className="absolute top-4 right-4"
            >
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </Button>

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
                    {/* Error banner */}
                    {error && (
                        <Alert variant="destructive" className="animate-shake">
                            <AlertCircle size={16} />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {isLogin ? (
                        <form onSubmit={handleLoginSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="login-email">Email</Label>
                                <IconInput
                                    icon={Mail}
                                    id="login-email"
                                    ref={(el) => (loginRefs.current[0] = el)}
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    onKeyDown={(e) => handleFieldKeyDown(e, loginRefs, 0)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="login-password">Password</Label>
                                <PasswordInput
                                    id="login-password"
                                    ref={(el) => (loginRefs.current[1] = el)}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    onKeyDown={(e) => handleFieldKeyDown(e, loginRefs, 1)}
                                />
                            </div>

                            <Button type="submit" disabled={loading} className="w-full">
                                {loading ? "Logging in..." : "Log in"}
                            </Button>
                        </form>
                    ) : (
                        <form onSubmit={handleSignUpSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <Label htmlFor="signup-first">First name</Label>
                                    <IconInput
                                        icon={User}
                                        id="signup-first"
                                        ref={(el) => (signupRefs.current[0] = el)}
                                        type="text"
                                        name="firstName"
                                        placeholder="First name"
                                        value={formData.firstName}
                                        onChange={handleInputChange}
                                        onKeyDown={(e) => handleFieldKeyDown(e, signupRefs, 0)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="signup-last">Last name (optional)</Label>
                                    <IconInput
                                        icon={User}
                                        id="signup-last"
                                        ref={(el) => (signupRefs.current[1] = el)}
                                        type="text"
                                        name="lastName"
                                        placeholder="Last name"
                                        value={formData.lastName}
                                        onChange={handleInputChange}
                                        onKeyDown={(e) => handleFieldKeyDown(e, signupRefs, 1)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="signup-email">Email</Label>
                                <IconInput
                                    icon={Mail}
                                    id="signup-email"
                                    ref={(el) => (signupRefs.current[2] = el)}
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    onKeyDown={(e) => handleFieldKeyDown(e, signupRefs, 2)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="signup-password">Password</Label>
                                <PasswordInput
                                    id="signup-password"
                                    ref={(el) => (signupRefs.current[3] = el)}
                                    name="password"
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    onKeyDown={(e) => handleFieldKeyDown(e, signupRefs, 3)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="signup-confirm">Confirm password</Label>
                                <PasswordInput
                                    id="signup-confirm"
                                    ref={(el) => (signupRefs.current[4] = el)}
                                    name="confirmPassword"
                                    placeholder="Confirm your password"
                                    value={formData.confirmPassword}
                                    onChange={handleInputChange}
                                    onKeyDown={(e) => handleFieldKeyDown(e, signupRefs, 4)}
                                />
                            </div>

                            <Button type="submit" disabled={loading} className="w-full">
                                {loading ? "Sending code..." : "Sign up"}
                            </Button>
                        </form>
                    )}

                    {/* Divider */}
                    <div className="flex items-center gap-3">
                        <Separator className="flex-1" />
                        <span className="text-xs text-muted-foreground">or</span>
                        <Separator className="flex-1" />
                    </div>

                    {/* Google login */}
                    <div className="flex justify-center w-full">
                        <GoogleLogin
                            width="384"
                            theme={theme === "dark" ? "filled_black" : "outline"}
                            shape="rectangular"
                            onSuccess={handleGoogleSuccess}
                            onError={() => {
                                console.error("Google Login Failed");
                                setError("Google sign-in failed. Please try again.");
                            }}
                        />
                    </div>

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

            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                .animate-shake { animation: shake 0.4s ease-in-out; }
            `}</style>
        </div>
    );
}