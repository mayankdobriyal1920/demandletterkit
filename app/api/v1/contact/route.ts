import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail } from "@/lib/email";
import { rateLimiters } from "@/lib/rate-limit";
import { site } from "@/lib/site";

const MAX_BODY_BYTES = 16_384;
const noStore = { "cache-control": "no-store" } as const;

const contactSchema = z
  .object({
    name: z.string().trim().max(120).optional(),
    email: z.string().trim().max(254).email(),
    topic: z.enum(["product", "content", "privacy", "other"]),
    message: z.string().trim().min(20).max(4_000),
    website: z.string().max(200).optional(),
  })
  .strict();

const topicLabels = {
  product: "Product or billing",
  content: "Content correction",
  privacy: "Privacy or accessibility",
  other: "Other",
} as const;

function respond(
  body: Record<string, unknown>,
  status = 200,
  headers: Record<string, string> = {},
) {
  return NextResponse.json(body, {
    status,
    headers: { ...noStore, ...headers },
  });
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function readLimitedBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return respond({ message: "This request could not be accepted." }, 403);
      }
    } catch {
      return respond({ message: "This request could not be accepted." }, 403);
    }
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const limit = await rateLimiters.contact(ip);
  if (!limit.success) {
    return respond(
      { message: "Too many messages. Try again in a few minutes." },
      429,
      { "retry-after": String(limit.retryAfter ?? 300) },
    );
  }

  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .includes("application/json")
  ) {
    return respond({ message: "Send the form as JSON." }, 415);
  }

  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return respond({ message: "The message is too large." }, 413);
  }

  let rawBody: string;
  try {
    const body = await readLimitedBody(request);
    if (body === null) {
      return respond({ message: "The message is too large." }, 413);
    }
    rawBody = body;
  } catch {
    return respond({ message: "The form could not be read." }, 400);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return respond({ message: "Check the form fields and try again." }, 400);
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return respond({ message: "Check the required fields and try again." }, 400);
  }
  if (parsed.data.website?.trim()) {
    return respond({ message: "Check the form fields and try again." }, 400);
  }

  const { name, email, topic, message } = parsed.data;
  const reference = `LLH-${randomUUID().toUpperCase()}`;
  const topicLabel = topicLabels[topic];
  const safeName = escapeHtml(name || "Not provided");
  const safeEmail = escapeHtml(email);
  const safeTopic = escapeHtml(topicLabel);
  const safeMessage = escapeHtml(message);

  let result;
  try {
    result = await sendEmail({
      to: site.supportEmail,
      replyTo: email,
      subject: `Contact form - ${topicLabel}`,
      text: [
        `Reference: ${reference}`,
        `Topic: ${topicLabel}`,
        `Name: ${name || "Not provided"}`,
        `Reply email: ${email}`,
        "",
        message,
      ].join("\n"),
      html: `
        <h2>Website contact request</h2>
        <p><strong>Reference:</strong> ${reference}</p>
        <p><strong>Topic:</strong> ${safeTopic}</p>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Reply email:</strong> ${safeEmail}</p>
        <p><strong>Message:</strong></p>
        <pre style="white-space:pre-wrap;font:inherit">${safeMessage}</pre>
      `,
    });
  } catch {
    return respond(
      { message: `We couldn't send your message. Email ${site.supportEmail} instead.` },
      503,
    );
  }

  if (!result.success) {
    return respond(
      { message: `We couldn't send your message. Email ${site.supportEmail} instead.` },
      503,
    );
  }

  return respond({
    success: true,
    reference,
    message: "Your message was sent to support.",
  });
}
