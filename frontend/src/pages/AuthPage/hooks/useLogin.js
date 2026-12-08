import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

import { setUser } from "@/redux/slices/userSlice";
import { EMPTY_FORM } from "../constants";
import { validateEmail } from "../utils";
import { login, sendOtp } from "../api/authApi";
import useFormFields from "./useFormFields";

export default function useLogin(setError) {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);
    const { formData, handleInputChange } = useFormFields(EMPTY_FORM, setError);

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
            const { ok, data } = await login(formData.email, formData.password);

            if (!ok) {
                // Account exists but the email was never verified -> send a new OTP
                if (data.needsVerification) {
                    await sendOtp(data.email);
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

    return { formData, handleInputChange, handleLoginSubmit, loading };
}
