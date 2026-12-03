// lib/paddle/client.ts — Client-side Paddle.js via @paddle/paddle-js
// Exact same flow as pooltechtools: initializePaddle with token + environment,
// then paddle.Checkout.open({ items: [{ priceId, quantity }] , discountCode? })

import { initializePaddle, type Paddle } from "@paddle/paddle-js";

let paddlePromise: Promise<Paddle | undefined> | null = null;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://legalletterhub.online";

/**
 * Initialize Paddle.js once per page load.
 * Token: NEXT_PUBLIC_PADDLE_CLIENT_TOKEN
 * Environment: "production" when NEXT_PUBLIC_PADDLE_ENV=production, else sandbox
 */
export function initializePaddleOnce(): Promise<Paddle | undefined> {
  if (!paddlePromise) {
    const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
    if (!token) {
      paddlePromise = Promise.resolve(undefined);
      return paddlePromise;
    }
    paddlePromise = initializePaddle({
      token,
      environment:
        process.env.NEXT_PUBLIC_PADDLE_ENV === "production" ? "production" : "sandbox",
      eventCallback: (event) => {
        if (event?.name === "checkout.completed") {
          alert(
            "Thank you for your purchase! 🎉\n\n" +
              "Your license key has been sent to your email.\n\n" +
              "To activate your plan:\n" +
              "1. Check your email for your license key (LLH-XXXXX-XXXXX-XXXXX-XXXXX).\n" +
              `2. Go to ${siteUrl}/activate\n` +
              "3. Enter your license key and a device name, then click Activate.\n\n" +
              "Your plan unlocks instantly after activation."
          );
        }
      },
    }).catch(() => undefined);
  }
  return paddlePromise;
}

/** Get the initialized Paddle instance (or undefined if not configured) */
export async function getPaddle(): Promise<Paddle | undefined> {
  return initializePaddleOnce();
}

/** Open Paddle checkout overlay — pooltechtools pattern */
export async function openCheckout(
  priceId: string,
  options?: { discountCode?: string; quantity?: number }
): Promise<void> {
  const paddle = await getPaddle();
  if (!paddle) {
    throw new Error(
      "Checkout is not configured yet. Set NEXT_PUBLIC_PADDLE_CLIENT_TOKEN and the NEXT_PUBLIC_PADDLE_PRICE_* variables."
    );
  }

  // Paddle.js v2 requires the items array format
  const opts: {
    items: Array<{ priceId: string; quantity: number }>;
    discountCode?: string;
  } = {
    items: [{ priceId, quantity: options?.quantity ?? 1 }],
  };
  if (options?.discountCode) opts.discountCode = options.discountCode;

  await paddle.Checkout.open(opts);
}