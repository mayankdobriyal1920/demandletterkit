"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { primaryNav } from "@/lib/site";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

/**
 * True only after hydration. The drawer is portalled to <body> because the
 * sticky header uses backdrop-filter, which would otherwise become the
 * containing block for fixed-position children and collapse the panel.
 */
function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const hasOpened = useRef(false);

  useEffect(() => {
    if (!open) return;
    hasOpened.current = true;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Return focus to the trigger only after the panel has actually been opened.
  useEffect(() => {
    if (open || !hasOpened.current) return;
    hasOpened.current = false;
    triggerRef.current?.focus({ preventScroll: true });
  }, [open]);

  const drawer = (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className="absolute inset-y-0 right-0 flex w-[min(22rem,88vw)] flex-col rounded-l-glass border-l border-ink/8 bg-white shadow-lift"
      >
        <div className="flex items-center justify-between border-b border-ink/8 px-5 py-3">
          <span className="text-sm font-semibold text-navy">Menu</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-navy hover:bg-mist/60"
          >
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only">Close menu</span>
          </button>
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-3 text-base font-medium text-navy hover:bg-mist/60"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-ink/8 p-4">
          <Button href="/demand-letter-generator" className="w-full" size="lg">
            Create a Demand Letter
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-navy hover:bg-mist/70 lg:hidden"
      >
        <Menu aria-hidden="true" className="size-6" />
        <span className="sr-only">Open menu</span>
      </button>

      {hydrated && open
        ? createPortal(
            <div id="mobile-menu">{drawer}</div>,
            document.body,
          )
        : null}
    </>
  );
}
