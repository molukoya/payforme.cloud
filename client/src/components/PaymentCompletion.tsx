import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, CreditCard, Shield, Check } from "lucide-react";

interface PaymentCompletionProps {
  buyerName: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  total: number;
  onComplete: (cardData: any) => void;
}

export default function PaymentCompletion({ buyerName, items, total, onComplete }: PaymentCompletionProps) {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [name, setName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      onComplete({ cardNumber, expiry, cvv, name });
      setIsProcessing(false);
    }, 2000);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">
      <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5 p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary">
            <Lock className="h-8 w-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Secure Payment Request</h2>
            <p className="text-muted-foreground">from {buyerName}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card className="border-2 p-8">
            <div className="mb-8 flex items-center gap-3">
              <CreditCard className="h-6 w-6 text-primary" />
              <h3 className="text-2xl font-bold">Payment Details</h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="card-number" className="text-base font-semibold">Card Number</Label>
                <Input
                  id="card-number"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                  data-testid="input-card-number"
                  className="mt-2 h-12"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="expiry" className="text-base font-semibold">Expiry Date</Label>
                  <Input
                    id="expiry"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    required
                    data-testid="input-expiry"
                    className="mt-2 h-12"
                  />
                </div>
                <div>
                  <Label htmlFor="cvv" className="text-base font-semibold">CVV</Label>
                  <Input
                    id="cvv"
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    required
                    data-testid="input-cvv"
                    className="mt-2 h-12"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="cardholder-name" className="text-base font-semibold">Cardholder Name</Label>
                <Input
                  id="cardholder-name"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  data-testid="input-cardholder-name"
                  className="mt-2 h-12"
                />
              </div>

              <div className="flex items-center justify-center gap-3 rounded-xl border-2 border-success/20 bg-success/5 p-4 text-success">
                <Shield className="h-5 w-5" />
                <span className="font-semibold">Your payment information is secure</span>
              </div>

              <Button
                type="submit"
                size="lg"
                className="gradient-accent h-14 w-full rounded-full text-xl"
                disabled={isProcessing}
                data-testid="button-complete-payment"
              >
                {isProcessing ? "Processing..." : `Pay $${total.toFixed(2)}`}
              </Button>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="border-2 p-8">
            <h3 className="mb-6 text-2xl font-bold">Order Summary</h3>
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={index} className="flex justify-between" data-testid={`item-${index}`}>
                  <span className="text-muted-foreground">
                    {item.name} x{item.quantity}
                  </span>
                  <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t-2 pt-4">
                <div className="flex justify-between">
                  <span className="text-xl font-bold">Total</span>
                  <span className="text-2xl font-bold text-gradient-primary" data-testid="text-order-total">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
