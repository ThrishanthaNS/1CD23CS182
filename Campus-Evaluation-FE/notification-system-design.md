# Notification System Design

## Stage 1

### Goal

Show top unread notifications first by combining:

- Priority by type: Placement > Result > Event
- Recency within same type (newer first)

### Approach

1. Fetch notifications from the protected Notification API.
2. Filter unread notifications.
3. Convert each notification to a comparable pair:
	- `weight` from type
	- `timestampMs` from timestamp
4. Keep only top `N` efficiently with a bounded min-heap of size `N`:
	- Push until heap has `N` items
	- For each next item, compare with heap root (lowest in top set)
	- Replace root only if candidate has higher priority
5. Sort final heap descending for final display order.

### Time Complexity

- Let total notifications be `M`, result size be `N` (default 10)
- Heap processing: `O(M log N)`
- Final ordering of top items: `O(N log N)`

This is efficient for continuous incoming notifications because we do not sort the full list every time.

### Stage 1 Deliverable in This Repo

- Backend code in `notification-app-be`
- Simple UI served by backend at `/`
- Top notifications endpoint at `/api/top-notifications`
