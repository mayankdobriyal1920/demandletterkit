import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AlertTone = "info" | "success" | "warning" | "error";

const toneClasses: Record<AlertTone, string> = {
  info: "border-royal/20 bg-mist/50 text-navy",
  success: "border-success/25 bg-success-soft text-success",
  warning: "border-gold/30 bg-gold/10 text-ink/75",
  error: "border-gold/35 bg-gold/10 text-gold-deep",
};

const toneIcons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertCircle,
  error: AlertCircle,
};

export function Alert({
  tone = "info",
  role,
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  role?: "alert" | "status" | "note";
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const Icon = toneIcons[tone];

  return (
    <div
      role={role ?? (tone === "error" ? "alert" : undefined)}
      className={cn(
        "flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm",
        toneClasses[tone],
        className,
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}

export function InlineError({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      id={id}
      className={cn("mt-1.5 text-xs font-medium text-gold-deep", className)}
    >
      {children}
    </p>
  );
}
