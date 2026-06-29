/**
 * Smoke test for the logging middleware.
 *
 * Run:  node ./Campus-Evaluation-FE/logging-middleware/scripts/smoke-test.js
 *
 * This verifies:
 *  1. Validation rejects bad inputs
 *  2. initLogger works correctly
 *  3. Log sends a real request to the evaluation service (requires valid credentials)
 */

import { initLogger, Log, buildAndValidateLogPayload } from "../src/index.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function loadEnvFile() {
  const currentFilePath = fileURLToPath(import.meta.url);
  const scriptsDir = path.dirname(currentFilePath);
  const envPath = path.join(scriptsDir, "..", ".env");

  if (!fs.existsSync(envPath)) {
    return;
  }

  const content = fs.readFileSync(envPath, "utf8");
  const lines = content.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex <= 0) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim().replace(/^['\"]|['\"]$/g, "");
    if (key && process.env[key] == null) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const clientID = process.env.AFFORDMED_CLIENT_ID || process.env.CLIENT_ID || process.env.CLIENTID;
const clientSecret = process.env.AFFORDMED_CLIENT_SECRET || process.env.CLIENT_SECRET || process.env.CLIENTSECRET;
const accessTokenFromEnv = process.env.AFFORDMED_API_TOKEN || process.env.LOG_API_TOKEN || process.env.API_TOKEN || process.env.TOKEN;

const email = process.env.AFFORDMED_EMAIL || process.env.EMAIL;
const name = process.env.AFFORDMED_NAME || process.env.NAME;
const rollNo = process.env.AFFORDMED_ROLL_NO || process.env.ROLL_NO || process.env.ROLLNO;
const accessCode = process.env.AFFORDMED_ACCESS_CODE || process.env.ACCESS_CODE || process.env.ACCESSCODE;

const AUTH_URL = "http://4.224.186.213/evaluation-service/auth";

async function fetchAccessTokenIfNeeded() {
  const hasAuthInputs = email && name && rollNo && accessCode && clientID && clientSecret;

  if (hasAuthInputs) {
    const response = await fetch(AUTH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        name,
        rollNo,
        accessCode,
        clientID,
        clientSecret,
      }),
    });

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const reason = body?.message || `HTTP ${response.status}`;
      throw new Error(`Failed to fetch bearer token from /auth: ${reason}`);
    }

    const token = body?.access_token;
    if (!token || typeof token !== "string") {
      throw new Error("Auth response does not include access_token");
    }

    return token;
  }

  if (accessTokenFromEnv && accessTokenFromEnv.trim()) {
    return accessTokenFromEnv.trim();
  }

  return null;
}

function findMissingAuthInputNames() {
  const missing = [];
  if (!email) missing.push("EMAIL (or AFFORDMED_EMAIL)");
  if (!name) missing.push("NAME (or AFFORDMED_NAME)");
  if (!rollNo) missing.push("ROLL_NO/ROLLNO (or AFFORDMED_ROLL_NO)");
  if (!accessCode) missing.push("ACCESS_CODE/ACCESSCODE (or AFFORDMED_ACCESS_CODE)");
  if (!clientID) missing.push("CLIENT_ID/CLIENTID (or AFFORDMED_CLIENT_ID)");
  if (!clientSecret) missing.push("CLIENT_SECRET/CLIENTSECRET (or AFFORDMED_CLIENT_SECRET)");
  return missing;
}

const PASS = "✅";
const FAIL = "❌";
let passed = 0;
let failed = 0;

function assert(label, fn) {
  try {
    fn();
    console.log(`  ${PASS} ${label}`);
    passed++;
  } catch (err) {
    console.log(`  ${FAIL} ${label}`);
    console.log(`     → ${err.message}`);
    failed++;
  }
}

async function assertAsync(label, fn) {
  try {
    await fn();
    console.log(`  ${PASS} ${label}`);
    passed++;
  } catch (err) {
    console.log(`  ${FAIL} ${label}`);
    console.log(`     → ${err.message}`);
    failed++;
  }
}

function assertThrows(label, fn) {
  try {
    fn();
    console.log(`  ${FAIL} ${label} (expected throw, but did not throw)`);
    failed++;
  } catch {
    console.log(`  ${PASS} ${label}`);
    passed++;
  }
}

async function assertThrowsAsync(label, fn) {
  try {
    await fn();
    console.log(`  ${FAIL} ${label} (expected throw, but did not throw)`);
    failed++;
  } catch {
    console.log(`  ${PASS} ${label}`);
    passed++;
  }
}

