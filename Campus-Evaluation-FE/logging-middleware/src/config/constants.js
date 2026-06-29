/**
 * Constants for the logging middleware.
 * All values must be lowercase as required by the evaluation service API.
 */

// ── API Configuration ──────────────────────────────────────────────────────────
export const API_BASE_URL = "http://4.224.186.213/evaluation-service";
export const LOG_ENDPOINT = `${API_BASE_URL}/logs`;

// ── Allowed Stack Values ────────────────────────────────────────────────────────
export const VALID_STACKS = Object.freeze(["backend", "frontend"]);

// ── Allowed Level Values ────────────────────────────────────────────────────────
export const VALID_LEVELS = Object.freeze([
  "debug",
  "info",
  "warn",
  "error",
  "fatal",
]);

// ── Allowed Package Values (per stack) ──────────────────────────────────────────

/** Packages that can only be used in Backend Application */
const BACKEND_ONLY_PACKAGES = Object.freeze([
  "cache",
  "controller",
  "cron_job",
  "db",
  "domain",
  "handler",
  "repository",
  "route",
  "service",
]);

/** Packages that can only be used in Frontend Application */
const FRONTEND_ONLY_PACKAGES = Object.freeze([
  "api",
  "component",
  "hook",
  "page",
  "state",
  "style",
]);

/** Packages that can be used in both Backend and Frontend Application */
const SHARED_PACKAGES = Object.freeze([
  "auth",
  "config",
  "middleware",
  "utils",
]);

/** Combined valid packages per stack */
export const VALID_PACKAGES = Object.freeze({
  backend: Object.freeze([...BACKEND_ONLY_PACKAGES, ...SHARED_PACKAGES]),
  frontend: Object.freeze([...FRONTEND_ONLY_PACKAGES, ...SHARED_PACKAGES]),
});
