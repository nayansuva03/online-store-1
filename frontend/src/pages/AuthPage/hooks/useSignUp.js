import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { EMPTY_FORM } from "../constants";
import { validateEmail } from "../utils";
import { signUp, sendOtp } from "../api/authApi";
import useFormFields from "./useFormFields";

export default function useSignUp(setError) {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const { formData, handleInputChange } = useFormFields(EMPTY_FORM, setError);

    const handleSignUpSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const { firstName, lastName, email, password, confirmPassword } = formData;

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
            await signUp({ firstName, lastName, email, password });
            // Step 2: email the OTP
            await sendOtp(email);

            toast.success("Verification code sent to your email");
            // Only the email is needed on the OTP page (never pass the password around)
            navigate("/verify-otp", { state: { email } });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return { formData, handleInputChange, handleSignUpSubmit, loading };
}
