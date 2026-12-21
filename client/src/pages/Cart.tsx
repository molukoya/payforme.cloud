import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import CheckoutContent from "@/components/CheckoutContent";
import DemoBar from "@/components/DemoBar";
import { Button } from "@/components/ui/button";
import { DEMO_STORE_NAME, cartItems, loadDemoCart, saveDemoCart, type DemoCart } from "@/lib/demoStore";
import type { PaymentRequestWithItems } from "@shared/schema";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export default function Cart() {
  const [, navigate] = useLocation();
  const [cart, setCart] = useState<DemoCart>(() => loadDemoCart());

  useEffect(() => saveDemoCart(cart), [cart]);

  const items = cartItems(cart);

  const handleUpdateQuantity = (id: number, quantity: number) => {
    setCart((prev) => ({ ...prev, [id]: quantity }));
  };

  const handleRemoveItem = (id: number) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handlePayformeCheckout = (paymentRequest: PaymentRequestWithItems) => {
    sessionStorage.setItem("lastPaymentRequest", JSON.stringify(paymentRequest));
    setCart({});
    navigate("/payment-sent");
  };

  const handleStripeCheckout = () => {
    setCart({});
    navigate("/payment-success");
  };

  return (
    <div className="min-h-screen bg-surface">
      <DemoBar backHref="/demo-store" backLabel={`Back to ${DEMO_STORE_NAME}`} note="Checkout with Payforme as a payment option" />

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <h1 className="mb-8 text-3xl">Checkout</h1>
        {items.length === 0 ? (
          <div className="rounded-2xl border bg-card p-12 text-center">
            <h2 className="mb-2 text-2xl">Your cart is empty</h2>
            <p className="mb-6 text-muted-foreground">Add a few items from the demo store to try the flow.</p>
            <Link href="/demo-store">
              <Button className="h-11 rounded-[10px] px-5" data-testid="button-go-to-store">Go to the store</Button>
            </Link>
          </div>
        ) : (
          <Elements stripe={stripePromise}>
            <CheckoutContent
              items={items}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onPayformeCheckout={handlePayformeCheckout}
              onStripeCheckout={handleStripeCheckout}
            />
          </Elements>
        )}
      </main>
    </div>
  );
}
