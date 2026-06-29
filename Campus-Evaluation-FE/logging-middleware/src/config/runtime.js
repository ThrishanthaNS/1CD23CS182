/**
 * Runtime configuration for the logging middleware.
 *
 * Consumers initialise the logger by calling `initLogger({ clientID, clientSecret })`
 * before issuing any Log() calls.  The credentials are obtained once from the
 * registration endpoint and must be persisted by the consumer.
 */

import { API_BASE_URL, LOG_ENDPOINT } from "./constants.js";

// ── Internal state ──────────────────────────────────────────────────────────────
let _clientID = null;
let _clientSecret = null;
let _accessToken = null;
let _apiUrl = LOG_ENDPOINT; // default; can be overridden
let _authUrl = `${API_BASE_URL}/auth`;

/**
 * Initialise the logger with credentials received from the registration API.
 *
 * @param {Object}  opts
 * @param {string}  opts.clientID      – clientID from the registration response
 * @param {string}  opts.clientSecret  – clientSecret from the registration response
 * @param {string} [opts.apiUrl]       – optional override for the log endpoint URL
 * @param {string} [opts.authUrl]      – optional override for the auth endpoint URL
 * @param {string} [opts.accessToken]  – bearer token from the auth API response
 */
export function initLogger({ clientID, clientSecret, apiUrl, authUrl, accessToken } = {}) {
  if (!clientID || !clientSecret) {
    throw new Error(
      "initLogger requires both clientID and clientSecret. " +
        "Register at http://4.224.186.213/evaluation-service/register to obtain them."
    );
  }
  _clientID = clientID;
  _clientSecret = clientSecret;
  if (apiUrl) _apiUrl = apiUrl;
  if (authUrl) _authUrl = authUrl;
  if (typeof accessToken === "string" && accessToken.trim()) {
    _accessToken = accessToken.trim();
  }
}

/**
 * Set or update bearer token explicitly.
 * @param {string} accessToken
 */
export function setLoggerAccessToken(accessToken) {
  if (!accessToken || typeof accessToken !== "string" || !accessToken.trim()) {
    throw new Error("setLoggerAccessToken requires a non-empty string token");
  }
  _accessToken = accessToken.trim();
}

/**
 * Returns current auth endpoint URL.
 * @returns {string}
 */
export function getLoggerAuthUrl() {
  return _authUrl;
}

/**
 * Returns the log API URL currently in use.
 * @returns {string}
 */
export function getLoggerApiUrl() {
  return _apiUrl;
}

/**
 * Returns the Authorization header value.
 * Uses Bearer token when available, otherwise falls back to Basic client credentials.
 * Returns null if credentials have not been configured.
 * @returns {string|null}
 */
export function getLoggerAuthHeaderValue() {
  if (_accessToken) {
    return `Bearer ${_accessToken}`;
  }

  if (!_clientID || !_clientSecret) return null;

  // In Node.js use Buffer; in the browser use btoa
  const credentials = `${_clientID}:${_clientSecret}`;
  let encoded;
  if (typeof btoa === "function") {
    encoded = btoa(credentials);
  } else if (typeof Buffer !== "undefined") {
    encoded = Buffer.from(credentials).toString("base64");
  } else {
    throw new Error("No base64 encoder available in this environment");
  }

  return `Basic ${encoded}`;
}

/**
 * Returns true when the logger has been initialised with credentials.
 * @returns {boolean}
 */
export function isLoggerInitialised() {
  return _clientID !== null && _clientSecret !== null;
}

/**
 * Returns true when a bearer token is set.
 * @returns {boolean}
 */
export function hasLoggerAccessToken() {
  return typeof _accessToken === "string" && _accessToken.length > 0;
}
