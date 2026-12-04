import type { Metadata } from "next";
import { noindexMetadata } from "@/lib/metadata";
import { AccountClient } from "./account-client";

export const metadata: Metadata = noindexMetadata("Your account");

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6 sm:py-20">
      <AccountClient />
    </div>
  );
}