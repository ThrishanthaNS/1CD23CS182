const loadBtn = document.querySelector("#loadBtn");
const limitInput = document.querySelector("#limit");
const statusEl = document.querySelector("#status");
const rowsEl = document.querySelector("#rows");

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#b91c1c" : "#065f46";
}

function renderRows(notifications) {
  rowsEl.innerHTML = "";

  for (const item of notifications) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.ID || "-"}</td>
      <td>${item.Type || "-"}</td>
      <td>${item.Message || "-"}</td>
      <td>${item.Timestamp || "-"}</td>
    `;
    rowsEl.appendChild(row);
  }
}

async function loadTopNotifications() {
  const limit = Math.max(1, Number(limitInput.value || 10));
  setStatus("Loading...");

  try {
    const response = await fetch(`/api/top-notifications?limit=${encodeURIComponent(limit)}`);
    const body = await response.json();

    if (!response.ok) {
      throw new Error(body?.message || `HTTP ${response.status}`);
    }

    renderRows(body.notifications || []);
    setStatus(`Loaded ${body.count} notifications.`);
  } catch (error) {
    rowsEl.innerHTML = "";
    setStatus(error.message || "Failed to load notifications", true);
  }
}

loadBtn.addEventListener("click", loadTopNotifications);
loadTopNotifications();
