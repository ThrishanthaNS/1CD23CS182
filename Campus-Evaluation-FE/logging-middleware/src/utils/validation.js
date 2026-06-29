/**
 * Validation utilities for the logging middleware.
 *
 * Ensures every log payload complies with the evaluation‑service constraints
 * before the network request is made, so invalid calls fail fast and loudly.
 */

import { VALID_STACKS, VALID_LEVELS, VALID_PACKAGES } from "../config/constants.js";

/**
 * Validate and build the log payload.
 *
 * @param {string} stack       – "backend" | "frontend"
 * @param {string} level       – "debug" | "info" | "warn" | "error" | "fatal"
 * @param {string} packageName – one of the allowed package values for the given stack
 * @param {string} message     – free‑form descriptive log message
 * @returns {{ stack: string, level: string, package: string, message: string }}
 * @throws {Error} if any argument is invalid
 */
export function buildAndValidateLogPayload(stack, level, packageName, message) {
  // ── Type checks ───────────────────────────────────────────────────────────
  if (typeof stack !== "string" || stack.length === 0) {
    throw new Error(`[Log] "stack" must be a non-empty string. Received: ${JSON.stringify(stack)}`);
  }
  if (typeof level !== "string" || level.length === 0) {
    throw new Error(`[Log] "level" must be a non-empty string. Received: ${JSON.stringify(level)}`);
  }
  if (typeof packageName !== "string" || packageName.length === 0) {
    throw new Error(`[Log] "package" must be a non-empty string. Received: ${JSON.stringify(packageName)}`);
  }
  if (typeof message !== "string" || message.length === 0) {
    throw new Error(`[Log] "message" must be a non-empty string. Received: ${JSON.stringify(message)}`);
  }

  // Normalise to lowercase as required by the API
  const normStack = stack.toLowerCase().trim();
  const normLevel = level.toLowerCase().trim();
  const normPackage = packageName.toLowerCase().trim();
  const trimmedMessage = message.trim();

  // ── Value checks ──────────────────────────────────────────────────────────
  if (!VALID_STACKS.includes(normStack)) {
    throw new Error(
      `[Log] Invalid stack "${normStack}". Allowed values: ${VALID_STACKS.join(", ")}`
    );
  }

  if (!VALID_LEVELS.includes(normLevel)) {
    throw new Error(
      `[Log] Invalid level "${normLevel}". Allowed values: ${VALID_LEVELS.join(", ")}`
    );
  }

  const allowedPackages = VALID_PACKAGES[normStack];
  if (!allowedPackages.includes(normPackage)) {
    throw new Error(
      `[Log] Invalid package "${normPackage}" for stack "${normStack}". ` +
        `Allowed values: ${allowedPackages.join(", ")}`
    );
  }

  return {
    stack: normStack,
    level: normLevel,
    package: normPackage,
    message: trimmedMessage,
  };
}
