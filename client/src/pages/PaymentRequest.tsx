import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PaymentRequestForm from "@/components/PaymentRequestForm";
import { ArrowLeft } from "lucide-react";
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
      <div className="fixed top-4 left-4 z-50">
        <Link href="/cart">
          <Button 
            size="icon" 
            variant="outline" 
            className="h-12 w-12 rounded-full shadow-lg bg-background/95 backdrop-blur"
            data-testid="button-back-cart"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
      </div>

      <div className="border-b-2 border-accent/20 bg-gradient-to-r from-accent/10 to-accent/5 py-3 pt-6">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <Badge className="bg-accent">Demo Payment Request</Badge>
            <span className="text-sm text-muted-foreground">
              Send payment request to payer
            </span>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <PaymentRequestForm total={mockTotal} onSubmit={handleSubmit} />
      </main>
    </div>
  );
}
