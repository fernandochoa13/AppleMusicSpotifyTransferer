import { SignJWT, importPKCS8 } from "jose";
import fs from "fs";
import path from "path";

let cachedToken: { token: string; expiresAt: number } | null = null;

export async function generateDeveloperToken(): Promise<string> {
  // Return cached token if still valid (with 5 min buffer)
  if (cachedToken && cachedToken.expiresAt > Date.now() + 5 * 60 * 1000) {
    return cachedToken.token;
  }

  const teamId = process.env.APPLE_TEAM_ID;
  const keyId = process.env.APPLE_KEY_ID;
  const privateKeyPath = process.env.APPLE_PRIVATE_KEY_PATH;

  if (!teamId || !keyId || !privateKeyPath) {
    throw new Error("Missing Apple Music configuration (APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY_PATH)");
  }

  const resolvedPath = path.resolve(process.cwd(), privateKeyPath);
  const privateKeyPem = fs.readFileSync(resolvedPath, "utf8");
  const privateKey = await importPKCS8(privateKeyPem, "ES256");

  const now = Math.floor(Date.now() / 1000);
  const expiresIn = 60 * 60 * 24 * 180; // 180 days (max allowed)

  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "ES256", kid: keyId })
    .setIssuer(teamId)
    .setIssuedAt(now)
    .setExpirationTime(now + expiresIn)
    .sign(privateKey);

  cachedToken = {
    token,
    expiresAt: Date.now() + expiresIn * 1000,
  };

  return token;
}
