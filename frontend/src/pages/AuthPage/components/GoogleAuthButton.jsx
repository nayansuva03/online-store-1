import { GoogleLogin } from "@react-oauth/google";
import useGoogleAuth from "../hooks/useGoogleAuth";

export default function GoogleAuthButton({ theme, setError }) {
    const { handleGoogleSuccess, handleGoogleError } = useGoogleAuth(setError);

    return (
        <div className="flex justify-center w-full">
            <GoogleLogin
                width="384"
                theme={theme === "dark" ? "filled_black" : "outline"}
                shape="rectangular"
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
            />
        </div>
    );
}
