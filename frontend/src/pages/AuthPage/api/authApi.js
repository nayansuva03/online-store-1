const API = import.meta.env.VITE_BACKEND_URL;

// One place for headers, credentials and JSON parsing
async function post(path, body) {
    const response = await fetch(`${API}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
    });
    const data = await response.json();
    return { ok: response.ok, data };
}

// Same as post(), but throws an Error(message) when the request fails
async function postOrThrow(path, body) {
    const { ok, data } = await post(path, body);
    if (!ok) throw new Error(data.message);
    return data;
}

// Returns { ok, data } because the caller needs to check data.needsVerification
export const login = (email, password) => post("/api/auth/login", { email, password });

export const signUp = (payload) => postOrThrow("/api/auth/signin", payload);

export const sendOtp = (email) => postOrThrow("/api/auth/signin/send-otp", { email });

export const googleLogin = (credential) => postOrThrow("/api/auth/google", { credential });
