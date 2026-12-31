import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Safety Guidelines" };
export default function Page() {
  return <InfoPage title="Safety Guidelines" paragraphs={[
    "Describe condition accurately, use clear photos, and keep communication on-platform.",
    "Bechedaw moderates sellers and listings, verifies payments server-side with Stripe, and allows one review per delivered order.",
    "Never pay outside checkout, and never share passwords, tokens, or payment keys with anyone — including anyone claiming to be support.",
  ]} />;
}
