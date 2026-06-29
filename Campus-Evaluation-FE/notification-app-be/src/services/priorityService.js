const TYPE_WEIGHT = {
  placement: 3,
  result: 2,
  event: 1
};

function toLower(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function toEpochMilliseconds(value) {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getWeight(typeValue) {
  return TYPE_WEIGHT[toLower(typeValue)] || 0;
}

function isUnread(notification) {
  if (notification == null || typeof notification !== "object") {
    return false;
  }

  if (typeof notification.Read === "boolean") return !notification.Read;
  if (typeof notification.read === "boolean") return !notification.read;
  if (typeof notification.isRead === "boolean") return !notification.isRead;
  if (typeof notification.status === "string") return notification.status.toLowerCase() !== "read";
  return true;
}

function buildComparable(notification) {
  const weight = getWeight(notification?.Type || notification?.type);
  const timestampMs = toEpochMilliseconds(notification?.Timestamp || notification?.timestamp);

  return {
    notification,
    weight,
    timestampMs
  };
}

function isLessPriority(a, b) {
  if (a.weight !== b.weight) {
    return a.weight < b.weight;
  }
  return a.timestampMs < b.timestampMs;
}

function swap(items, i, j) {
  const temp = items[i];
  items[i] = items[j];
  items[j] = temp;
}

class MinHeap {
  constructor() {
    this.items = [];
  }

  size() {
    return this.items.length;
  }

  peek() {
    return this.items[0];
  }

  push(value) {
    this.items.push(value);
    this.heapifyUp(this.items.length - 1);
  }

  replaceRoot(value) {
    this.items[0] = value;
    this.heapifyDown(0);
  }

  heapifyUp(index) {
    let i = index;
    while (i > 0) {
      const parentIndex = Math.floor((i - 1) / 2);
      if (!isLessPriority(this.items[i], this.items[parentIndex])) {
        break;
      }
      swap(this.items, i, parentIndex);
      i = parentIndex;
    }
  }

  heapifyDown(index) {
    let i = index;
    while (true) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let smallest = i;

      if (left < this.items.length && isLessPriority(this.items[left], this.items[smallest])) {
        smallest = left;
      }
      if (right < this.items.length && isLessPriority(this.items[right], this.items[smallest])) {
        smallest = right;
      }
      if (smallest === i) {
        break;
      }

      swap(this.items, i, smallest);
      i = smallest;
    }
  }
}

export function getTopPriorityUnreadNotifications(notifications, limit = 10) {
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : 10;
  const heap = new MinHeap();

  for (const notification of notifications || []) {
    if (!isUnread(notification)) {
      continue;
    }

    const candidate = buildComparable(notification);
    if (candidate.weight <= 0) {
      continue;
    }

    if (heap.size() < safeLimit) {
      heap.push(candidate);
      continue;
    }

    if (isLessPriority(heap.peek(), candidate)) {
      heap.replaceRoot(candidate);
    }
  }

  return heap.items
    .slice()
    .sort((a, b) => {
      if (a.weight !== b.weight) return b.weight - a.weight;
      return b.timestampMs - a.timestampMs;
    })
    .map((item) => item.notification);
}
