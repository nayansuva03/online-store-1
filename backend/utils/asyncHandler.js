import { fail } from "./apiResponse.js";

export const asyncHandler = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err?.code === 11000) {
      return fail(res, 409, "This account already exists.");
    }
    console.error("[authController]", err);
    return fail(res, 500, "Something went wrong. Please try again.");
  }
};
