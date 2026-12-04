"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { primaryNav } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-navy hover:bg-mist/70 lg:hidden"
      >
        <Menu aria-hidden="true" className="size-6" />
        <span className="sr-only">Open menu</span>
      </button>

      <Dialog
        id="mobile-menu"
        open={open}
        onClose={() => setOpen(false)}
        labelledBy="mobile-menu-title"
        className="place-items-stretch p-0"
      >
        <div className="ml-auto flex h-full w-[min(22rem,88vw)] flex-col rounded-l-glass border-l border-ink/8 bg-white shadow-lift">
          <div className="flex items-center justify-between border-b border-ink/8 px-5 py-3">
            <h2 id="mobile-menu-title" className="text-sm font-semibold text-navy">
              Menu
            </h2>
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
            <Button href="/legal-letter-generator" className="w-full" size="lg">
              Create a Demand Letter
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
