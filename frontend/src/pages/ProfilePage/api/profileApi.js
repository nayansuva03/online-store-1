import { refreshToken } from "@/pages/AuthPage/api/authApi";

const API = import.meta.env.VITE_BACKEND_URL;

async function send(method, path, body) {
    const isForm = body instanceof FormData;
    const response = await fetch(`${API}${path}`, {
        method,
        // for FormData the browser sets the multipart header (with boundary) itself
        headers: body === undefined || isForm ? {} : { "Content-Type": "application/json" },
        credentials: "include",
        body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
}

// Only an expired/missing ACCESS TOKEN should trigger a refresh. A 401 such as
// "Current password is incorrect" must not.
const isTokenProblem = (r) =>
    r.status === 401 && /access token|access denied/i.test(r.data?.message || "");

// Logged-in request: refreshes the 15 min access token once if needed,
// returns the JSON body, throws Error(message) on failure.
async function request(method, path, body) {
    let r = await send(method, path, body);

    if (isTokenProblem(r)) {
        const refreshed = await refreshToken();
        if (refreshed.ok) r = await send(method, path, body);
    }

    if (!r.ok) throw new Error(r.data?.message || "Something went wrong. Please try again.");
    return r.data;
}

export const updateDetails = (details) => request("PATCH", "/api/auth/update-details", details);

export const uploadProfilePicture = (file) => {
    const form = new FormData();
    form.append("avatar", file);
    return request("PATCH", "/api/auth/profile-picture", form);
};

export const linkGoogle = (currentPassword, googleCredential) =>
    request("PATCH", "/api/auth/link-google", { currentPassword, googleCredential });

export const createPassword = (newPassword, googleCredential) =>
    request("PATCH", "/api/auth/create-password", { newPassword, googleCredential });

export const getAddresses = () => request("GET", "/api/addresses");

export const addAddress = (address) => request("POST", "/api/addresses", address);

export const updateAddress = (id, address) => request("PATCH", `/api/addresses/${id}`, address);

export const setDefaultAddress = (id) => request("PATCH", `/api/addresses/${id}/default`);

export const deleteAddress = (id) => request("DELETE", `/api/addresses/${id}`);
