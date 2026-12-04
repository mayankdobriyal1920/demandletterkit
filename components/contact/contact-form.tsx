"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { site } from "@/lib/site";

function responseField(value: unknown, key: "message" | "reference") {
  if (typeof value !== "object" || value === null) return undefined;
  if (
    key === "message" &&
    "message" in value &&
    typeof value.message === "string"
  ) {
    return value.message;
  }
  if (
    key === "reference" &&
    "reference" in value &&
    typeof value.reference === "string"
  ) {
    return value.reference;
  }
  return undefined;
}

function formValue(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setSubmitting(true);
    setError(null);
    setReference(null);

    try {
      const response = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: formValue(data, "name"),
          email: formValue(data, "email"),
          topic: formValue(data, "topic"),
          message: formValue(data, "message"),
          website: formValue(data, "website"),
        }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        setError(
          responseField(result, "message") ??
            "We couldn't send your message. Please try again.",
        );
        return;
      }

      const receivedReference = responseField(result, "reference");
      if (!receivedReference) {
        setError("We couldn't confirm your message. Please try again.");
        return;
      }

      form.reset();
      setReference(receivedReference);
    } catch {
      setError(
        `We couldn't send your message. Email ${site.supportEmail} instead.`,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="contact-form-heading"
      className="glass-panel mt-6 rounded-glass p-6 sm:p-8"
    >
      <h2
        id="contact-form-heading"
        className="text-xl font-semibold text-navy"
      >
        Send a message
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/65">
        Use this form for product or billing questions, content corrections,
        privacy or accessibility requests, and other support. We aim to reply
        within two business days.
      </p>

      <form className="relative mt-6 space-y-5" onSubmit={handleSubmit}>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 block text-sm font-medium text-navy"
            >
              Name <span className="font-normal text-ink/50">(optional)</span>
            </label>
            <Input
              id="contact-name"
              name="name"
              autoComplete="name"
              maxLength={120}
            />
          </div>
          <div>
            <label
              htmlFor="contact-email"
              className="mb-1.5 block text-sm font-medium text-navy"
            >
              Email address
            </label>
            <Input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-topic"
            className="mb-1.5 block text-sm font-medium text-navy"
          >
            What can we help with?
          </label>
          <Select id="contact-topic" name="topic" defaultValue="" required>
            <option value="" disabled>
              Choose a topic
            </option>
            <option value="product">Product or billing</option>
            <option value="content">Content correction</option>
            <option value="privacy">Privacy or accessibility</option>
            <option value="other">Other support</option>
          </Select>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-sm font-medium text-navy"
          >
            Message
          </label>
          <Textarea
            id="contact-message"
            name="message"
            rows={6}
            minLength={20}
            maxLength={4000}
            aria-describedby="contact-message-note"
            required
          />
          <p
            id="contact-message-note"
            className="mt-2 text-xs leading-relaxed text-ink/55"
          >
            Keep details general. Do not send legal-case documents, case facts,
            card numbers, full policy numbers, Social Security numbers, or
            dates of birth. This form cannot provide legal advice. See our{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-royal underline"
            >
              Privacy policy
            </Link>
            .
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
        >
          <label htmlFor="contact-website">Leave this field empty</label>
          <Input
            id="contact-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {error ? (
          <Alert tone="error">
            {error}{" "}
            <a
              href={`mailto:${site.supportEmail}`}
              className="font-semibold underline"
            >
              Email us directly.
            </a>
          </Alert>
        ) : null}
        {reference ? (
          <Alert tone="success" role="status">
            Your message was sent. Reference:{" "}
            <span className="font-semibold">{reference}</span>
          </Alert>
        ) : null}

        <Button type="submit" disabled={submitting}>
          {submitting ? "Sending…" : "Send message"}
        </Button>
      </form>
    </section>
  );
}
