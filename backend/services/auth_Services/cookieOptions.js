import "dotenv/config";

const isProd = process.env.NODE_ENV === "production";

// Frontend (Vercel) and backend (Render) are different sites in production,
// so cookies need sameSite "none" + secure. Locally "lax" works.
const base = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
};

export const ACCESS_TOKEN_MAX_AGE_MS = 15 * 60 * 1000; // 15 minutes
export const REFRESH_TOKEN_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export const accessCookieOptions = { ...base, maxAge: ACCESS_TOKEN_MAX_AGE_MS };
export const refreshCookieOptions = { ...base, maxAge: REFRESH_TOKEN_MAX_AGE_MS };

// clearCookie needs the same options (without maxAge) that the cookie was set with
export const clearCookieOptions = base;
