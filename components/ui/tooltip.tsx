"use client";

import {
  cloneElement,
  useEffect,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

type TooltipTriggerProps = {
  "aria-describedby"?: string;
};

export function Tooltip({
  content,
  children,
}: {
  content: ReactNode;
  children: ReactElement<TooltipTriggerProps>;
}) {
  const tooltipId = useId();
  const [interaction, setInteraction] = useState({
    hovered: false,
    focused: false,
    dismissed: false,
  });
  const open =
    (interaction.hovered || interaction.focused) && !interaction.dismissed;
  const describedBy = [
    children.props["aria-describedby"],
    tooltipId,
  ]
    .filter(Boolean)
    .join(" ");

  useEffect(() => {
    if (!open) return;

    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setInteraction((current) => ({ ...current, dismissed: true }));
      }
    };

    document.addEventListener("keydown", dismissOnEscape);
    return () => document.removeEventListener("keydown", dismissOnEscape);
  }, [open]);

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") {
          setInteraction((current) => ({ ...current, hovered: true }));
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") {
          setInteraction((current) => ({
            ...current,
            hovered: false,
            dismissed: current.focused ? current.dismissed : false,
          }));
        }
      }}
      onFocus={() =>
        setInteraction((current) => ({ ...current, focused: true }))
      }
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
          return;
        }

        setInteraction((current) => ({
          ...current,
          focused: false,
          dismissed: current.hovered ? current.dismissed : false,
        }));
      }}
    >
      {cloneElement(children, { "aria-describedby": describedBy })}
      <span
        id={tooltipId}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-64 -translate-x-1/2 rounded-lg bg-navy px-3 py-2 text-xs font-medium text-white shadow-lg motion-safe:transition-opacity",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        {content}
      </span>
    </span>
  );
}
