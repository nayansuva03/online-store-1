const API = import.meta.env.VITE_BACKEND_URL;

// One place for headers, credentials and JSON parsing
async function request(method, path, body) {
    const response = await fetch(`${API}${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
}

const post = (path, body) => request("POST", path, body);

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

// --- session helpers (used by the Navbar / useAuthSession) ---

// Who is logged in right now? (needs the accessToken cookie)
export const getMe = () => request("GET", "/api/auth/me");

// Access token lasts 15 min; this uses the refreshToken cookie to get a new one
export const refreshToken = () => post("/api/auth/refresh-token", {});

export const logout = () => post("/api/auth/logout", {});
