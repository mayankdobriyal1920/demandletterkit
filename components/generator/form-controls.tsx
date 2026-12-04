import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { PenLine, SquarePen } from "lucide-react";
import { cn } from "@/lib/utils";
import { InlineError } from "@/components/ui/alert";

type ControlProps = {
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

export function controlClass(extra?: string) {
  return cn(
    "mt-1.5 w-full rounded-xl border border-ink/12 bg-white/80 px-3 py-2.5 text-sm text-ink shadow-[inset_0_1px_2px_rgba(1,40,96,0.06)] transition-colors placeholder:text-ink/35 focus:border-royal focus:bg-white focus:outline-none aria-[invalid=true]:border-[color:var(--color-gold-deep)]",
    extra,
  );
}

/**
 * Label, help text, error text and "appears in the letter" marker in one place.
 * Accessibility attributes are cloned onto the single input child so the
 * description actually belongs to the control (spec §18.5).
 */
export function Field({
  id,
  label,
  help,
  error,
  required,
  inLetter = true,
  optional,
  children,
  className,
}: {
  id: string;
  label: string;
  help?: string;
  error?: string;
  required?: boolean;
  inLetter?: boolean;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const helpId = help ? `${id}-help` : undefined;
  const errorId = `${id}-error`;
  const describedBy =
    [helpId, error ? errorId : undefined].filter(Boolean).join(" ") || undefined;

  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<ControlProps>, {
        id,
        className: cn(controlClass(), (children.props as ControlProps).className),
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
      })
    : children;

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <label htmlFor={id} className="text-sm font-medium text-navy">
          {label}
          {required ? (
            <span className="ml-0.5 text-gold-deep" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {optional ? (
          <span className="text-[0.6875rem] font-medium tracking-wide text-ink/50 uppercase">
            Optional
          </span>
        ) : null}
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.625rem] font-semibold tracking-wide uppercase",
            inLetter
              ? "border-royal/20 bg-mist/60 text-royal"
              : "border-ink/10 bg-white/60 text-ink/50",
          )}
        >
          {inLetter ? (
            <PenLine aria-hidden="true" className="size-2.5" />
          ) : (
            <SquarePen aria-hidden="true" className="size-2.5" />
          )}
          {inLetter ? "In the letter" : "Draft only"}
        </span>
      </div>
      {control}
      {help ? (
        <p id={helpId} className="mt-1.5 text-xs leading-relaxed text-ink/55">
          {help}
        </p>
      ) : null}
      {error ? (
        <InlineError id={errorId}>
          {error}
        </InlineError>
      ) : null}
    </div>
  );
}
