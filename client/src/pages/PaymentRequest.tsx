import DemoBar from "@/components/DemoBar";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import PaymentRequestForm from "@/components/PaymentRequestForm";
import { useToast } from "@/hooks/use-toast";

export default function PaymentRequest() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const mockTotal = 529.96;

  const handleSubmit = (data: { payerContact: string; contactType: string; buyerEmail: string }) => {
    toast({
      title: "Payment Request Sent!",
      description: `A secure payment link has been sent to ${data.payerContact}`,
    });
    setTimeout(() => {
      navigate("/payment-sent");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background">
      <DemoBar backHref="/cart" backLabel="Back to checkout" note="Send the order to a payer" />

      <main className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <PaymentRequestForm total={mockTotal} onSubmit={handleSubmit} />
      </main>
    </div>
  );
}
