import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { loadEnvFile, env } from "./config/env.js";
import { getAccessToken } from "./services/authService.js";
import { fetchNotifications } from "./services/notificationsService.js";
import { getTopPriorityUnreadNotifications } from "./services/priorityService.js";

import { initLogger, Log } from "../../logging-middleware/src/index.js";

loadEnvFile();

const clientID = env("AFFORDMED_CLIENT_ID") || env("CLIENT_ID") || env("CLIENTID");
const clientSecret = env("AFFORDMED_CLIENT_SECRET") || env("CLIENT_SECRET") || env("CLIENTSECRET");

if (clientID && clientSecret) {
  initLogger({ clientID, clientSecret });
}

const app = express();
const port = Number(env("PORT", "4000"));

const currentFilePath = fileURLToPath(import.meta.url);
const srcDir = path.dirname(currentFilePath);
const publicDir = path.join(srcDir, "..", "public");

app.use(express.json());
app.use(express.static(publicDir));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/top-notifications", async (req, res) => {
  const limit = Number(req.query.limit || 10);

  try {
    const token = await getAccessToken();
    const notifications = await fetchNotifications(token);
    const topNotifications = getTopPriorityUnreadNotifications(notifications, limit);

    await Log(
      "backend",
      "info",
      "service",
      `Fetched ${notifications.length} notifications and returned top ${topNotifications.length}`
    ).catch(() => null);

    res.json({
      count: topNotifications.length,
      limit: Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : 10,
      notifications: topNotifications
    });
  } catch (error) {
    await Log("backend", "error", "service", `Top notifications fetch failed: ${error.message}`).catch(() => null);
    res.status(500).json({
      message: error.message
    });
  }
});

app.listen(port, () => {
  console.log(`Notification backend running at http://localhost:${port}`);
});
