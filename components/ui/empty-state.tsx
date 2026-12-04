import { useId, type ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "rounded-2xl border border-dashed border-mist-deep bg-white/60 px-5 py-7 text-center",
        className,
      )}
    >
      <Inbox aria-hidden="true" className="mx-auto size-6 text-royal" />
      <h3 id={titleId} className="mt-3 text-sm font-semibold text-navy">
        {title}
      </h3>
      {description ? (
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ink/60">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </section>
  );
}
