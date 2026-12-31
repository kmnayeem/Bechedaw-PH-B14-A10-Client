import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Terms & Conditions" };
export default function Page() {
  return <InfoPage title="Terms & Conditions" paragraphs={[
    "By using Bechedaw.com you agree to use the marketplace honestly, list only items you own or are authorized to sell, and complete transactions through the platform checkout.",
    "Sellers must be approved by an admin before creating listings. New listings are moderated and may be approved, rejected, or removed. Approved sellers may also buy as buyers.",
    "Payments are processed by Stripe and verified by our server. A browser redirect alone never confirms payment, and a cancelled checkout is not a completed payment. Refunds are recorded only after Stripe confirms them.",
    "Buyers may mark an order delivered only after shipment and may review a delivered order once. Accounts that misuse the platform may be restricted by admins.",
  ]} />;
}
