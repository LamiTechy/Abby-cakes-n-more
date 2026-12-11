import { BRAND, SITE_URL } from "@/lib/utils";

/**
 * Brevo transactional email — branded HTML, sent through the Brevo v3 API.
 * Silently no-ops (and logs) when BREVO_API_KEY is not configured, so the
 * whole flow still works in demo mode.
 */

const TEMPLATE_SHELL = (body: string) => `
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width"/></head>
<body style="margin:0;background:#FFF8F1;font-family:Georgia,serif;color:#4A2C2A;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFF8F1;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #EADFC8;border-radius:24px;overflow:hidden;">
        <tr>
          <td style="background:#C2185B;padding:26px 32px;">
            <p style="margin:0;color:#FFF8F1;font-size:22px;font-style:italic;">Abby</p>
            <p style="margin:4px 0 0;color:#F8D7DA;font-size:11px;letter-spacing:4px;text-transform:uppercase;">Cakes &amp; More</p>
          </td>
        </tr>
        <tr><td style="padding:32px;">${body}</td></tr>
        <tr>
          <td style="padding:20px 32px;background:#FDEFF1;border-top:1px solid #EADFC8;">
            <p style="margin:0;font-size:13px;color:#6B4744;">${BRAND.tagline}</p>
            <p style="margin:6px 0 0;font-size:12px;color:#8C6B67;">
              <a href="${SITE_URL}" style="color:#C2185B;text-decoration:none;">abbycakes.ng</a> ·
              WhatsApp +234 800 000 0000 · Lagos, Nigeria
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

export type EmailKind = "order-confirmation" | "order-update" | "password-reset" | "custom-quote" | "reminder";

export async function sendEmail(opts: {
  to: string;
  subject: string;
  kind: EmailKind;
  vars?: Record<string, string>;
  listId?: number;
}): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  if (!key) {
    console.log(`[email:${opts.kind}] (demo, no BREVO_API_KEY) → ${opts.to} — ${opts.subject}`);
    return false;
  }

  const html = buildTemplate(opts.kind, opts.vars ?? {});

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": key,
      "Content-Type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: BRAND.name, email: "orders@abbycakes.ng" },
      to: [{ email: opts.to }],
      subject: opts.subject,
      htmlContent: html,
    }),
  }).catch(() => null);

  if (!res?.ok) {
    console.error("[email] Brevo send failed", res?.status, await res?.text().catch(() => ""));
    return false;
  }

  // keep Brevo contacts in sync for newsletters/campaigns
  if (process.env.BREVO_LIST_ID && opts.kind === "order-confirmation") {
    await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: { "api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: opts.to,
        listIds: [Number(process.env.BREVO_LIST_ID)],
        updateEnabled: true,
      }),
    }).catch(() => undefined);
  }

  return true;
}

function buildTemplate(kind: EmailKind, v: Record<string, string>): string {
  switch (kind) {
    case "order-confirmation":
      return TEMPLATE_SHELL(`
        <h1 style="margin:0 0 8px;font-size:26px;">Consider it handled 🎉</h1>
        <p style="margin:0 0 20px;color:#6B4744;">Hi ${v.name ?? "there"}, your celebration is booked with us.</p>
        <table role="presentation" width="100%" style="font-size:14px;border-collapse:collapse;">
          <tr><td style="padding:8px 0;color:#8C6B67;">Order</td><td style="padding:8px 0;font-weight:bold;">${v.code ?? ""}</td></tr>
          <tr><td style="padding:8px 0;color:#8C6B67;">Date</td><td style="padding:8px 0;font-weight:bold;">${v.date ?? ""} · ${v.window ?? ""}</td></tr>
          <tr><td style="padding:8px 0;color:#8C6B67;">Total</td><td style="padding:8px 0;font-weight:bold;">${v.total ?? ""}</td></tr>
          <tr><td style="padding:8px 0;color:#8C6B67;">Paid now</td><td style="padding:8px 0;font-weight:bold;color:#C2185B;">${v.paid ?? ""}</td></tr>
        </table>
        <p style="margin:22px 0 0;">
          <a href="${SITE_URL}/orders?code=${v.code ?? ""}" style="background:#C2185B;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-size:14px;">Track your order</a>
        </p>
        <p style="margin:20px 0 0;font-size:13px;color:#8C6B67;">Keep an eye on your inbox — we'll write when your order moves to preparation and again when it's out for delivery.</p>
      `);
    case "order-update":
      return TEMPLATE_SHELL(`
        <h1 style="margin:0 0 8px;font-size:24px;">${v.heading ?? "An update on your order"}</h1>
        <p style="margin:0;color:#6B4744;">${v.body ?? ""}</p>
        <p style="margin:18px 0 0;font-size:14px;">Order <strong>${v.code ?? ""}</strong> · ${v.date ?? ""}</p>
        <p style="margin:20px 0 0;">
          <a href="${SITE_URL}/orders?code=${v.code ?? ""}" style="background:#C2185B;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-size:14px;">See status</a>
        </p>
      `);
    case "password-reset":
      return TEMPLATE_SHELL(`
        <h1 style="margin:0 0 8px;font-size:24px;">Fresh start, same sweetness</h1>
        <p style="margin:0 0 16px;color:#6B4744;">Tap below to choose a new password. The link expires in 60 minutes.</p>
        <p style="margin:0;">
          <a href="${v.resetUrl ?? "#"}" style="background:#C2185B;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-size:14px;">Reset password</a>
        </p>
      `);
    case "custom-quote":
      return TEMPLATE_SHELL(`
        <h1 style="margin:0 0 8px;font-size:24px;">Your custom cake quote</h1>
        <p style="margin:0 0 14px;color:#6B4744;">Hi ${v.name ?? ""} — Abby has looked at your request and here's the quote:</p>
        <p style="font-size:30px;margin:0 0 12px;color:#C2185B;font-weight:bold;">${v.quote ?? ""}</p>
        <p style="margin:0 0 16px;color:#6B4744;">${v.message ?? ""}</p>
        <p style="margin:0;">
          <a href="${SITE_URL}/custom-cake?reply=${v.id ?? ""}" style="background:#C2185B;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-size:14px;">Reply & approve</a>
        </p>
      `);
    case "reminder":
      return TEMPLATE_SHELL(`
        <h1 style="margin:0 0 8px;font-size:24px;">${v.heading ?? "A date worth remembering"}</h1>
        <p style="margin:0 0 14px;color:#6B4744;">${v.body ?? ""}</p>
        <p style="margin:0;">
          <a href="${SITE_URL}/order?reorder=${v.code ?? ""}" style="background:#C2185B;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-size:14px;">Reorder in one tap</a>
        </p>
      `);
  }
}
