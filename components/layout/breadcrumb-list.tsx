"use client";

import { usePathname } from "next/navigation";
import { useMemo } from "react";

interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbListJsonLd() {
  const pathname = usePathname();

  const breadcrumbs: BreadcrumbItem[] = useMemo(() => {
    const items: BreadcrumbItem[] = [
      { name: "Home", url: "/" },
    ];

    const pathnameNoSlash = pathname.replace(/\/$/, "");

    if (pathname === "/" || pathname === "/legal-letter-generator") {
      // Already on home or generator, no sub-items
    } else if (pathname.startsWith("/templates")) {
      const categorySlug = pathname.split("/").pop();
      const categoryMap: Record<string, string> = {
        "security-deposit": "Security Deposit Demand",
        "unpaid-invoice": "Unpaid Invoice Demand",
        "refund-demand": "Refund Demand",
        "contractor-dispute": "Contractor Dispute",
        "unpaid-wages": "Unpaid Wages",
        "property-damage": "Property Damage",
        "cease-and-desist": "Cease and Desist",
        "personal-loan": "Personal Loan",
        "landlord-tenant": "Landlord to Tenant",
        "auto-accident": "Auto Accident",
        "breach-of-contract": "Breach of Contract",
        "insurance-claim": "Insurance Claim",
        "business-pro": "Business Pro",
        "business-pro-annual": "Business Pro Annual",
        "case-kit": "Premium Case Kit",
        "case-plus": "Case Plus",
      };
      const categoryKey = categorySlug ?? "";
      const categoryName = categoryMap[categoryKey] ?? categoryKey ?? "";
      items.push({ name: "Templates", url: "/templates" });
      items.push({ name: categoryName, url: pathname });
    } else if (pathname.startsWith("/guides")) {
      const slug = pathname.split("/").pop();
      const guideNames: Record<string, string> = {
        "what-is-a-demand-letter": "What a Demand Letter Is",
        "what-to-include": "What to Include in a Demand Letter",
        "choosing-a-response-deadline": "How to Choose a Response Deadline",
        "organizing-evidence": "How to Organize Evidence",
        "proof-of-delivery": "How to Prove Your Letter Was Sent",
        "security-deposit-letter-guide": "Getting Your Security Deposit Back",
        "unpaid-invoice-follow-up": "Getting an Unpaid Invoice Paid",
        "refund-expiring": "Refund Expiring? How to Escalate",
        "tone-and-structure": "Tone and Structure: Writing a Letter That Gets Read",
        "after-you-send": "After You Send: Follow-Up Without Nagging",
      };
      const slugKey = slug ?? "";
      const guideName = guideNames[slugKey] ?? slugKey ?? "";
      items.push({ name: "Guides", url: "/guides" });
      items.push({ name: guideName, url: pathname });
    } else if (pathname === "/pricing") {
      items.push({ name: "Pricing", url: "/pricing" });
    } else if (pathname === "/about") {
      items.push({ name: "About", url: "/about" });
    } else if (pathname === "/contact") {
      items.push({ name: "Contact", url: "/contact" });
    } else if (pathname === "/account") {
      items.push({ name: "Account", url: "/account" });
    } else if (pathname === "/activate") {
      items.push({ name: "Activate License", url: "/activate" });
    } else if (pathname === "/legal-disclaimer") {
      items.push({ name: "Legal Disclaimer", url: "/legal-disclaimer" });
    } else if (pathname === "/terms") {
      items.push({ name: "Terms of Service", url: "/terms" });
    } else if (pathname === "/privacy") {
      items.push({ name: "Privacy Policy", url: "/privacy" });
    } else if (pathname === "/cookie-policy") {
      items.push({ name: "Cookie Policy", url: "/cookie-policy" });
    }

    return items;
  }, [pathname]);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: breadcrumbs.map((item: BreadcrumbItem, index: number) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: item.url,
          })),
        }),
      }}
    />
  );
}
