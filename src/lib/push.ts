import * as webpush from "web-push";

/**
 * Web push — order updates, delivery pings and special-date reminders.
 * Requires NEXT_PUBLIC_VAPID_PUBLIC_KEY + VAPID_PRIVATE_KEY (npx web-push generate-vapid-keys).
 */

export const pushEnabled = Boolean(
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY
);

let configured = false;
function ensureConfigured() {
  if (configured) return;
  webpush.setVapidDetails(
    "mailto:hello@abbycakes.ng",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
  );
  configured = true;
}

export type PushSub = { endpoint: string; keys: { p256dh: string; auth: string } };

export async function sendPush(
  subs: PushSub[],
  payload: { title: string; body: string; url: string; tag?: string }
): Promise<number> {
  if (!pushEnabled || subs.length === 0) return 0;
  ensureConfigured();
  const body = JSON.stringify(payload);
  let sent = 0;
  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(sub, body);
        sent++;
      } catch (err) {
        console.error("[push] send failed", err);
      }
    })
  );
  return sent;
}
