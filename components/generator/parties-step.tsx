"use client";

import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/generator/form-controls";
import { jurisdictions } from "@/lib/jurisdictions";
import type { FieldProblem } from "@/lib/letter/schema";
import { emptyParty, MAX_RECIPIENTS } from "@/lib/letter/types";
import type { Draft } from "@/lib/drafts";
import { updateDraft } from "@/lib/use-draft";

function errorFor(errors: FieldProblem[], field: string): string | undefined {
  return errors.find((error) => error.field === field)?.message;
}

const stateOptions = jurisdictions.map((jurisdiction) => (
  <option key={jurisdiction.code} value={jurisdiction.code}>
    {jurisdiction.name}
  </option>
));

export function PartiesStep({
  draft,
  errors,
  onBack,
  onContinue,
  onClearErrors,
}: {
  draft: Draft;
  errors: FieldProblem[];
  onBack: () => void;
  onContinue: () => void;
  onClearErrors: () => void;
}) {
  function setParty(
    party: "sender" | "recipient",
    key: keyof Draft["data"]["sender"],
    value: string,
  ) {
    updateDraft((current) => ({
      ...current,
      data: {
        ...current.data,
        [party]: { ...current.data[party], [key]: value },
      },
    }));
  }

  function setField(key: "cityCounty", value: string) {
    updateDraft((current) => ({
      ...current,
      data: { ...current.data, [key]: value },
    }));
  }

  function setAdditionalRecipient(
    index: number,
    key: keyof Draft["data"]["recipient"],
    value: string,
  ) {
    updateDraft((current) => ({
      ...current,
      data: {
        ...current.data,
        additionalRecipients: current.data.additionalRecipients.map(
          (recipient, recipientIndex) =>
            recipientIndex === index
              ? { ...recipient, [key]: value }
              : recipient,
        ),
      },
    }));
  }

  function addRecipient() {
    if (draft.data.additionalRecipients.length >= MAX_RECIPIENTS - 1) return;
    updateDraft((current) => ({
      ...current,
      data: {
        ...current.data,
        additionalRecipients: [
          ...current.data.additionalRecipients,
          emptyParty(),
        ],
      },
    }));
  }

  function removeRecipient(index: number) {
    if (
      !window.confirm(
        `Remove additional recipient ${index + 2} and their entered details?`,
      )
    ) {
      return;
    }
    onClearErrors();
    updateDraft((current) => ({
      ...current,
      data: {
        ...current.data,
        additionalRecipients: current.data.additionalRecipients.filter(
          (_, recipientIndex) => recipientIndex !== index,
        ),
      },
    }));
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-glass p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal">
            <MapPin aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-navy">
              Where did this happen?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink/65">
              The state or district helps organize your letter. It does not
              apply any state rule automatically.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field
            id="field-jurisdictionCode"
            label="State or district"
            required
            help="Where the dispute arose, not necessarily where you live now."
            error={errorFor(errors, "jurisdictionCode")}
          >
            <select
              value={draft.jurisdictionCode ?? ""}
              onChange={(event) =>
                updateDraft((current) => ({
                  ...current,
                  jurisdictionCode: event.target.value || null,
                }))
              }
            >
              <option value="">Choose a state or district</option>
              {stateOptions}
            </select>
          </Field>

          <Field
            id="field-cityCounty"
            label="City or county"
            optional
            help="Shown in the letter heading when you fill it in."
          >
            <input
              type="text"
              value={draft.data.cityCounty}
              maxLength={120}
              onChange={(event) => setField("cityCounty", event.target.value)}
              placeholder="Springfield, Sangamon County"
            />
          </Field>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <PartyPanel
          title="About you"
          eyebrow="Sender"
          party="sender"
          fieldPrefix="sender"
          data={draft.data.sender}
          errors={errors}
          onChange={(key, value) => setParty("sender", key, value)}
        />
        <PartyPanel
          title="Who is the letter for?"
          eyebrow="Recipient"
          party="recipient"
          fieldPrefix="recipient"
          data={draft.data.recipient}
          errors={errors}
          onChange={(key, value) => setParty("recipient", key, value)}
        />
        {draft.data.additionalRecipients.map((recipient, index) => (
          <PartyPanel
            key={`additional-recipient-${index}`}
            title={`Additional recipient ${index + 2}`}
            eyebrow={`Recipient ${index + 2}`}
            party="recipient"
            fieldPrefix={`additionalRecipients.${index}`}
            data={recipient}
            errors={errors}
            onChange={(key, value) =>
              setAdditionalRecipient(index, key, value)
            }
            onRemove={() => removeRecipient(index)}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-relaxed text-ink/65">
          Every recipient you add appears in the letter. Up to {MAX_RECIPIENTS}{" "}
          total.
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={addRecipient}
          disabled={
            draft.data.additionalRecipients.length >= MAX_RECIPIENTS - 1
          }
        >
          <UserPlus aria-hidden="true" className="size-4" />
          Add another recipient
        </Button>
      </div>

      <p className="flex items-start gap-2 rounded-2xl border border-royal/15 bg-mist/35 px-4 py-3 text-xs leading-relaxed text-ink/65">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-royal" />
        <span>
          Only ZIP-code and email formats are checked; addresses are not
          verified. No address lookup service is connected, so please re-read
          the address before you send. Details stay in this browser and are not
          uploaded.
        </span>
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={onBack}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to situation
        </Button>
        <Button type="button" onClick={onContinue}>
          Continue to facts
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </div>
  );
}

function PartyPanel({
  title,
  eyebrow,
  party,
  fieldPrefix,
  data,
  errors,
  onChange,
  onRemove,
}: {
  title: string;
  eyebrow: string;
  party: "sender" | "recipient";
  fieldPrefix: string;
  data: Draft["data"]["sender"];
  errors: FieldProblem[];
  onChange: (key: keyof Draft["data"]["sender"], value: string) => void;
  onRemove?: () => void;
}) {
  return (
    <section className="glass rounded-glass p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.6875rem] font-semibold tracking-[0.16em] text-royal uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-navy">{title}</h2>
        </div>
        {onRemove ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            aria-label={`Remove ${title.toLowerCase()}`}
            onClick={onRemove}
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Remove
          </Button>
        ) : null}
      </div>

      <div className="mt-4 space-y-4">
        <Field
          id={`field-${fieldPrefix}.name`}
          label={party === "sender" ? "Your full name" : "Recipient name"}
          required
          error={errorFor(errors, `${fieldPrefix}.name`)}
        >
          <input
            type="text"
            value={data.name}
            maxLength={120}
            autoComplete={party === "sender" ? "name" : "off"}
            onChange={(event) => onChange("name", event.target.value)}
          />
        </Field>

        <Field
          id={`field-${fieldPrefix}.entity`}
          label="Business or entity"
          optional
          help={
            party === "sender"
              ? "Include it if you are writing for a business."
              : "Include it if you are writing to a company."
          }
        >
          <input
            type="text"
            value={data.entity}
            maxLength={160}
            onChange={(event) => onChange("entity", event.target.value)}
          />
        </Field>

        <Field
          id={`field-${fieldPrefix}.line1`}
          label="Street address"
          required
          error={errorFor(errors, `${fieldPrefix}.line1`)}
        >
          <input
            type="text"
            value={data.line1}
            maxLength={200}
            autoComplete={party === "sender" ? "address-line1" : "off"}
            onChange={(event) => onChange("line1", event.target.value)}
          />
        </Field>

        <Field
          id={`field-${fieldPrefix}.line2`}
          label="Apartment, suite or unit"
          optional
        >
          <input
            type="text"
            value={data.line2}
            maxLength={120}
            autoComplete={party === "sender" ? "address-line2" : "off"}
            onChange={(event) => onChange("line2", event.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id={`field-${fieldPrefix}.city`}
            label="City"
            required
            error={errorFor(errors, `${fieldPrefix}.city`)}
          >
            <input
              type="text"
              value={data.city}
              maxLength={120}
              autoComplete={party === "sender" ? "address-level2" : "off"}
              onChange={(event) => onChange("city", event.target.value)}
            />
          </Field>
          <Field
            id={`field-${fieldPrefix}.state`}
            label="State"
            required
            error={errorFor(errors, `${fieldPrefix}.state`)}
          >
            <select
              value={data.state}
              onChange={(event) => onChange("state", event.target.value)}
            >
              <option value="">Choose</option>
              {stateOptions}
            </select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id={`field-${fieldPrefix}.postalCode`}
            label="ZIP code"
            required
            error={errorFor(errors, `${fieldPrefix}.postalCode`)}
          >
            <input
              type="text"
              value={data.postalCode}
              maxLength={10}
              inputMode="numeric"
              autoComplete={party === "sender" ? "postal-code" : "off"}
              onChange={(event) =>
                onChange("postalCode", event.target.value)
              }
            />
          </Field>
          <Field
            id={`field-${fieldPrefix}.email`}
            label="Email"
            optional
            help="Used in the letter's contact line."
            error={errorFor(errors, `${fieldPrefix}.email`)}
          >
            <input
              type="email"
              value={data.email}
              maxLength={160}
              autoComplete={party === "sender" ? "email" : "off"}
              onChange={(event) => onChange("email", event.target.value)}
            />
          </Field>
        </div>

        <Field id={`field-${fieldPrefix}.phone`} label="Phone" optional>
          <input
            type="tel"
            value={data.phone}
            maxLength={40}
            autoComplete={party === "sender" ? "tel" : "off"}
            onChange={(event) => onChange("phone", event.target.value)}
          />
        </Field>
      </div>
    </section>
  );
}
