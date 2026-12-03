import { cn } from "@/lib/utils";

export const generatorStages = [
  { id: 1, name: "Situation", description: "Choose the letter type" },
  { id: 2, name: "Parties", description: "Who is writing to whom" },
  { id: 3, name: "Facts", description: "Dates, amounts, timeline" },
  { id: 4, name: "Review", description: "Read it and fix gaps" },
  { id: 5, name: "Export", description: "PDF, TXT, copies" },
] as const;

/**
 * Named step indicator. Percentages alone do not tell a keyboard or screen
 * reader user where they are (spec §6, §18.5). Completed stages can be reopened
 * so a writer can fix an earlier answer without losing later work.
 */
export function StageNav({
  current,
  onSelect,
}: {
  current: number;
  onSelect?: (stage: 1 | 2 | 3 | 4 | 5) => void;
}) {
  return (
    <nav aria-label="Letter progress">
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-2 text-sm">
        {generatorStages.map((stage, index) => {
          const state =
            stage.id === current ? "current" : stage.id < current ? "done" : "upcoming";

          const content = (
            <>
              <span
                className={cn(
                  "flex size-5 items-center justify-center rounded-full font-mono text-[0.625rem] font-semibold",
                  state === "current" && "bg-white/20 text-white",
                  state === "done" && "bg-royal/12 text-royal",
                  state === "upcoming" && "bg-ink/5 text-ink/62",
                )}
              >
                {stage.id}
              </span>
              <span className="font-medium">{stage.name}</span>
              <span className="sr-only">
                {state === "current"
                  ? " (current step)"
                  : state === "done"
                    ? " (completed, reopen)"
                    : ""}
              </span>
            </>
          );

          const itemClass = cn(
            "flex items-center gap-2 rounded-full px-2.5 py-1 transition-colors",
            state === "current" &&
              "bg-[linear-gradient(150deg,var(--color-navy-lift),var(--color-navy))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_8px_18px_-12px_rgba(1,40,96,0.8)]",
            state === "done" && "text-royal",
            state === "done" &&
              onSelect &&
              "hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-royal/40 focus-visible:outline-none",
            state === "upcoming" && "text-ink/60",
          );

          return (
            <li key={stage.id} className="flex items-center gap-1">
              {state === "done" && onSelect ? (
                <button
                  type="button"
                  onClick={() => onSelect(stage.id)}
                  className={itemClass}
                  title={`Reopen ${stage.name}`}
                >
                  {content}
                </button>
              ) : (
                <span
                  aria-current={state === "current" ? "step" : undefined}
                  className={itemClass}
                >
                  {content}
                </span>
              )}
              {index < generatorStages.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-px w-3",
                    stage.id < current ? "bg-royal/35" : "bg-ink/12",
                  )}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
