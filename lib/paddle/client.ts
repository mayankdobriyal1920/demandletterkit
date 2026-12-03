// lib/paddle/client.ts — Client-side Paddle.js wrapper
// Loads Paddle.js, opens checkout overlay, handles success/cancel

declare global {
  interface Window {
    Paddle?: {
      Checkout: {
        open: (options: { priceId: string; quantity?: number; discountCode?: string }) => Promise<void>;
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

/** Open Paddle checkout overlay with price ID */
export async function openCheckout(priceId: string, options?: { discountCode?: string; quantity?: number }): Promise<void> {
  await loadPaddleJS();
  if (!window.Paddle) throw new Error("Paddle not initialized");

  const opts: { priceId: string; discountCode?: string; quantity?: number } = { priceId };
  if (options?.quantity !== undefined) opts.quantity = options.quantity;
  if (options?.discountCode) opts.discountCode = options.discountCode;
  await window.Paddle.Checkout.open(opts);
}

/** Add event listener for checkout completion */
export function onCheckoutComplete(_callback: (event: "success" | "cancel" | "error", data?: unknown) => void): () => void {
  // Paddle.js doesn't have a direct callback API for overlay;
  // we rely on success_url/cancel_url redirects.
  // This is a placeholder for future Paddle.js event support.
  void _callback;
  return () => {};
}