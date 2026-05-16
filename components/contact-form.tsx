"use client"

import { useActionState } from "react"
import { Send } from "lucide-react"
import { submitContactForm } from "@/lib/actions"
import { cn } from "@/lib/utils"

interface ContactFormProps {
  className?: string
}

const fieldClass =
  "mt-2 block w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50"

const labelClass = "block text-sm font-medium text-primary-foreground"

export function ContactForm({ className }: ContactFormProps) {
  const [state, formAction, isPending] = useActionState(submitContactForm, null)

  if (state?.success) {
    return (
      <div
        role="status"
        className="rounded-md border border-border bg-background p-4 text-sm text-foreground"
      >
        <p className="font-medium text-primary">Message sent</p>
        <p className="mt-1 text-muted-foreground">{state.message}</p>
      </div>
    )
  }

  return (
    <form action={formAction} className={cn("space-y-5", className)}>
      {state && !state.success && (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-background p-4 text-sm text-destructive whitespace-pre-line"
        >
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="name" className={labelClass}>
          Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          autoComplete="name"
          disabled={isPending}
          placeholder="Your full name"
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          autoComplete="email"
          disabled={isPending}
          placeholder="you@example.com"
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="phone" className={labelClass}>
          Phone
        </label>
        <input
          type="tel"
          id="phone"
          name="phone"
          autoComplete="tel"
          disabled={isPending}
          placeholder="+91 70709 54557"
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="message" className={labelClass}>
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          minLength={10}
          disabled={isPending}
          placeholder="Tell us about your project, collaboration, or inquiry..."
          className={cn(fieldClass, "resize-y min-h-[120px]")}
        />
      </div>

      <div className="pt-1">
        <button
          type="submit"
          disabled={isPending}
          className={cn(
            "inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary-foreground px-4 py-2.5 text-sm font-medium text-primary shadow-sm transition-colors",
            "hover:bg-primary-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary",
            "disabled:cursor-not-allowed disabled:opacity-50"
          )}
        >
          {isPending ? (
            "Sending..."
          ) : (
            <>
              Send
              <Send className="h-4 w-4" aria-hidden />
            </>
          )}
        </button>
      </div>
    </form>
  )
}
