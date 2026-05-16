import nodemailer from "nodemailer"
import {
  buildAdminContactEmail,
  buildAdminContactText,
  buildVisitorConfirmationEmail,
  buildVisitorConfirmationText,
} from "./email-templates"

export interface ContactEmailPayload {
  name: string
  email: string
  phone?: string
  message: string
}

function getTransporter() {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT ?? "587")
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (!host || !user || !pass) {
    throw new Error(
      "Email is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in your .env file."
    )
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass },
  })
}

function getFromAddress() {
  const raw = process.env.MAIL_FROM ?? `"Synturestudio" <${process.env.SMTP_USER}>`
  return raw.replace(/^["']|["']$/g, "").trim()
}

function getAdminAddress() {
  return process.env.CONTACT_TO ?? process.env.SMTP_USER!
}

export async function sendContactEmails(payload: ContactEmailPayload) {
  const transporter = getTransporter()
  const from = getFromAddress()
  const adminTo = getAdminAddress()
  const submittedAt = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  })

  await transporter.verify()

  await transporter.sendMail({
    from,
    to: adminTo,
    replyTo: payload.email,
    subject: `New contact: ${payload.name}`,
    text: buildAdminContactText(payload, submittedAt),
    html: buildAdminContactEmail(payload, submittedAt),
  })

  try {
    await transporter.sendMail({
      from,
      to: payload.email,
      subject: "We received your message — Synturestudio",
      text: buildVisitorConfirmationText(payload),
      html: buildVisitorConfirmationEmail(payload),
    })
  } catch (confirmationError) {
    console.error("Visitor confirmation email failed:", confirmationError)
    throw new Error(
      "Your message was received, but we could not send the confirmation email. Please check the email address you entered."
    )
  }
}
