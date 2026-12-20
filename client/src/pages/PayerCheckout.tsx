import { Logo } from "@/components/Logo";
import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, CreditCard, Shield, AlertCircle, CheckCircle, ArrowLeft } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { apiRequest } from "@/lib/queryClient";
import type { PaymentRequestWithItems } from "@shared/schema";

function DemoHeader({ text }: { text: string }) {
  return (
    <>
      <div className="fixed top-4 left-4 z-50">
        <Link href="/">
          <Button 
            size="icon" 
            variant="outline" 
            className="h-12 w-12 rounded-full shadow-lg bg-background/95 backdrop-blur"
            data-testid="button-back-home"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
      </div>
      <div className="border-b-2 border-accent/20 bg-gradient-to-r from-accent/10 to-accent/5 py-3 pt-6">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <Logo markClassName="h-7 w-7" wordmarkClassName="text-xl" className="mr-2 gap-2" />
            <Badge className="bg-accent">Demo Payment</Badge>
            <span className="text-sm text-muted-foreground">{text}</span>
          </div>
        </div>
      </div>
    </>
  );
}

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function PayerCheckoutContent() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const stripe = useStripe();
  const elements = useElements();
  const [payerEmail, setPayerEmail] = useState("");
  const [cardholderName, setCardholderName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Fetch payment request
  const { data: paymentRequest, isLoading, error } = useQuery<PaymentRequestWithItems>({
    queryKey: ['/api/payment-requests', id],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      toast({
        title: "Error",
        description: "Payment system not ready. Please try again.",
        variant: "destructive",
      });
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;

    setIsProcessing(true);

    try {
      // Step 1: Create payment intent on server
      const intentRes = await apiRequest('POST', `/api/payment-requests/${id}/create-payment-intent`, {});
      const { clientSecret } = await intentRes.json();

      if (!clientSecret) {
        throw new Error("Failed to create payment intent");
      }

      // Step 2: Confirm payment with Stripe.js
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: cardholderName,
            email: payerEmail,
          },
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message || "An error occurred during payment.",
          variant: "destructive",
        });
        setIsProcessing(false);
        return;
      }

      if (paymentIntent?.status === "succeeded") {
        // Step 3: Mark payment as complete on server
        const markPaidRes = await apiRequest('POST', `/api/payment-requests/${id}/mark-paid`, {
          paymentIntentId: paymentIntent.id,
        });

        if (!markPaidRes.ok) {
          const errorData = await markPaidRes.json().catch(() => ({}));
          throw new Error(errorData.error || "Failed to record payment");
        }

        toast({
          title: "Payment Successful!",
          description: "The buyer has been notified. Thank you for your payment.",
        });
        navigate("/payment-success");
      } else {
        toast({
          title: "Payment Failed",
          description: "Payment was not completed. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Payment error:", error);
      toast({
        title: "Payment Failed",
        description: error.message || "An error occurred during payment.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <DemoHeader text="Loading payment..." />
        <main className="flex min-h-[60vh] items-center justify-center py-12">
          <Card className="w-full max-w-md border-2 p-12 text-center">
            <Spinner size="lg" className="mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">Loading payment request...</p>
          </Card>
        </main>
      </div>
    );
  }

  if (error || !paymentRequest) {
    return (
      <div className="min-h-screen bg-background">
        <DemoHeader text="Payment not found" />
        <main className="flex min-h-[60vh] items-center justify-center py-12">
          <Card className="w-full max-w-md border-2 p-12 text-center">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-destructive/10">
                <AlertCircle className="h-10 w-10 text-destructive" />
              </div>
            </div>
            <h2 className="mb-4 text-2xl font-bold">Payment Request Not Found</h2>
            <p className="text-muted-foreground">
              This payment link may have expired or is invalid.
            </p>
          </Card>
        </main>
      </div>
    );
  }

  if (paymentRequest.status === "paid") {
    return (
      <div className="min-h-screen bg-background">
        <DemoHeader text="Payment already completed" />
        <main className="flex min-h-[60vh] items-center justify-center py-12">
          <Card className="w-full max-w-md border-2 p-12 text-center">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-success/10">
                <CheckCircle className="h-10 w-10 text-success" />
              </div>
            </div>
            <h2 className="mb-4 text-2xl font-bold">Already Paid</h2>
            <p className="text-muted-foreground">
              This payment request has already been completed.
            </p>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DemoHeader text="Complete your payment securely" />
      <main className="py-12">
        <div className="mx-auto max-w-6xl space-y-8 p-6">
          <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5 p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary">
                <Lock className="h-8 w-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Secure Payment Request</h2>
                <p className="text-muted-foreground">from {paymentRequest.buyerEmail}</p>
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
                    <Label htmlFor="payer-email" className="text-base font-semibold">Your Email</Label>
                    <Input
                      id="payer-email"
                      type="email"
                      placeholder="you@example.com"
                      value={payerEmail}
                      onChange={(e) => setPayerEmail(e.target.value)}
                      required
                      data-testid="input-payer-email"
                      className="mt-2 h-12"
                    />
                  </div>

                  <div>
                    <Label className="text-base font-semibold">Card Information</Label>
                    <div className="mt-2 rounded-lg border bg-background p-4" data-testid="stripe-card-element">
                      <CardElement
                        options={{
                          style: {
                            base: {
                              fontSize: '16px',
                              color: 'hsl(var(--foreground))',
                              '::placeholder': {
                                color: 'hsl(var(--muted-foreground))',
                              },
                            },
                            invalid: {
                              color: 'hsl(var(--destructive))',
                            },
                          },
                        }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Use test card: 4242 4242 4242 4242, any future expiry, any CVC
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="cardholder-name" className="text-base font-semibold">Cardholder Name</Label>
                    <Input
                      id="cardholder-name"
                      placeholder="Full name on card"
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value)}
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
                    className="h-14 w-full rounded-full text-xl"
                    disabled={isProcessing || !stripe}
                    data-testid="button-complete-payment"
                  >
                    {isProcessing ? (
                      <>
                        <Spinner size="sm" className="mr-2" />
                        Processing...
                      </>
                    ) : (
                      `Pay $${parseFloat(paymentRequest.total).toFixed(2)}`
                    )}
                  </Button>
                </form>
              </Card>
            </div>

            <div className="lg:col-span-2">
              <Card className="border-2 p-8">
                <h3 className="mb-6 text-2xl font-bold">Order Summary</h3>
                <div className="space-y-4">
                  {paymentRequest.items.map((item, index) => (
                    <div key={item.id} className="flex justify-between" data-testid={`item-${index}`}>
                      <span className="text-muted-foreground">
                        {item.name} x{item.quantity}
                      </span>
                      <span className="font-semibold">
                        ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <div className="border-t-2 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${parseFloat(paymentRequest.subtotal).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span>${parseFloat(paymentRequest.tax).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-t pt-3">
                      <span className="text-xl font-bold">Total</span>
                      <span className="text-2xl font-bold text-primary" data-testid="text-order-total">
                        ${parseFloat(paymentRequest.total).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function PayerCheckout() {
  return (
    <Elements stripe={stripePromise}>
      <PayerCheckoutContent />
    </Elements>
  );
}
