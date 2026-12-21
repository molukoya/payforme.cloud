import { Logo } from "@/components/Logo";
import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import type React from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Shield, AlertCircle, CheckCircle, XCircle } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { DEMO_STORE_NAME } from "@/lib/demoStore";
import type { PaymentRequestWithItems } from "@shared/schema";

function PayerShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link href="/" aria-label="Payforme home">
            <Logo markClassName="h-8 w-8" wordmarkClassName="text-xl" className="gap-2" />
          </Link>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <Lock className="h-4 w-4" /> Secure payment
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10 md:py-14">{children}</main>
    </div>
  );
}

function StatusCard({ icon, tone, title, body }: { icon: React.ReactNode; tone: "success" | "destructive" | "muted"; title: string; body: string }) {
  const toneClass = tone === "success" ? "bg-success-tint text-success" : tone === "destructive" ? "bg-destructive-tint text-destructive" : "bg-muted text-muted-foreground";
  return (
    <div className="mx-auto max-w-md rounded-2xl border bg-card p-10 text-center">
      <div className={`mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl ${toneClass}`}>{icon}</div>
      <h1 className="mb-2 text-2xl">{title}</h1>
      <p className="text-muted-foreground">{body}</p>
    </div>
  );
}

const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY) : null;

function PayerCheckoutContent() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const stripe = useStripe();
  const elements = useElements();
  const [payerEmail, setPayerEmail] = useState("");
  const [cardholderName, setCardholderName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);
  const [confirmDecline, setConfirmDecline] = useState(false);

  // Fetch payment request
  const { data: paymentRequest, isLoading, error } = useQuery<PaymentRequestWithItems>({
    queryKey: ['/api/payment-requests', id],
  });

  const handleDecline = async () => {
    setIsDeclining(true);
    try {
      await apiRequest('POST', `/api/payment-requests/${id}/decline`, {});
      await queryClient.invalidateQueries({ queryKey: ['/api/payment-requests', id] });
      toast({ title: "Request declined", description: "We let the shopper know." });
    } catch (error: any) {
      toast({
        title: "Could not decline",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeclining(false);
    }
  };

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
        navigate(`/pay/${id}/thanks`);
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
      <PayerShell>
        <div className="mx-auto max-w-md rounded-2xl border bg-card p-10 text-center">
          <Spinner size="lg" className="mx-auto mb-4" />
          <p className="text-muted-foreground">Loading payment request…</p>
        </div>
      </PayerShell>
    );
  }

  if (error || !paymentRequest) {
    return (
      <PayerShell>
        <StatusCard
          icon={<AlertCircle className="h-7 w-7" />}
          tone="destructive"
          title="Payment request not found"
          body="This link may be wrong or the request was removed. Ask the shopper to send it again."
        />
      </PayerShell>
    );
  }

  if (paymentRequest.status === "paid") {
    return (
      <PayerShell>
        <StatusCard
          icon={<CheckCircle className="h-7 w-7" />}
          tone="success"
          title="Already paid"
          body="This request has been paid. Nothing more to do."
        />
      </PayerShell>
    );
  }

  if (paymentRequest.status === "cancelled") {
    return (
      <PayerShell>
        <StatusCard
          icon={<XCircle className="h-7 w-7" />}
          tone="muted"
          title="Request closed"
          body="This request was declined or cancelled, so it can no longer be paid."
        />
      </PayerShell>
    );
  }

  const total = parseFloat(paymentRequest.total).toFixed(2);
  const itemCount = paymentRequest.items.reduce((n, item) => n + item.quantity, 0);
  const storeName = paymentRequest.merchantId ? "the store" : DEMO_STORE_NAME;
  const shopper = paymentRequest.buyerName || paymentRequest.buyerEmail;
  const shopperFirst = paymentRequest.buyerName ? paymentRequest.buyerName.split(" ")[0] : "The shopper";
  const shipping = paymentRequest.shipping != null ? parseFloat(paymentRequest.shipping) : null;
  const addr = paymentRequest.shippingAddress;

  return (
    <PayerShell>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-[0_20px_40px_-20px_hsl(var(--foreground)/0.15)]">
        <div className="gradient-primary flex items-center gap-4 px-6 py-5 text-white">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/20 text-xl font-bold uppercase">
            {shopper.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-sm opacity-90">
              <span className="break-all">{shopper}</span> asked you to pay for
            </p>
            <p className="font-serif text-[22px] font-bold leading-tight sm:text-[26px]" data-testid="text-payer-headline">
              {itemCount} {itemCount === 1 ? "item" : "items"} from {storeName} · ${total}
            </p>
          </div>
        </div>
        {paymentRequest.payerNote && (
          <div className="mx-6 mt-5 rounded-xl bg-primary-tint px-4 py-3 text-[15px]" data-testid="text-payer-note">
            <span className="block text-xs font-bold text-primary-dark">{shopperFirst}’s note</span>
            {paymentRequest.payerNote}
          </div>
        )}
        <div className="grid md:grid-cols-[1fr_1.1fr]">
          <div className="border-b p-6 md:border-b-0 md:border-r">
            <h2 className="mb-4 text-lg">Order</h2>
            <ul className="divide-y">
              {paymentRequest.items.map((item, index) => {
                const m = item.name.match(/^(.*) \(([^()]*)\)$/);
                const name = m ? m[1] : item.name;
                const variant = m ? m[2].replace(", ", " · ") : "";
                return (
                  <li key={item.id} className="flex items-center gap-3 py-3" data-testid={`item-${index}`}>
                    {item.image ? (
                      <img src={item.image} alt="" className="h-12 w-12 shrink-0 rounded-[10px] border object-cover" />
                    ) : (
                      <div className="h-12 w-12 shrink-0 rounded-[10px] border bg-muted" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{name}</p>
                      <p className="text-[13px] text-muted-foreground">
                        {variant ? `${variant} · ` : ""}Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-semibold">${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${parseFloat(paymentRequest.subtotal).toFixed(2)}</span>
              </div>
              {shipping !== null && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>${parseFloat(paymentRequest.tax).toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t pt-3 text-lg font-bold">
                <span>Total</span>
                <span data-testid="text-order-total">${total}</span>
              </div>
            </div>
            {addr && (
              <p className="mt-4 rounded-[10px] bg-surface px-3 py-2.5 text-[13px] text-muted-foreground">
                Ships to <b className="text-foreground">{addr.name}, {addr.city}, {addr.region}</b>
              </p>
            )}
            <p className="mt-2 rounded-[10px] bg-surface px-3 py-2.5 text-[13px] text-muted-foreground">
              Sold by <b className="text-foreground">{storeName}</b>
              {!paymentRequest.merchantId && " · 30-day returns"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            <h2 className="text-lg">Pay ${total}</h2>
            <div>
              <Label htmlFor="payer-email">Your email, for the receipt</Label>
              <Input
                id="payer-email"
                type="email"
                placeholder="you@example.com"
                value={payerEmail}
                onChange={(e) => setPayerEmail(e.target.value)}
                required
                data-testid="input-payer-email"
                className="mt-2 h-11"
              />
            </div>

            <div>
              <Label>Card details</Label>
              <div className="mt-2 rounded-md border bg-background px-3 py-3.5" data-testid="stripe-card-element">
                <CardElement
                  options={{
                    style: {
                      base: { fontSize: "16px", color: "#111118", "::placeholder": { color: "#a1a1aa" } },
                      invalid: { color: "#dc2626" },
                    },
                  }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Demo: use 4242 4242 4242 4242, any future date, any CVC.</p>
            </div>

            <div>
              <Label htmlFor="cardholder-name">Name on card</Label>
              <Input
                id="cardholder-name"
                placeholder="Full name"
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value)}
                required
                data-testid="input-cardholder-name"
                className="mt-2 h-11"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="h-12 w-full rounded-[10px] text-base"
              disabled={isProcessing || isDeclining || !stripe}
              data-testid="button-complete-payment"
            >
              {isProcessing ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Processing…
                </>
              ) : (
                `Pay $${total}`
              )}
            </Button>

            {confirmDecline ? (
              <div className="rounded-[10px] border bg-surface p-4 text-center text-sm">
                <p className="mb-3">Decline this request? We’ll email the shopper.</p>
                <div className="flex justify-center gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setConfirmDecline(false)} disabled={isDeclining}>
                    Keep it
                  </Button>
                  <Button type="button" variant="destructive" size="sm" onClick={handleDecline} disabled={isDeclining} data-testid="button-confirm-decline">
                    {isDeclining ? "Declining…" : "Yes, decline"}
                  </Button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDecline(true)}
                disabled={isProcessing}
                className="block w-full text-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground disabled:opacity-50"
                data-testid="button-decline-request"
              >
                Decline this request
              </button>
            )}

            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Shield className="h-3.5 w-3.5" /> Card handled by a secure payment provider. The store never sees your card.
            </p>
          </form>
        </div>
      </div>
    </PayerShell>
  );
}

export default function PayerCheckout() {
  return (
    <Elements stripe={stripePromise}>
      <PayerCheckoutContent />
    </Elements>
  );
}
