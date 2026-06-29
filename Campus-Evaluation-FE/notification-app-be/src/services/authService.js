import { env } from "../config/env.js";

const AUTH_URL = "http://4.224.186.213/evaluation-service/auth";

let cachedToken = null;
let cachedExpiresAtEpochSeconds = 0;

function nowEpochSeconds() {
  return Math.floor(Date.now() / 1000);
}

function hasNonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export async function getAccessToken() {
  const manualToken = env("AFFORDMED_API_TOKEN") || env("API_TOKEN") || env("LOG_API_TOKEN");
  if (hasNonEmpty(manualToken)) {
    return manualToken;
  }

  if (cachedToken && cachedExpiresAtEpochSeconds - 30 > nowEpochSeconds()) {
    return cachedToken;
  }

  const email = env("AFFORDMED_EMAIL") || env("EMAIL");
  const name = env("AFFORDMED_NAME") || env("NAME");
  const rollNo = env("AFFORDMED_ROLL_NO") || env("ROLL_NO") || env("ROLLNO");
  const accessCode = env("AFFORDMED_ACCESS_CODE") || env("ACCESS_CODE") || env("ACCESSCODE");
  const clientID = env("AFFORDMED_CLIENT_ID") || env("CLIENT_ID") || env("CLIENTID");
  const clientSecret = env("AFFORDMED_CLIENT_SECRET") || env("CLIENT_SECRET") || env("CLIENTSECRET");

  if (![email, name, rollNo, accessCode, clientID, clientSecret].every(hasNonEmpty)) {
    throw new Error(
      "Missing auth input. Set AFFORDMED_API_TOKEN or provide EMAIL/NAME/ROLL_NO/ACCESS_CODE/CLIENT_ID/CLIENT_SECRET in notification-app-be/.env"
    );
  }

  const response = await fetch(AUTH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, name, rollNo, accessCode, clientID, clientSecret })
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || `Auth failed with HTTP ${response.status}`);
  }

  if (!hasNonEmpty(body?.access_token)) {
    throw new Error("Auth API did not return access_token");
  }

  cachedToken = body.access_token;
  cachedExpiresAtEpochSeconds = Number(body?.expires_in) || nowEpochSeconds() + 300;
  return cachedToken;
}
