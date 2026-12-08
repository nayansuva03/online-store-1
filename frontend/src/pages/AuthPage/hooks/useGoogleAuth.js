import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

import { setUser } from "@/redux/slices/userSlice";
import { googleLogin } from "../api/authApi";

export default function useGoogleAuth(setError) {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const data = await googleLogin(credentialResponse.credential);
            dispatch(setUser(data.user));
            toast.success("Logged in successfully");
            navigate("/");
        } catch (err) {
            console.error(err);
            setError(err.message);
        }
    };

    const handleGoogleError = () => {
        console.error("Google Login Failed");
        setError("Google sign-in failed. Please try again.");
    };

    return { handleGoogleSuccess, handleGoogleError };
}
