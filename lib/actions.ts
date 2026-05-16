"use server"

import { sendContactEmails } from "./mail"
import { ContactFormData, ContactFormResponse } from "./types"

function validateContactForm(data: ContactFormData): string[] {
  const errors: string[] = []

  if (!data.name?.trim()) {
    errors.push("Name is required")
  }

  if (!data.email?.trim()) {
    errors.push("Email is required")
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push("Invalid email format")
  }

  if (data.phone?.trim() && !/^[\d\s+().-]{7,20}$/.test(data.phone.trim())) {
    errors.push("Please enter a valid phone number")
  }

  if (!data.message?.trim()) {
    errors.push("Message is required")
  } else if (data.message.length < 10) {
    errors.push("Message must be at least 10 characters long")
  }

  return errors
}

export async function submitContactForm(
  _prevState: ContactFormResponse | null,
  formData: FormData
): Promise<ContactFormResponse> {
  const phoneRaw = String(formData.get("phone") ?? "").trim()
  const data: ContactFormData = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phone: phoneRaw || undefined,
    message: String(formData.get("message") ?? "").trim(),
  }

  try {
    const errors = validateContactForm(data)
    if (errors.length > 0) {
      return {
        success: false,
        message: errors.join("\n"),
      }
    }

    await sendContactEmails(data)

    return {
      success: true,
      message: "Thank you for your message! A confirmation has been sent to your email.",
    }
  } catch (error) {
    console.error("Error submitting contact form:", error)

    const isConfigError =
      error instanceof Error && error.message.includes("not configured")

    if (isConfigError) {
      return {
        success: false,
        message:
          "Email is not configured. Add SMTP settings to .env.local and restart the dev server (npm run dev).",
      }
    }

    if (process.env.NODE_ENV === "development" && error instanceof Error) {
      return {
        success: false,
        message: error.message,
      }
    }

    return {
      success: false,
      message:
        "Something went wrong while sending your message. Please try again later or email us directly.",
    }
  }
}
