"use client";

/**
 * FAQ schema for the generator page. Answers common questions about the
 * demand letter generator. Schema.org FAQPage format for rich results.
 */
export function FAQSchema() {
  const faqs = [
    {
      question: "What is LegalLetterHub?",
      answer:
        "LegalLetterHub is a free demand letter generator that helps you write clear, professional demand letters for situations like security deposits, unpaid invoices, refunds, and more. It guides you through entering your facts and composes a letter based on what you enter.",
    },
    {
      question: "Is it really free?",
      answer:
        "Yes. The generator, PDF export, TXT export, and print are completely free. No account is required. Premium DOCX export requires a paid plan.",
    },
    {
      question: "Do I need to create an account?",
      answer:
        "No. You can generate and download letters without creating an account. Everything is stored in your browser until you choose to export.",
    },
    {
      question: "Is my data private?",
      "answer":
        "Yes. Your draft letter is stored only in your browser's local storage. Nothing is sent to our servers except when you explicitly request a PDF preview. We do not log letter text or personal details.",
    },
    {
      question: "Can I edit my letter after generating it?",
      answer:
        "Yes. You can reopen your draft, change any field, and regenerate the letter at any time before exporting.",
    },
    {
      question: "Do I need a license key?",
      answer:
        "No. The generator is free to use. A license key is only required for DOCX export and other premium features.",
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }),
      }}
    />
  );
}
