import { useState } from "react";
import { useDispatch } from "react-redux";
import { GoogleLogin } from "@react-oauth/google";
import { CheckCircle2, KeyRound } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { setUser } from "@/redux/slices/userSlice";
import useTheme from "@/hooks/useTheme";
import PasswordInput from "@/pages/AuthPage/components/PasswordInput";
import ErrorBanner from "@/pages/AuthPage/components/ErrorBanner";
import { createPassword, linkGoogle } from "../api/profileApi";

// A Google button that stays disabled until the form above it is filled in
function GoogleConfirm({ enabled, onCredential, onError }) {
    const { theme } = useTheme();
    return (
        <div className={enabled ? "" : "pointer-events-none opacity-50"} aria-disabled={!enabled}>
            <GoogleLogin
                width="300"
                shape="rectangular"
                theme={theme === "dark" ? "filled_black" : "outline"}
                onSuccess={(res) => onCredential(res.credential)}
                onError={() => onError("Google sign-in failed. Please try again.")}
            />
        </div>
    );
}

function MethodCard({ title, description, linked, action, children }) {
    return (
        <div className="rounded-lg border border-border p-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="font-medium">{title}</p>
                    <p className="text-sm text-muted-foreground">{description}</p>
                </div>
                {linked ? (
                    <span className="flex shrink-0 items-center gap-1.5 text-sm text-green-600">
                        <CheckCircle2 size={16} /> Linked
                    </span>
                ) : (
                    action
                )}
            </div>
            {children}
        </div>
    );
}

export default function LoginMethods({ user }) {
    const dispatch = useDispatch();
    const [open, setOpen] = useState(null); // "google" | "password" | null
    const [error, setError] = useState("");

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [busy, setBusy] = useState(false);

    const toggle = (which) => {
        setError("");
        setOpen((o) => (o === which ? null : which));
    };

    const finish = (data, message) => {
        dispatch(setUser(data.user));
        setOpen(null);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        toast.success(message);
    };

    const handleLinkGoogle = async (credential) => {
        setBusy(true);
        setError("");
        try {
            finish(await linkGoogle(currentPassword, credential), "Google account linked");
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const handleCreatePassword = async (credential) => {
        setBusy(true);
        setError("");
        try {
            finish(await createPassword(newPassword, credential), "Password created");
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const passwordFormValid = newPassword.length >= 8 && newPassword.length <= 72 && newPassword === confirmPassword;

    return (
        <section className="rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold">Login methods</h2>
            <p className="mt-1 text-sm text-muted-foreground">Link both so you can sign in either way.</p>

            <div className="mt-5 space-y-4">
                {/* Google */}
                <MethodCard
                    title="Google account"
                    description="Sign in with one tap."
                    linked={user.hasGoogle}
                    action={
                        <Button variant="outline" onClick={() => toggle("google")} className="cursor-pointer">
                            Link Google account
                        </Button>
                    }
                >
                    {open === "google" && !user.hasGoogle && (
                        <div className="mt-4 space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="g-current">Confirm with your current password</Label>
                                <PasswordInput
                                    id="g-current"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="Current password"
                                    autoComplete="current-password"
                                />
                            </div>
                            <ErrorBanner message={error} />
                            <GoogleConfirm
                                enabled={!!currentPassword && !busy}
                                onCredential={handleLinkGoogle}
                                onError={setError}
                            />
                        </div>
                    )}
                </MethodCard>

                {/* Password */}
                <MethodCard
                    title="Password"
                    description="Sign in with your email and password."
                    linked={user.hasPassword}
                    action={
                        <Button variant="outline" onClick={() => toggle("password")} className="cursor-pointer">
                            <KeyRound /> Link password
                        </Button>
                    }
                >
                    {open === "password" && !user.hasPassword && (
                        <div className="mt-4 space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="p-new">New password</Label>
                                <PasswordInput
                                    id="p-new"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="8 to 72 characters"
                                    autoComplete="new-password"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="p-confirm">Confirm password</Label>
                                <PasswordInput
                                    id="p-confirm"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Re-enter password"
                                    autoComplete="new-password"
                                />
                                {confirmPassword && newPassword !== confirmPassword && (
                                    <p className="text-xs text-destructive">Passwords do not match.</p>
                                )}
                            </div>
                            <ErrorBanner message={error} />
                            <p className="text-xs text-muted-foreground">
                                For safety, confirm it is you by choosing your Google account.
                            </p>
                            <GoogleConfirm
                                enabled={passwordFormValid && !busy}
                                onCredential={handleCreatePassword}
                                onError={setError}
                            />
                        </div>
                    )}
                </MethodCard>
            </div>
        </section>
    );
}
