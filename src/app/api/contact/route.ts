import nodemailer from "nodemailer";

/**
 * Contact form endpoint. Sends the message to CONTACT_TO via SMTP
 * (Hostinger mail: smtp.hostinger.com, port 465). See README for the env vars.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX = { name: 120, email: 200, phone: 40, type: 40, message: 5000 };

// Very small per-IP rate limit: 5 messages / 10 minutes per server instance.
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const field = (key: keyof typeof MAX) => String(body[key] ?? "").trim().slice(0, MAX[key]);
  const data = {
    name: field("name"),
    email: field("email"),
    phone: field("phone"),
    type: field("type"),
    message: field("message"),
  };

  // Honeypot filled in → pretend success so bots don't retry.
  if (String(body.website ?? "").trim()) return Response.json({ ok: true });

  if (!data.name || !EMAIL_RE.test(data.email) || data.message.length < 10) {
    return Response.json({ ok: false, error: "invalid" }, { status: 422 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[contact] SMTP not configured; message not sent:", data);
      return Response.json({ ok: true, dev: true });
    }
    console.error("[contact] SMTP is not configured (SMTP_HOST / SMTP_USER / SMTP_PASS).");
    return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  const port = Number(SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  const rows: [string, string][] = [
    ["Họ tên / Name", data.name],
    ["Email", data.email],
    ["Điện thoại / Phone", data.phone || "—"],
    ["Loại dự án / Type", data.type || "—"],
  ];

  try {
    await transporter.sendMail({
      from: `"Website" <${SMTP_USER}>`,
      to: CONTACT_TO || SMTP_USER,
      replyTo: `"${data.name.replace(/"/g, "")}" <${data.email}>`,
      subject: `[Website] ${data.name} — ${data.type || "liên hệ"}`,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${data.message}`,
      html: `<table cellpadding="6">${rows
        .map(([k, v]) => `<tr><td style="color:#888">${k}</td><td><b>${escape(v)}</b></td></tr>`)
        .join("")}</table><p style="white-space:pre-wrap;font-size:15px">${escape(data.message)}</p>`,
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[contact] send failed", error);
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
  }
}
