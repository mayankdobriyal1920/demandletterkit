"use client";

import { ArrowLeft, ArrowRight, FileText, Link2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/generator/form-controls";
import {
  fieldSections,
  responseDayOptions,
  responseMethodOptions,
} from "@/lib/letter/fields";
import { formatCurrency, parseAmount } from "@/lib/letter/format";
import { balanceForInvoice, type FieldProblem } from "@/lib/letter/schema";
import type {
  CategoryFacts,
  ContractorFacts,
  EvidenceItem,
  InvoiceFacts,
  LaunchCategorySlug,
  PriorAttempt,
} from "@/lib/letter/types";
import { emptyEvidence, emptyPriorAttempt } from "@/lib/letter/types";
import { updateDraft } from "@/lib/use-draft";

function errorFor(errors: FieldProblem[], field: string): string | undefined {
  return errors.find((error) => error.field === field)?.message;
}

function read(facts: CategoryFacts, field: string): string {
  return String((facts as unknown as Record<string, unknown>)[field] ?? "");
}

export function FactsStep({
  categorySlug,
  facts,
  errors,
  warnings,
  onBack,
  onContinue,
  inline = false,
}: {
  categorySlug: LaunchCategorySlug;
  facts: CategoryFacts;
  errors: FieldProblem[];
  warnings: FieldProblem[];
  onBack: () => void;
  onContinue: () => void;
  inline?: boolean;
}) {
  function setFact(field: string, value: string) {
    updateDraft((current) => {
      if (!current.data.facts) return current;
      return {
        ...current,
        data: {
          ...current.data,
          bodyOverride: null,
          facts: {
            ...current.data.facts,
            [field]: value,
          } as CategoryFacts,
        },
      };
    });
  }

  function setEvidence(id: string, key: keyof EvidenceItem, value: string) {
    updateDraft((current) => {
      if (!current.data.facts) return current;
      return {
        ...current,
        data: {
          ...current.data,
          bodyOverride: null,
          facts: {
            ...current.data.facts,
            evidence: current.data.facts.evidence.map((item) =>
              item.id === id ? { ...item, [key]: value } : item,
            ),
          } as CategoryFacts,
        },
      };
    });
  }

  function addEvidence() {
    updateDraft((current) => {
      if (!current.data.facts) return current;
      if (current.data.facts.evidence.length >= 30) return current;
      return {
        ...current,
        data: {
          ...current.data,
          bodyOverride: null,
          facts: {
            ...current.data.facts,
            evidence: [...current.data.facts.evidence, emptyEvidence()],
          } as CategoryFacts,
        },
      };
    });
  }

  function removeEvidence(id: string) {
    updateDraft((current) => {
      if (!current.data.facts) return current;
      return {
        ...current,
        data: {
          ...current.data,
          bodyOverride: null,
          facts: {
            ...current.data.facts,
            evidence: current.data.facts.evidence.filter(
              (item) => item.id !== id,
            ),
          } as CategoryFacts,
        },
      };
    });
  }

  function setAttempt(id: string, key: keyof PriorAttempt, value: string) {
    updateDraft((current) => {
      if (!current.data.facts) return current;
      return {
        ...current,
        data: {
          ...current.data,
          facts: {
            ...current.data.facts,
            priorAttempts: current.data.facts.priorAttempts.map((item) =>
              item.id === id ? { ...item, [key]: value } : item,
            ),
          } as CategoryFacts,
          bodyOverride: null,
        },
      };
    });
  }

  function addAttempt() {
    updateDraft((current) => {
      if (!current.data.facts) return current;
      if (current.data.facts.priorAttempts.length >= 20) return current;
      return {
        ...current,
        data: {
          ...current.data,
          bodyOverride: null,
          facts: {
            ...current.data.facts,
            priorAttempts: [
              ...current.data.facts.priorAttempts,
              emptyPriorAttempt(),
            ],
          } as CategoryFacts,
        },
      };
    });
  }

  function removeAttempt(id: string) {
    updateDraft((current) => {
      if (!current.data.facts) return current;
      return {
        ...current,
        data: {
          ...current.data,
          bodyOverride: null,
          facts: {
            ...current.data.facts,
            priorAttempts: current.data.facts.priorAttempts.filter(
              (item) => item.id !== id,
            ),
          } as CategoryFacts,
        },
      };
    });
  }

  const amount = parseAmount(facts.amountRequested);
  const invoiceBalance =
    categorySlug === "unpaid-invoice"
      ? balanceForInvoice(facts as InvoiceFacts)
      : null;

  return (
    <div className="space-y-6">
      {categorySlug === "contractor-dispute" ? (
        <div
          role="note"
          className="rounded-2xl border border-gold/35 bg-gold/10 p-4 text-sm leading-relaxed text-ink/75"
        >
          Construction and licensing requirements vary by state and project.
          This general letter does not determine workmanship or replace a
          required notice. Describe only what you observed and can support.
        </div>
      ) : null}

      {fieldSections(categorySlug).map(({ section, fields }) => (
        <section key={section} className="glass-panel rounded-glass p-5 sm:p-7">
          <h2 className="text-lg font-semibold text-navy">{section}</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {fields.map((field) => {
              const value = read(facts, field.id);
              const error = errorFor(errors, field.id);
              const wide = field.kind === "textarea" || field.kind === "text";

              return (
                <Field
                  key={field.id}
                  id={`field-${field.id}`}
                  label={field.label}
                  help={field.help}
                  error={error}
                  required={field.required}
                  optional={!field.required}
                  inLetter={
                    categorySlug === "contractor-dispute" &&
                    field.id === "propertyAddress"
                      ? (facts as ContractorFacts).includePropertyAddress ===
                        "yes"
                      : field.inLetter ?? true
                  }
                  className={wide ? "sm:col-span-2" : undefined}
                >
                  {field.kind === "textarea" ? (
                    <textarea
                      rows={4}
                      value={value}
                      maxLength={4000}
                      placeholder={field.placeholder}
                      onChange={(event) =>
                        setFact(field.id, event.target.value)
                      }
                    />
                  ) : field.kind === "select" ? (
                    <select
                      value={value}
                      onChange={(event) =>
                        setFact(field.id, event.target.value)
                      }
                    >
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : field.kind === "date" ? (
                    <input
                      type="date"
                      value={value}
                      onChange={(event) =>
                        setFact(field.id, event.target.value)
                      }
                    />
                  ) : field.kind === "currency" ? (
                    <input
                      type="text"
                      inputMode="decimal"
                      value={value}
                      maxLength={40}
                      placeholder="0.00"
                      onChange={(event) =>
                        setFact(field.id, event.target.value)
                      }
                    />
                  ) : (
                    <input
                      type="text"
                      value={value}
                      maxLength={4000}
                      placeholder={field.placeholder}
                      onChange={(event) =>
                        setFact(field.id, event.target.value)
                      }
                    />
                  )}
                </Field>
              );
            })}
          </div>
        </section>
      ))}

      <section className="glass-panel rounded-glass p-5 sm:p-7">
        <h2 className="text-lg font-semibold text-navy">What you are asking for</h2>
        <p className="mt-1 text-sm text-ink/65">
          State the outcome in your own words. The letter adds a numbered
          request list around these facts.
        </p>

        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {categorySlug === "unpaid-invoice" ? (
            <div className="rounded-xl border border-royal/20 bg-mist/40 px-3.5 py-3 text-sm text-ink/70">
              <p className="font-medium text-navy">Amount requested</p>
              <p className="mt-0.5 leading-relaxed">
                The letter asks for the outstanding balance of{" "}
                {formatCurrency(invoiceBalance ?? 0)} calculated from the
                invoice, payments and credits above.
              </p>
            </div>
          ) : (
            <Field
              id="field-amountRequested"
              label="Amount requested"
              optional
              help={
                invoiceBalance !== null
                  ? `Your figures show an unpaid balance of ${formatCurrency(invoiceBalance)}.`
                  : categorySlug === "contractor-dispute" &&
                      (facts as ContractorFacts).requestedOutcome === "refund"
                    ? "Enter only the amount you want to discuss. The tool does not calculate or confirm a refund."
                    : "Leave blank if you are asking for something other than money."
              }
              error={errorFor(errors, "amountRequested")}
            >
              <input
                type="text"
                inputMode="decimal"
                value={facts.amountRequested}
                maxLength={40}
                placeholder="0.00"
                onChange={(event) =>
                  setFact("amountRequested", event.target.value)
                }
              />
            </Field>
          )}

          <Field
            id="field-responseDays"
            label="Response window"
            help="This is the date you choose to ask for, not a legal deadline."
            error={errorFor(errors, "responseDays")}
          >
            <select
              value={facts.responseDays}
              onChange={(event) => setFact("responseDays", event.target.value)}
            >
              {responseDayOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
              <option value="">No response date</option>
            </select>
          </Field>

          <Field
            id="field-requestedAction"
            label="Requested action in your own words"
            optional
            className="sm:col-span-2"
            help="For example: confirm the payment date in writing, or provide a corrected statement."
          >
            <textarea
              rows={3}
              value={facts.requestedAction}
              maxLength={4000}
              onChange={(event) =>
                setFact("requestedAction", event.target.value)
              }
            />
          </Field>

          <Field id="field-responseMethod" label="How should they reply?">
            <select
              value={facts.responseMethod}
              onChange={(event) =>
                setFact("responseMethod", event.target.value)
              }
            >
              {responseMethodOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>

          {amount !== null && amount <= 0 ? (
            <p className="self-end rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-xs text-gold-deep">
              The amount requested must be more than zero.
            </p>
          ) : null}
        </div>
      </section>

      <section className="glass rounded-glass p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal">
            <Link2 aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy">
              Earlier attempts to resolve this
            </h2>
            <p className="mt-1 text-sm text-ink/65">
              Dates and a short summary. Do not paste whole conversations.
            </p>
          </div>
        </div>

        <label className="mt-4 flex items-start gap-2 text-sm text-ink/75">
          <input
            type="checkbox"
            checked={facts.noPriorContact}
            onChange={(event) =>
              updateDraft((current) => {
                if (!current.data.facts) return current;
                return {
                  ...current,
                  data: {
                    ...current.data,
                    facts: {
                      ...current.data.facts,
                      noPriorContact: event.target.checked,
                    } as CategoryFacts,
                    bodyOverride: null,
                  },
                };
              })
            }
            className="mt-0.5 size-4 rounded border-ink/20 accent-royal"
          />
          I have not contacted them about this before.
        </label>

        {!facts.noPriorContact ? (
          <div className="mt-4 space-y-4">
            {facts.priorAttempts.map((attempt, index) => (
              <div
                key={attempt.id}
                className="rounded-2xl border border-ink/8 bg-white/55 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold tracking-wide text-royal uppercase">
                    Contact {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeAttempt(attempt.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink/55 hover:text-gold-deep"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                    Remove
                  </button>
                </div>
                <div className="mt-3 grid gap-4 sm:grid-cols-3">
                  <Field
                    id={`field-priorAttempts.${attempt.id}.date`}
                    label="Date"
                    optional
                  >
                    <input
                      type="date"
                      value={attempt.date}
                      onChange={(event) =>
                        setAttempt(attempt.id, "date", event.target.value)
                      }
                    />
                  </Field>
                  <Field
                    id={`field-priorAttempts.${attempt.id}.method`}
                    label="Method"
                    optional
                  >
                    <input
                      type="text"
                      value={attempt.method}
                      maxLength={200}
                      placeholder="Email, phone, letter"
                      onChange={(event) =>
                        setAttempt(attempt.id, "method", event.target.value)
                      }
                    />
                  </Field>
                  <Field
                    id={`field-priorAttempts.${attempt.id}.summary`}
                    label="What you asked for"
                    optional
                    className="sm:col-span-3"
                  >
                    <textarea
                      rows={2}
                      value={attempt.summary}
                      maxLength={4000}
                      onChange={(event) =>
                        setAttempt(attempt.id, "summary", event.target.value)
                      }
                    />
                  </Field>
                </div>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addAttempt}
            >
              <Plus aria-hidden="true" className="size-4" />
              Add earlier contact
            </Button>
          </div>
        ) : null}
      </section>

      <section className="glass rounded-glass p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal">
            <FileText aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy">
              Documents you already have
            </h2>
            <p className="mt-1 text-sm text-ink/65">
              List them here. Do not upload files; this is a local inventory.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          {facts.evidence.map((item, index) => (
            <div
              key={item.id}
              className="rounded-2xl border border-ink/8 bg-white/55 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold tracking-wide text-royal uppercase">
                  Document {index + 1}
                </p>
                <button
                  type="button"
                  onClick={() => removeEvidence(item.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink/55 hover:text-gold-deep"
                >
                  <Trash2 aria-hidden="true" className="size-3.5" />
                  Remove
                </button>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                <Field
                  id={`field-evidence.${item.id}.label`}
                  label="Document"
                  optional
                  className="sm:col-span-2"
                >
                  <input
                    type="text"
                    value={item.label}
                    maxLength={200}
                    placeholder="Move-out photos, invoice, receipt"
                    onChange={(event) =>
                      setEvidence(item.id, "label", event.target.value)
                    }
                  />
                </Field>
                <Field
                  id={`field-evidence.${item.id}.date`}
                  label="Date"
                  optional
                  error={errorFor(errors, `evidence.${index}.date`)}
                >
                  <input
                    type="date"
                    value={item.date}
                    onChange={(event) =>
                      setEvidence(item.id, "date", event.target.value)
                    }
                  />
                </Field>
                <Field
                  id={`field-evidence.${item.id}.notes`}
                  label="Notes"
                  optional
                  inLetter={false}
                  className="sm:col-span-3"
                >
                  <input
                    type="text"
                    value={item.notes}
                    maxLength={4000}
                    placeholder="What it shows, in a few words"
                    onChange={(event) =>
                      setEvidence(item.id, "notes", event.target.value)
                    }
                  />
                </Field>
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addEvidence}>
            <Plus aria-hidden="true" className="size-4" />
            Add document
          </Button>
        </div>
      </section>

      <section className="glass rounded-glass p-5 sm:p-6">
        <Field
          id="field-additionalDetails"
          label="Anything else the letter should include?"
          optional
          help="Your wording is kept as written. Do not add facts you cannot support."
        >
          <textarea
            rows={4}
            value={facts.additionalDetails}
            maxLength={4000}
            onChange={(event) =>
              setFact("additionalDetails", event.target.value)
            }
          />
        </Field>
      </section>

      {warnings.length > 0 ? (
        <div className="rounded-2xl border border-gold/30 bg-gold/10 p-4">
          <h2 className="text-sm font-semibold text-gold-deep">
            Check before continuing
          </h2>
          <ul className="mt-2 space-y-1.5 text-sm text-ink/75">
            {warnings.map((warning) => (
              <li key={`${warning.field}-${warning.message}`}>
                {warning.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {!inline ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="ghost" onClick={onBack}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to parties
          </Button>
          <Button type="button" onClick={onContinue}>
            Review the letter
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
