import LegalPage from "@/components/LegalPage";

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="December 21, 2026"
      intro="This policy explains what Payforme collects when you shop, pay or sell with it, and how that information is used."
      sections={[
        {
          title: "What we collect",
          body: [
            "Shoppers: your email address, the payer’s email or phone number, and the items in the order.",
            "Payers: your email address for the receipt. Card details go directly to our payment processor, Stripe, and are never stored by Payforme.",
            "Merchants: account details such as business name, email and payout settings.",
          ],
        },
        {
          title: "How we use it",
          body: [
            "To send payment requests, receipts and order updates, to let shoppers look up their orders, and to run and secure the service. We do not sell personal information.",
          ],
        },
        {
          title: "Who we share it with",
          body: [
            "Stripe processes card payments. Our email and text message providers deliver messages. The merchant who sold the order sees the order details.",
          ],
        },
        {
          title: "Your choices",
          body: ["To see, correct or delete your information, email support@payforme.cloud."],
        },
      ]}
    />
  );
}
