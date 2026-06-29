const NOTIFICATIONS_URL = "http://4.224.186.213/evaluation-service/notifications";

export async function fetchNotifications(accessToken) {
  const response = await fetch(NOTIFICATIONS_URL, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    }
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.message || `Notifications API failed with HTTP ${response.status}`);
  }

  if (!Array.isArray(body?.notifications)) {
    throw new Error("Notifications API did not return notifications array");
  }

  return body.notifications;
}
