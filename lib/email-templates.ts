import type { ContactEmailPayload } from "./mail"

/** Matches site theme: monochrome, minimal, Inter-like stack */
const theme = {
  bg: "#ffffff",
  fg: "#000000",
  muted: "#737373",
  border: "#e5e5e5",
  card: "#fafafa",
  accent: "#000000",
  accentFg: "#ffffff",
  radius: "12px",
  font:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
} as const

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function emailShell(options: {
  preheader: string
  title: string
  body: string
  footerNote?: string
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL ?? ""
  const brandLink = siteUrl ? `<a href="${escapeHtml(siteUrl)}" style="color:${theme.accentFg};text-decoration:none;">` : "<span>"
  const brandClose = siteUrl ? "</a>" : "</span>"

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${escapeHtml(options.title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:${theme.font};-webkit-font-smoothing:antialiased;">
  <span style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(options.preheader)}</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:${theme.bg};border-radius:${theme.radius};border:1px solid ${theme.border};overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background-color:${theme.accent};padding:28px 32px;text-align:center;">
              ${brandLink}
              <span style="font-size:22px;font-weight:600;letter-spacing:0.02em;color:${theme.accentFg};">Synturestudio</span>
              ${brandClose}
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:32px 32px 24px;color:${theme.fg};font-size:15px;line-height:1.65;">
              ${options.body}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px 28px;border-top:1px solid ${theme.border};background-color:${theme.card};">
              <p style="margin:0;font-size:12px;line-height:1.5;color:${theme.muted};text-align:center;">
                ${options.footerNote ?? "Professional photography — visual stories that linger."}
              </p>
              <p style="margin:8px 0 0;font-size:11px;color:${theme.muted};text-align:center;">
                © ${new Date().getFullYear()} Synturestudio
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function detailRow(label: string, value: string, valueIsHtml = false) {
  return `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid ${theme.border};vertical-align:top;width:100px;">
        <span style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:${theme.muted};">${escapeHtml(label)}</span>
      </td>
      <td style="padding:10px 0 10px 16px;border-bottom:1px solid ${theme.border};color:${theme.fg};font-size:14px;">
        ${valueIsHtml ? value : escapeHtml(value)}
      </td>
    </tr>`
}

function messageBlock(message: string, label = "Message") {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;">
      <tr>
        <td>
          <p style="margin:0 0 10px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:${theme.muted};">${escapeHtml(label)}</p>
          <div style="background-color:${theme.card};border:1px solid ${theme.border};border-radius:8px;padding:16px 18px;font-size:14px;line-height:1.6;color:${theme.fg};white-space:pre-wrap;">${escapeHtml(message)}</div>
        </td>
      </tr>
    </table>`
}

export function buildAdminContactEmail(payload: ContactEmailPayload, submittedAt: string) {
  const body = `
    <h1 style="margin:0 0 8px;font-size:20px;font-weight:600;color:${theme.fg};letter-spacing:-0.02em;">New contact inquiry</h1>
    <p style="margin:0 0 24px;font-size:14px;color:${theme.muted};">Someone submitted the contact form on your portfolio.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:4px;">
      ${detailRow("Name", payload.name)}
      ${detailRow("Email", `<a href="mailto:${escapeHtml(payload.email)}" style="color:${theme.fg};text-decoration:underline;">${escapeHtml(payload.email)}</a>`, true)}
      ${payload.phone ? detailRow("Phone", `<a href="tel:${escapeHtml(payload.phone.replace(/[^\d+]/g, ""))}" style="color:${theme.fg};text-decoration:underline;">${escapeHtml(payload.phone)}</a>`, true) : ""}
      ${detailRow("Received", submittedAt)}
    </table>
    ${messageBlock(payload.message)}
    <p style="margin:24px 0 0;font-size:13px;color:${theme.muted};">
      Reply directly to this email — the visitor's address is set as <strong style="color:${theme.fg};">Reply-To</strong>.
    </p>`

  return emailShell({
    preheader: `New message from ${payload.name}`,
    title: `New contact: ${payload.name}`,
    body,
    footerNote: "Synturestudio portfolio — contact notification",
  })
}

export function buildVisitorConfirmationEmail(payload: ContactEmailPayload) {
  const body = `
    <h1 style="margin:0 0 8px;font-size:20px;font-weight:600;color:${theme.fg};letter-spacing:-0.02em;">Thank you, ${escapeHtml(payload.name)}</h1>
    <p style="margin:0 0 20px;font-size:15px;color:${theme.fg};">
      We've received your message and appreciate you reaching out to <strong>Synturestudio</strong>.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${theme.card};border:1px solid ${theme.border};border-radius:8px;margin-bottom:24px;">
      <tr>
        <td style="padding:18px 20px;">
          <p style="margin:0 0 6px;font-size:13px;color:${theme.muted};">What happens next</p>
          <p style="margin:0;font-size:14px;line-height:1.55;color:${theme.fg};">
            Our team will review your inquiry and respond as soon as possible, typically within one to two business days.
          </p>
        </td>
      </tr>
    </table>
    ${messageBlock(payload.message, "Your message")}
    <p style="margin:24px 0 0;font-size:14px;color:${theme.muted};">
      If you didn't send this, you can safely ignore this email.
    </p>`

  return emailShell({
    preheader: "We received your message — Synturestudio",
    title: "We received your message",
    body,
  })
}

export function buildAdminContactText(payload: ContactEmailPayload, submittedAt: string) {
  return [
    "NEW CONTACT — Synturestudio",
    "────────────────────────────",
    `Name:      ${payload.name}`,
    `Email:     ${payload.email}`,
    ...(payload.phone ? [`Phone:     ${payload.phone}`] : []),
    `Received:  ${submittedAt}`,
    "",
    "Message:",
    payload.message,
    "",
    "Reply to this email to respond to the visitor.",
  ].join("\n")
}

export function buildVisitorConfirmationText(payload: ContactEmailPayload) {
  return [
    `Hi ${payload.name},`,
    "",
    "Thank you for contacting Synturestudio.",
    "We have received your message and will get back to you soon.",
    "",
    "Your message:",
    "───────────",
    payload.message,
    "",
    "— Synturestudio",
    "Professional photography — visual stories that linger.",
  ].join("\n")
}
