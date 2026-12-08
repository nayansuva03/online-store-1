import React, { useState, useRef, useEffect } from "react";
import { KeyRound, ArrowLeft } from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

import { setUser } from "@/redux/slices/userSlice";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const EMPTY_OTP = ["", "", "", "", "", ""];
const RESEND_SECONDS = 60; // backend cooldown is 60s
const API = import.meta.env.VITE_BACKEND_URL;

export default function OTPPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const location = useLocation();

    // The email is passed from AuthPage via router state
    const email = location.state?.email;

    const [otp, setOtp] = useState(EMPTY_OTP);
    // 'idle' | 'checking' | 'success' | 'error'
    const [otpStatus, setOtpStatus] = useState("idle");
    const [loading, setLoading] = useState(false);
    const [cooldown, setCooldown] = useState(RESEND_SECONDS);
    const otpRefs = useRef([]);

    // Focus the first box on load
    useEffect(() => {
        otpRefs.current[0]?.focus();
    }, []);

    // Resend countdown
    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    // Opened directly or page refreshed -> nothing to verify, go back
    if (!email) {
        return <Navigate to="/authentication" replace />;
    }

    /* ---------------- OTP handlers ---------------- */
    const handleOtpChange = (index, value) => {
        const digit = value.slice(-1);
        if (digit !== "" && !/^\d$/.test(digit)) return;

        const newOtp = [...otp];
        newOtp[index] = digit;
        setOtp(newOtp);
        setOtpStatus("idle");

        if (digit && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }

        // Auto-verify when the last digit is filled
        if (digit && index === 5 && newOtp.every((d) => d !== "")) {
            otpRefs.current[5]?.blur();
            handleVerifyOtp(null, newOtp);
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === "Backspace") {
            if (!otp[index] && index > 0) {
                otpRefs.current[index - 1]?.focus();
            }
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (otp.every((d) => d !== "")) {
                handleVerifyOtp(e);
            } else {
                const nextEmpty = otp.findIndex((d) => d === "");
                if (nextEmpty !== -1) otpRefs.current[nextEmpty]?.focus();
            }
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text").trim();
        if (/^\d{6}$/.test(pasted)) {
            const digits = pasted.split("");
            setOtp(digits);
            setOtpStatus("idle");
            otpRefs.current[5]?.focus();
            handleVerifyOtp(null, digits);
        }
    };

    /* ---------------- API calls ---------------- */
    // Accepts an optional otpArray so auto-verify / paste can pass fresh digits
    const handleVerifyOtp = async (e, otpArray) => {
        if (e && e.preventDefault) e.preventDefault();

        const enteredOtp = (otpArray || otp).join("");
        if (enteredOtp.length < 6) {
            toast.error("Please enter all 6 digits of the code");
            return;
        }

        setLoading(true);
        setOtpStatus("checking");

        try {
            const response = await fetch(`${API}/api/auth/signin/save`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email, otp: enteredOtp }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message);

            setOtpStatus("success");
            dispatch(setUser(data.user));
            toast.success("Email verified. Welcome!");

            setTimeout(() => {
                navigate("/homepage", { replace: true });
            }, 600);
        } catch (err) {
            setOtpStatus("error");
            toast.error(err.message || "Verification failed");

            setTimeout(() => {
                setOtp(EMPTY_OTP);
                setOtpStatus("idle");
                otpRefs.current[0]?.focus();
            }, 900);
        } finally {
            setLoading(false);
        }
    };

    const resendOTP = async () => {
        if (cooldown > 0) return;
        setLoading(true);
        try {
            const response = await fetch(`${API}/api/auth/signin/resend-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message);

            toast.success("A new code has been sent");
            setOtp(EMPTY_OTP);
            setOtpStatus("idle");
            setCooldown(RESEND_SECONDS);
            otpRefs.current[0]?.focus();
        } catch (err) {
            toast.error(err.message || "Could not resend the code");
        } finally {
            setLoading(false);
        }
    };

    /* ---------------- Render ---------------- */
    return (
        <div className="min-h-screen bg-muted/40 flex items-center justify-center p-4">
            <Card className="w-full max-w-md shadow-sm">
                <CardHeader className="text-center items-center">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="self-start -ml-2 text-muted-foreground"
                        onClick={() => navigate("/authentication")}
                    >
                        <ArrowLeft size={16} className="mr-1" />
                        Back to sign up
                    </Button>

                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                        <KeyRound size={22} />
                    </div>
                    <CardTitle className="text-xl">Verify your email</CardTitle>
                    <CardDescription>
                        We sent a 6-digit code to{" "}
                        <span className="font-medium text-foreground">{email}</span>
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleVerifyOtp} className="space-y-6">
                        <div className="flex justify-between items-center gap-2" onPaste={handleOtpPaste}>
                            {otp.map((digit, index) => (
                                <Input
                                    key={index}
                                    ref={(el) => (otpRefs.current[index] = el)}
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete={index === 0 ? "one-time-code" : "off"}
                                    maxLength={1}
                                    value={digit}
                                    disabled={loading || otpStatus === "success"}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                    aria-label={`Digit ${index + 1}`}
                                    className={`w-11 h-12 p-0 text-center text-xl font-semibold transition-colors ${otpStatus === "success"
                                            ? "border-green-500 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400 animate-otp-success"
                                            : otpStatus === "error"
                                                ? "border-destructive bg-red-50 text-destructive dark:bg-red-950 animate-shake"
                                                : ""
                                        }`}
                                />
                            ))}
                        </div>

                        <Button type="submit" disabled={loading} className="w-full">
                            {otpStatus === "checking"
                                ? "Verifying..."
                                : otpStatus === "success"
                                    ? "Verified!"
                                    : "Verify code"}
                        </Button>

                        <p className="text-center text-sm text-muted-foreground">
                            Didn't receive the code?{" "}
                            {cooldown > 0 ? (
                                <span>Resend in {cooldown}s</span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={resendOTP}
                                    disabled={loading}
                                    className="font-medium text-foreground underline underline-offset-4 hover:opacity-80"
                                >
                                    Resend
                                </button>
                            )}
                        </p>
                    </form>
                </CardContent>
            </Card>

            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                @keyframes otp-success {
                    0% { transform: scale(1); }
                    40% { transform: scale(1.12); }
                    100% { transform: scale(1); }
                }
                .animate-shake { animation: shake 0.4s ease-in-out; }
                .animate-otp-success { animation: otp-success 0.35s ease-in-out; }
            `}</style>
        </div>
    );
}