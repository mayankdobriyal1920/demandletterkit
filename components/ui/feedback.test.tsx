import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Field } from "@/components/generator/form-controls";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip } from "@/components/ui/tooltip";

describe("feedback components", () => {
  it("announces alerts and connects inline errors to their control", () => {
    const alert = renderToStaticMarkup(
      <Alert tone="error">Checkout failed.</Alert>,
    );
    expect(alert).toContain('role="alert"');
    expect(alert).toContain("Checkout failed.");

    const field = renderToStaticMarkup(
      <Field id="email" label="Email" error="Enter a valid email address.">
        <input type="email" />
      </Field>,
    );
    expect(field).toContain('aria-invalid="true"');
    expect(field).toContain('aria-describedby="email-error"');
    expect(field).toContain('id="email-error"');
    expect(field).toContain("Enter a valid email address.");
  });

  it("labels empty states and hides skeletons from assistive technology", () => {
    const emptyState = renderToStaticMarkup(
      <EmptyState title="No devices activated yet." />,
    );
    expect(emptyState).toMatch(/<section aria-labelledby="[^"]+"/);
    expect(emptyState).toContain("No devices activated yet.");

    const skeleton = renderToStaticMarkup(<Skeleton className="h-4 w-32" />);
    expect(skeleton).toContain('aria-hidden="true"');
  });

  it("associates the tooltip content with its trigger", () => {
    const tooltip = renderToStaticMarkup(
      <Tooltip content="Measured business wording.">
        <button type="button">Professional</button>
      </Tooltip>,
    );
    expect(tooltip).toMatch(/aria-describedby="[^"]+"/);
    expect(tooltip).toContain('role="tooltip"');
    expect(tooltip).toContain("Measured business wording.");
  });
});
