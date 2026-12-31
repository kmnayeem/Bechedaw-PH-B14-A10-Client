import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Privacy Policy" };
export default function Page() {
  return <InfoPage title="Privacy Policy" paragraphs={[
    "We collect the account details you provide (name, email, profile image, phone, address, and business information) to operate your account, orders, wishlist, and seller applications.",
    "NID or document links submitted for seller applications are used only for admin review. They are never shown publicly and are never shared with the AI assistant.",
    "Passwords are hashed by BetterAuth and never stored in plain text. Payment card details are handled by Stripe, not stored on our servers. We do not sell personal data.",
  ]} />;
}