// ─────────────────────────────────────────────────────────────────────────────────
console.log("\n🧪 Logging Middleware — Smoke Tests\n");

// ── 1. Validation Tests ──────────────────────────────────────────────────────────
console.log("── Validation ──");

assert("Valid backend payload", () => {
  const result = buildAndValidateLogPayload("backend", "error", "handler", "test message");
  if (result.stack !== "backend") throw new Error("stack mismatch");
  if (result.level !== "error") throw new Error("level mismatch");
  if (result.package !== "handler") throw new Error("package mismatch");
});

assert("Valid frontend payload", () => {
  const result = buildAndValidateLogPayload("frontend", "info", "component", "rendered");
  if (result.stack !== "frontend") throw new Error("stack mismatch");
});

assert("Normalises to lowercase", () => {
  const result = buildAndValidateLogPayload("BACKEND", "ERROR", "HANDLER", "test");
  if (result.stack !== "backend") throw new Error("stack not lowered");
  if (result.level !== "error") throw new Error("level not lowered");
  if (result.package !== "handler") throw new Error("package not lowered");
});

assertThrows("Rejects invalid stack", () => {
  buildAndValidateLogPayload("mobile", "error", "handler", "test");
});

assertThrows("Rejects invalid level", () => {
  buildAndValidateLogPayload("backend", "critical", "handler", "test");
});

assertThrows("Rejects invalid package for stack", () => {
  buildAndValidateLogPayload("backend", "error", "component", "test"); // component is frontend-only
});

assertThrows("Rejects frontend-only package on backend", () => {
  buildAndValidateLogPayload("backend", "error", "style", "test");
});

assertThrows("Rejects backend-only package on frontend", () => {
  buildAndValidateLogPayload("frontend", "error", "db", "test");
});

assertThrows("Rejects empty stack", () => {
  buildAndValidateLogPayload("", "error", "handler", "test");
});

assertThrows("Rejects empty message", () => {
  buildAndValidateLogPayload("backend", "error", "handler", "");
});

assert("Shared packages work on backend", () => {
  buildAndValidateLogPayload("backend", "info", "auth", "token validated");
});

assert("Shared packages work on frontend", () => {
  buildAndValidateLogPayload("frontend", "info", "auth", "user logged in");
});

// ── 2. Logger initialisation ────────────────────────────────────────────────────
console.log("\n── Logger Init ──");

assertThrows("initLogger rejects missing credentials", () => {
  initLogger({});
});

assert("initLogger accepts valid credentials", () => {
  if (!clientID || !clientSecret) {
    throw new Error("Set AFFORDMED_CLIENT_ID/AFFORDMED_CLIENT_SECRET (or CLIENT_ID/CLIENT_SECRET) in logging-middleware/.env");
  }

  initLogger({ clientID, clientSecret });
});

// ── 3. Live API test (requires network + valid credentials) ─────────────────────
console.log("\n── Live API Call ──");

let liveTokenReady = false;

await assertAsync("Fetches bearer token from env or auth API", async () => {
  const token = await fetchAccessTokenIfNeeded();
  if (!token) {
    const missingInputs = findMissingAuthInputNames();
    const missingSuffix = missingInputs.length
      ? ` Missing: ${missingInputs.join(", ")}`
      : "";
    throw new Error(
      "Set AFFORDMED_API_TOKEN (or API_TOKEN/LOG_API_TOKEN/TOKEN), or provide EMAIL/NAME/ROLL_NO/ACCESS_CODE with CLIENT_ID/CLIENT_SECRET in logging-middleware/.env." +
        missingSuffix
    );
  }

  initLogger({
    clientID,
    clientSecret,
    accessToken: token,
  });
  liveTokenReady = true;
});

if (liveTokenReady) {
  await assertAsync("Log sends to evaluation service", async () => {
    const result = await Log("backend", "info", "middleware", "Smoke test log entry");
    if (!result || !result.logID) {
      throw new Error(`Unexpected response: ${JSON.stringify(result)}`);
    }
    console.log(`     → logID: ${result.logID}`);
  });
} else {
  console.log("  ⏭️ Skipped log API call because no valid bearer token was available.");
}

// ── Summary ─────────────────────────────────────────────────────────────────────
console.log(`\n──────────────────────────────────`);
console.log(`  ${passed} passed, ${failed} failed`);
console.log(`──────────────────────────────────\n`);

process.exit(failed > 0 ? 1 : 0);
