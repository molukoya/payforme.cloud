import { useState } from "react";
import { useLocation, Link } from "wouter";
import ProductGrid from "@/components/ProductGrid";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import sneakersImg from "@assets/generated_images/Demo_store_sneakers_product_66e442f1.png";
import headphonesImg from "@assets/generated_images/Demo_store_headphones_product_a6aa34ca.png";
import smartwatchImg from "@assets/generated_images/Demo_store_smartwatch_product_f8d515b1.png";
import backpackImg from "@assets/generated_images/Demo_store_backpack_product_13a644fb.png";

const mockProducts = [
  { id: 1, name: "Athletic Sneakers", price: 89.99, image: sneakersImg, category: "Footwear" },
  { id: 2, name: "Wireless Headphones", price: 149.99, image: headphonesImg, category: "Electronics" },
  { id: 3, name: "Smart Watch", price: 199.99, image: smartwatchImg, category: "Wearables" },
  { id: 4, name: "Laptop Backpack", price: 59.99, image: backpackImg, category: "Accessories" },
  { id: 5, name: "Running Shoes", price: 109.99, image: sneakersImg, category: "Footwear" },
  { id: 6, name: "Bluetooth Speaker", price: 79.99, image: headphonesImg, category: "Electronics" },
];

export default function DemoStore() {
  const [, navigate] = useLocation();
  const [cart, setCart] = useState<{ [key: number]: number }>({});

  const handleAddToCart = (productId: number) => {
    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }));
  };

  const cartItemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  return (
    <div className="min-h-screen bg-background">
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
            <Badge className="bg-accent">Demo Store</Badge>
            <span className="text-sm text-muted-foreground">
              Experience Payforme's third-party payment system
            </span>
          </div>
        </div>
      </div>

      <main className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <h1 className="text-4xl font-bold md:text-5xl">StyleFitAI</h1>
            <p className="mt-2 text-lg text-muted-foreground">Demo Store powered by Payforme</p>
          </div>
          <Button
            size="lg"
            onClick={() => navigate("/cart")}
            className="relative h-14 rounded-full bg-primary px-8 text-lg"
            data-testid="button-view-cart"
          >
            <ShoppingCart className="mr-2 h-5 w-5" />
            Cart
            {cartItemCount > 0 && (
              <Badge className="ml-2 bg-success" data-testid="badge-cart-count">
                {cartItemCount}
              </Badge>
            )}
          </Button>
        </div>

        <ProductGrid onAddToCart={handleAddToCart} />
      </main>
    </div>
  );
}
