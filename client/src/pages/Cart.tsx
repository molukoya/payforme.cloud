import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CheckoutContent from "@/components/CheckoutContent";
import { ArrowLeft } from "lucide-react";
import sneakersImg from "@assets/generated_images/Demo_store_sneakers_product_66e442f1.png";
import headphonesImg from "@assets/generated_images/Demo_store_headphones_product_a6aa34ca.png";
import smartwatchImg from "@assets/generated_images/Demo_store_smartwatch_product_f8d515b1.png";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import type { PaymentRequestWithItems } from "@shared/schema";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export default function Cart() {
  const [, navigate] = useLocation();
  const [items, setItems] = useState([
    { id: 1, name: "Athletic Sneakers", price: 89.99, quantity: 1, image: sneakersImg },
    { id: 2, name: "Wireless Headphones", price: 149.99, quantity: 2, image: headphonesImg },
    { id: 3, name: "Smart Watch", price: 199.99, quantity: 1, image: smartwatchImg },
  ]);

  const handleUpdateQuantity = (id: number, quantity: number) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity } : item)));
  };

  const handleRemoveItem = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePayformeCheckout = (paymentRequest: PaymentRequestWithItems) => {
    sessionStorage.setItem('lastPaymentRequest', JSON.stringify(paymentRequest));
    navigate("/payment-sent");
  };

  const handleStripeCheckout = () => {
    navigate("/payment-success");
  };

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="fixed top-4 left-4 z-50">
        <Link href="/demo-store">
          <Button 
            size="icon" 
            variant="outline" 
            className="h-12 w-12 rounded-full shadow-lg bg-background/95 backdrop-blur"
            data-testid="button-back-store"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
      </div>

      <div className="border-b-2 border-accent/20 bg-gradient-to-r from-accent/10 to-accent/5 py-3 pt-6">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <Badge className="bg-accent">Demo Checkout</Badge>
            <span className="text-sm text-muted-foreground">
              Experience Payforme's payment options
            </span>
          </div>
        </div>
      </div>

      <main className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold">Checkout</h1>
        <Elements stripe={stripePromise}>
          <CheckoutContent
            items={items}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onPayformeCheckout={handlePayformeCheckout}
            onStripeCheckout={handleStripeCheckout}
          />
        </Elements>
      </main>
    </div>
  );
}
