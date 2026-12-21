import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ShoppingCart } from "lucide-react";
import ProductGrid from "@/components/ProductGrid";
import DemoBar from "@/components/DemoBar";
import { Button } from "@/components/ui/button";
import { DEMO_STORE_NAME, loadDemoCart, saveDemoCart, type DemoCart } from "@/lib/demoStore";

export default function DemoStore() {
  const [, navigate] = useLocation();
  const [cart, setCart] = useState<DemoCart>(() => loadDemoCart());

  useEffect(() => saveDemoCart(cart), [cart]);

  const handleAddToCart = (productId: number) => {
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
  };

  const cartItemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  return (
    <div className="min-h-screen bg-background">
      <DemoBar backHref="/" backLabel="Payforme home" note="A sample store with Payforme at checkout" />

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-14">
        <div className="mb-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl sm:text-4xl">{DEMO_STORE_NAME}</h1>
            <p className="mt-2 text-muted-foreground">Add a few items, then check out with “Send to payer”.</p>
          </div>
          <Button size="lg" onClick={() => navigate("/cart")} className="h-12 rounded-[10px] px-5" data-testid="button-view-cart">
            <ShoppingCart className="mr-2 h-5 w-5" />
            Cart
            {cartItemCount > 0 && (
              <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-primary-dark" data-testid="badge-cart-count">
                {cartItemCount}
              </span>
            )}
          </Button>
        </div>

        <ProductGrid onAddToCart={handleAddToCart} />
      </main>
    </div>
  );
}
