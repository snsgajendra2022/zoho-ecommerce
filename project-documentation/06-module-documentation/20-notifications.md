# Module 20: Notifications (`/notifications`)

## 1. Introduction & Purpose
Provides an in-app notification center and header bell indicator for order updates, system alerts, and account events.

- **Location**: `app/notifications/page.tsx`, `components/NotificationBell.tsx`, `components/NotificationCard.tsx`, `hooks/useNotifications.ts`, `lib/notification-api.ts`, `app/_zustand/notificationStore.ts`, `types/notification.ts`

---

## 2. How It Works
- `useNotifications.ts` fetches notifications via `lib/notification-api.ts` and updates `useNotificationStore`.
- Supports filtering, pagination, bulk selection (`selectAll`, `toggleSelection`), `markAsRead`, `markAsUnread`, and `deleteNotification`.

### Tester Verification Checklist
- [ ] Open `/notifications` and test filter tabs, mark as read/unread, and delete actions.
