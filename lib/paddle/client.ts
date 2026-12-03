// lib/paddle/client.ts — Client-side Paddle.js wrapper
// Loads Paddle.js, opens checkout overlay, handles success/cancel

declare global {
  interface Window {
    Paddle?: {
      Checkout: {
        open: (options: { override: string; settings?: Record<string, unknown>; discountCode?: string }) => Promise<void>;
      };
      Initialize: (options: { token: string; options?: Record<string, unknown> }) => Promise<void>;
    };
  }
}

/** Load Paddle.js script if not already loaded */
export async function loadPaddleJS(): Promise<void> {
  if (window.Paddle) return;

  const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
  if (!token) throw new Error("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN not configured");

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.paddle.com/paddle/paddle.js";
    script.async = true;
    script.onload = async () => {
      try {
        await window.Paddle?.Initialize({ token });
        resolve();
      } catch (e) {
        reject(e);
      }
    };
    script.onerror = () => reject(new Error("Failed to load Paddle.js"));
    document.head.appendChild(script);
  });
}

/** Open Paddle checkout overlay */
export async function openCheckout(checkoutUrl: string, options?: { discountCode?: string }): Promise<void> {
  await loadPaddleJS();
  if (!window.Paddle) throw new Error("Paddle not initialized");

  // Paddle Checkout.open expects the checkout URL from the transaction
  const checkoutOptions: {
    override: string;
    settings?: Record<string, unknown>;
    discountCode?: string;
  } = { override: checkoutUrl };
  if (options?.discountCode) {
    checkoutOptions.discountCode = options.discountCode;
  }
  await window.Paddle.Checkout.open(checkoutOptions);
}

/** Event types for checkout callbacks */
export type CheckoutEvent = "success" | "cancel" | "error";

/** Add event listener for checkout completion */
export function onCheckoutComplete(_callback: (event: CheckoutEvent, data?: unknown) => void): () => void {
  // Paddle.js doesn't have a direct callback API for overlay;
  // we rely on success_url/cancel_url redirects.
  // This is a placeholder for future Paddle.js event support.
  void _callback;
  return () => {};
}