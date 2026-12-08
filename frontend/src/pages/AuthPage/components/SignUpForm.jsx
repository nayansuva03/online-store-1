import { Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import IconInput from "./IconInput";
import PasswordInput from "./PasswordInput";
import useSignUp from "../hooks/useSignUp";
import useEnterToNext from "../hooks/useEnterToNext";

export default function SignUpForm({ setError }) {
    const { formData, handleInputChange, handleSignUpSubmit, loading } = useSignUp(setError);
    const { setRef, onKeyDown } = useEnterToNext(5);

    return (
        <form onSubmit={handleSignUpSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                    <Label htmlFor="signup-first">First name</Label>
                    <IconInput
                        icon={User}
                        id="signup-first"
                        ref={setRef(0)}
                        type="text"
                        name="firstName"
                        placeholder="First name"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        onKeyDown={onKeyDown(0)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="signup-last">Last name (optional)</Label>
                    <IconInput
                        icon={User}
                        id="signup-last"
                        ref={setRef(1)}
                        type="text"
                        name="lastName"
                        placeholder="Last name"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        onKeyDown={onKeyDown(1)}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <IconInput
                    icon={Mail}
                    id="signup-email"
                    ref={setRef(2)}
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onKeyDown={onKeyDown(2)}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <PasswordInput
                    id="signup-password"
                    ref={setRef(3)}
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleInputChange}
                    onKeyDown={onKeyDown(3)}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="signup-confirm">Confirm password</Label>
                <PasswordInput
                    id="signup-confirm"
                    ref={setRef(4)}
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    onKeyDown={onKeyDown(4)}
                />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Sending code..." : "Sign up"}
            </Button>
        </form>
    );
}
