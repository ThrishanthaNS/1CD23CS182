/**
 * @affordmed/logging-middleware
 *
 * Reusable logging middleware that sends structured log entries to the
 * AffordMed evaluation‑service API.
 *
 * Quick start:
 *
 *   import { initLogger, Log } from "@affordmed/logging-middleware";
 *
 *   // Initialise once at app startup with credentials from registration
 *   initLogger({
 *     clientID:     "d9cbb699-6a27-44a5-8d59-8b1befa816da",
 *     clientSecret: "tVJaaaRBSeXcRXeM",
 *   });
 *
 *   // Then log from anywhere
 *   await Log("backend", "error", "handler", "received string, expected bool");
 *   await Log("frontend", "info", "component", "Dashboard rendered successfully");
 */

// ── Core Log function ───────────────────────────────────────────────────────────
export { Log } from "./middleware/log.js";

// ── Configuration ───────────────────────────────────────────────────────────────
export {
  initLogger,
  getLoggerApiUrl,
  getLoggerAuthUrl,
  getLoggerAuthHeaderValue,
  setLoggerAccessToken,
  hasLoggerAccessToken,
  isLoggerInitialised,
} from "./config/runtime.js";

// ── Constants (for advanced consumers who need to inspect allowed values) ───────
export {
  VALID_STACKS,
  VALID_LEVELS,
  VALID_PACKAGES,
  API_BASE_URL,
  LOG_ENDPOINT,
} from "./config/constants.js";

// ── Validation utility (for consumers who want to pre-validate) ─────────────────
export { buildAndValidateLogPayload } from "./utils/validation.js";
