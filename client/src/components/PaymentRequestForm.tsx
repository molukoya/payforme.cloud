import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowRight, Mail, Phone, Shield } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

interface PaymentRequestFormProps {
  total: number;
  onSubmit: (data: { payerContact: string; contactType: string; buyerEmail: string }) => void;
}

export default function PaymentRequestForm({ total, onSubmit }: PaymentRequestFormProps) {
  const [contactType, setContactType] = useState<"email" | "phone">("email");
  const [payerContact, setPayerContact] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit({ payerContact, contactType, buyerEmail });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="mx-auto max-w-2xl border-2 p-8 md:p-12">
      <div className="mb-10 text-center">
        <h2 className="mb-4 text-4xl font-bold md:text-5xl">Who's paying?</h2>
        <p className="text-xl text-muted-foreground">
          Enter their contact info to send a secure payment link
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-4">
          <Label className="text-lg font-semibold">How should we contact the payer?</Label>
          <RadioGroup
            value={contactType}
            onValueChange={(value) => setContactType(value as "email" | "phone")}
            className="flex gap-4"
          >
            <div className="flex flex-1 items-center space-x-3 rounded-xl border-2 p-4 hover-elevate">
              <RadioGroupItem value="email" id="email" data-testid="radio-email" />
              <Label htmlFor="email" className="flex flex-1 cursor-pointer items-center gap-2 font-normal">
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-lg">Email</span>
              </Label>
            </div>
            <div className="flex flex-1 items-center space-x-3 rounded-xl border-2 p-4 hover-elevate">
              <RadioGroupItem value="phone" id="phone" data-testid="radio-phone" />
              <Label htmlFor="phone" className="flex flex-1 cursor-pointer items-center gap-2 font-normal">
                <Phone className="h-5 w-5 text-primary" />
                <span className="text-lg">SMS</span>
              </Label>
            </div>
          </RadioGroup>
        </div>

        <div>
          <Label htmlFor="payer-contact" className="text-lg font-semibold">
            Payer's {contactType === "email" ? "Email" : "Phone Number"}
          </Label>
          <Input
            id="payer-contact"
            type={contactType === "email" ? "email" : "tel"}
            placeholder={contactType === "email" ? "parent@example.com" : "+1 (555) 123-4567"}
            value={payerContact}
            onChange={(e) => setPayerContact(e.target.value)}
            required
            data-testid="input-payer-contact"
            className="mt-3 h-14 text-lg"
          />
        </div>

        <div>
          <Label htmlFor="buyer-email" className="text-lg font-semibold">Your Email</Label>
          <Input
            id="buyer-email"
            type="email"
            placeholder="you@example.com"
            value={buyerEmail}
            onChange={(e) => setBuyerEmail(e.target.value)}
            required
            data-testid="input-buyer-email"
            className="mt-3 h-14 text-lg"
          />
        </div>

        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 p-6">
          <div className="flex items-center justify-between">
            <span className="text-xl font-semibold">Total Amount</span>
            <span className="text-4xl font-bold text-gradient-primary" data-testid="text-total-amount">
              ${total.toFixed(2)}
            </span>
          </div>
        </Card>

        <div className="flex items-center justify-center gap-3 rounded-xl border-2 border-success/20 bg-success/5 p-4 text-success">
          <Shield className="h-6 w-6" />
          <span className="font-semibold">Secured by bank-level encryption</span>
        </div>

        <Button 
          type="submit" 
          size="lg" 
          className="h-14 w-full rounded-full bg-primary text-xl" 
          data-testid="button-send-request"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Spinner size="sm" className="mr-2" />
              Sending Request...
            </>
          ) : (
            <>
              Send Payment Request <ArrowRight className="ml-2 h-6 w-6" />
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
