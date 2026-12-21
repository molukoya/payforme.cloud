import LegalPage from "@/components/LegalPage";

export default function Terms() {
  return (
    <LegalPage
      title="Terms of service"
      updated="December 21, 2026"
      intro="These terms cover your use of Payforme as a shopper, payer or merchant. By using Payforme you agree to them."
      sections={[
        {
          title: "The service",
          body: [
            "Payforme lets a shopper send an order to another person, the payer, who can review it and pay by card. Card payments are processed by Stripe under Stripe’s own terms.",
          ],
        },
        {
          title: "Payers",
          body: [
            "Paying a request is always your choice. You can decline any request. Once paid, refunds follow the merchant’s refund policy.",
          ],
        },
        {
          title: "Merchants",
          body: [
            "Merchants are responsible for the goods they sell, their prices, delivery and refunds, and for using Payforme lawfully. Plan fees and limits are shown on the subscription page.",
          ],
        },
        {
          title: "Demo store",
          body: ["The demo store is for trying Payforme. Its products are not for sale and test cards are not charged."],
        },
        {
          title: "Contact",
          body: ["Questions about these terms: support@payforme.cloud."],
        },
      ]}
    />
  );
}
