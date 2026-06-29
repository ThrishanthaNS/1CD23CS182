/**
 * Core Log function – the main export of the logging middleware.
 *
 * Usage:
 *   import { Log } from "@affordmed/logging-middleware";
 *
 *   Log("backend", "error", "handler", "received string, expected bool");
 *   Log("backend", "fatal", "db",      "Critical database connection failure.");
 *   Log("frontend", "warn", "component", "Deprecated prop used in UserCard");
 */

import {
  getLoggerApiUrl,
  getLoggerAuthHeaderValue,
  isLoggerInitialised,
} from "../config/runtime.js";
import { buildAndValidateLogPayload } from "../utils/validation.js";

/**
 * Send a structured log entry to the evaluation‑service API.
 *
 * @param {string} stack       – "backend" | "frontend"
 * @param {string} level       – "debug" | "info" | "warn" | "error" | "fatal"
 * @param {string} packageName – allowed package name for the given stack
 * @param {string} message     – descriptive log message
 * @returns {Promise<{ logID: string, message: string }>} – API response on success
 * @throws {Error} on validation failure, missing credentials, or HTTP errors
 */
export async function Log(stack, level, packageName, message) {
  // ── 1. Validate payload ───────────────────────────────────────────────────
  const payload = buildAndValidateLogPayload(stack, level, packageName, message);

  // ── 2. Check that credentials are configured ─────────────────────────────
  if (!isLoggerInitialised()) {
    throw new Error(
      "[Log] Logger not initialised. Call initLogger({ clientID, clientSecret, accessToken }) first."
    );
  }

  const authHeaderValue = getLoggerAuthHeaderValue();
  const headers = {
    "Content-Type": "application/json",
  };

  if (authHeaderValue) {
    headers.Authorization = authHeaderValue;
  }

  // ── 3. Send the log to the evaluation service ────────────────────────────
  let response;
  try {
    response = await fetch(getLoggerApiUrl(), {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
  } catch (networkError) {
    throw new Error(
      `[Log] Network error while sending log: ${networkError.message}`
    );
  }

  // ── 4. Parse response body ───────────────────────────────────────────────
  let responseBody = null;
  try {
    responseBody = await response.json();
  } catch {
    responseBody = null;
  }

  // ── 5. Handle non‑2xx responses ──────────────────────────────────────────
  if (!response.ok) {
    const reason = responseBody?.message || `HTTP ${response.status}`;
    throw new Error(
      `[Log] Failed to send log (${response.status}): ${reason}`
    );
  }

  // ── 6. Return the successful response ────────────────────────────────────
  // Expected: { logID: "...", message: "log created successfully" }
  return responseBody;
}
