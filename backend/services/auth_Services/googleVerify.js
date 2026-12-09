import { OAuth2Client } from "google-auth-library";
import "dotenv/config";
import { isString } from "../../utils/authValidators.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const verifyGoogleCredential = async (credential) => {
  if (!isString(credential) || !credential) return null;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    return ticket.getPayload();
  } catch {
    return null;
  }
};
