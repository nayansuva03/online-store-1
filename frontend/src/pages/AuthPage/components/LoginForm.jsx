import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import IconInput from "./IconInput";
import PasswordInput from "./PasswordInput";
import useLogin from "../hooks/useLogin";
import useEnterToNext from "../hooks/useEnterToNext";

export default function LoginForm({ setError }) {
    const { formData, handleInputChange, handleLoginSubmit, loading } = useLogin(setError);
    const { setRef, onKeyDown } = useEnterToNext(2);

    return (
        <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <IconInput
                    icon={Mail}
                    id="login-email"
                    ref={setRef(0)}
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onKeyDown={onKeyDown(0)}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <PasswordInput
                    id="login-password"
                    ref={setRef(1)}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    onKeyDown={onKeyDown(1)}
                />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Logging in..." : "Log in"}
            </Button>
        </form>
    );
}
