"use client";

import { useState } from "react";
import { AlertTriangle, Check, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  settlementReadinessItems,
  allItemsChecked,
  SETTLEMENT_READINESS_NOTE,
  type SettlementReadinessItem,
} from "@/lib/letter/settlement";
import { cn } from "@/lib/utils";

export interface SettlementReadinessChecklistProps {
  /** Optional label override shown above the checklist. */
  title?: string;
  /** When provided, the checklist renders read-only and reports this state. */
  checked?: ReadonlyArray<{ id: string; checked: boolean }>;
  onChange?: (checked: ReadonlyArray<{ id: string; checked: boolean }>) => void;
  className?: string;
}

export function SettlementReadinessChecklist({
  title = "Settlement-readiness checklist",
  checked: initialChecked,
  onChange,
  className,
}: SettlementReadinessChecklistProps) {
  const [localChecked, setLocalChecked] = useState<ReadonlyArray<{
    id: string;
    checked: boolean;
  }>>(
    initialChecked ??
      settlementReadinessItems.map((item) => ({ id: item.id, checked: false })),
  );

  const checked = initialChecked ?? localChecked;
  const complete = allItemsChecked(checked);

  function toggle(id: string) {
    const next = checked.map((entry) =>
      entry.id === id ? { id, checked: !entry.checked } : entry,
    );
    setLocalChecked(next);
    onChange?.(next);
  }

  return (
    <section className={cn("rounded-glass border border-ink/10 bg-white/45 p-5 backdrop-blur-md", className)}>
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="size-4 text-gold-deep" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-navy">{title}</h3>
      </div>
      <p className="mb-4 text-sm leading-relaxed text-ink/65">
        Review each point before accepting a settlement. These are practical
        checks, not legal advice — you decide, and you may wish to speak with
        an attorney for anything significant or disputed.
      </p>
      <ul className="space-y-2.5">
        {settlementReadinessItems.map((item) => {
          const entry = checked.find((c) => c.id === item.id);
          const isChecked = entry?.checked ?? false;
          return (
            <li key={item.id} className="flex items-start gap-2">
              <input
                type="checkbox"
                id={`settlement-${item.id}`}
                checked={isChecked}
                onChange={() => toggle(item.id)}
                className="mt-0.5 shrink-0"
              />
              <label
                htmlFor={`settlement-${item.id}`}
                className="text-sm leading-relaxed text-ink/80 cursor-pointer select-none"
              >
                {item.text}
              </label>
            </li>
          );
        })}
      </ul>
      <div
        className={cn(
          "mt-4 flex items-center gap-2 rounded-lg border px-3 py-2.5",
          complete
            ? "border-success/30 bg-success-soft text-success"
            : "border-ink/10 bg-white/55 text-ink/60",
        )}
      >
        {complete ? (
          <>
            <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
            <span className="text-sm font-medium">
              All items reviewed — you are ready to consider the settlement.
            </span>
          </>
        ) : (
          <>
            <Check className="size-4 text-royal" aria-hidden="true" />
            <span className="text-sm">
              {checked.filter((c) => c.checked).length} of{" "}
              {settlementReadinessItems.length} items reviewed
            </span>
          </>
        )}
      </div>
      <p className="mt-3 text-[0.75rem] leading-relaxed text-ink/50">
        {SETTLEMENT_READINESS_NOTE}
      </p>
    </section>
  );
}
