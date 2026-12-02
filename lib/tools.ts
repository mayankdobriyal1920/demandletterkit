import {
  CalendarClock,
  ClipboardCheck,
  FileCheck2,
  Files,
  Gavel,
  Landmark,
  ListChecks,
  Mail,
  Percent,
  Receipt,
  Timer,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type ToolStatus = "available" | "in-development" | "requires-verified-rules";

export type Tool = {
  slug: string;
  name: string;
  description: string;
  icon: LucideIcon;
  status: ToolStatus;
};

/**
 * Supporting tools (spec §10). Every tool must state its assumptions,
 * inputs, outputs and limitations — and must never perform an unsupported
 * legal calculation.
 */
export const tools: Tool[] = [
  {
    slug: "deposit-deadline-helper",
    name: "Security deposit deadline helper",
    description:
      "Understand the deposit-return timeline in your state, sourced from official material.",
    icon: Timer,
    status: "requires-verified-rules",
  },
  {
    slug: "invoice-balance-calculator",
    name: "Invoice balance calculator",
    description: "Subtract partial payments and credits from an invoice total.",
    icon: Receipt,
    status: "in-development",
  },
  {
    slug: "interest-calculator",
    name: "Simple interest calculator",
    description:
      "Estimate interest only where you supply a contractual or verified statutory rate.",
    icon: Percent,
    status: "in-development",
  },
  {
    slug: "payment-history",
    name: "Payment history tracker",
    description: "Keep a dated record of what was paid, when, and by which method.",
    icon: Wallet,
    status: "in-development",
  },
  {
    slug: "damage-cost-organizer",
    name: "Damage-cost organizer",
    description: "Group estimates, invoices and receipts into a clear loss summary.",
    icon: Files,
    status: "in-development",
  },
  {
    slug: "contractor-milestones",
    name: "Contractor payment and milestone tracker",
    description: "Map payments to contracted milestones and flag what is outstanding.",
    icon: ListChecks,
    status: "in-development",
  },
  {
    slug: "wage-record-organizer",
    name: "Wage-hour record organizer",
    description: "Collect pay periods, hours and rates. This is not a wage determination.",
    icon: CalendarClock,
    status: "in-development",
  },
  {
    slug: "claim-comparison",
    name: "Insurance claim comparison worksheet",
    description: "Compare what you claimed, what was paid and what remains disputed.",
    icon: ClipboardCheck,
    status: "in-development",
  },
  {
    slug: "evidence-checklist",
    name: "Evidence checklist builder",
    description: "Build a category-specific list of documents worth collecting.",
    icon: FileCheck2,
    status: "in-development",
  },
  {
    slug: "timeline-builder",
    name: "Timeline builder",
    description: "Turn scattered dates into one readable chronology.",
    icon: CalendarClock,
    status: "in-development",
  },
  {
    slug: "delivery-checklist",
    name: "Postage and delivery checklist",
    description: "Decide how to send your letter and how to document that you sent it.",
    icon: Mail,
    status: "in-development",
  },
  {
    slug: "small-claims-checklist",
    name: "Small-claims preparation checklist",
    description: "Prepare for small-claims court with links to official court resources.",
    icon: Gavel,
    status: "in-development",
  },
];

export const availableTools = tools.filter((tool) => tool.status === "available");

export const officialResourceHubs = [
  {
    name: "USA.gov — State and local government",
    description: "Find your state government, courts and consumer protection office.",
    href: "https://www.usa.gov/state-local-governments",
    icon: Landmark,
  },
] as const;
