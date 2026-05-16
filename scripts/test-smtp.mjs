import nodemailer from "nodemailer"
import fs from "fs"
import path from "path"

function loadEnv(file) {
  const p = path.join(process.cwd(), file)
  if (!fs.existsSync(p)) return
  for (const line of fs.readFileSync(p, "utf8").split("\n")) {
    const t = line.trim()
    if (!t || t.startsWith("#")) continue
    const i = t.indexOf("=")
    if (i === -1) continue
    const k = t.slice(0, i)
    let v = t.slice(i + 1).trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1)
    }
    if (!process.env[k]) process.env[k] = v
  }
}

loadEnv(".env.local")
loadEnv(".env")

const host = process.env.SMTP_HOST
const port = Number(process.env.SMTP_PORT ?? 587)
const user = process.env.SMTP_USER
const pass = process.env.SMTP_PASS

console.log("SMTP_HOST:", host)
console.log("SMTP_PORT:", port)
console.log("SMTP_USER:", user)
console.log("SMTP_PASS length:", pass?.length ?? 0)

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: process.env.SMTP_SECURE === "true" || port === 465,
  auth: { user, pass },
})

try {
  await transporter.verify()
  console.log("verify: OK")

  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || `"Test" <${user}>`,
    to: process.env.CONTACT_TO || user,
    subject: "Synturestudio SMTP test",
    text: "If you see this, SMTP works.",
  })
  console.log("send: OK", info.messageId)
} catch (e) {
  console.error("FAILED:", e.message)
  if (e.response) console.error("response:", e.response)
  process.exit(1)
}
