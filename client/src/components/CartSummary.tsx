import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Minus, Plus, Trash2, ArrowRight, ShoppingCart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface CartSummaryProps {
  items: CartItem[];
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemoveItem: (id: number) => void;
  onCheckout: () => void;
}

export default function CartSummary({ items, onUpdateQuantity, onRemoveItem, onCheckout }: CartSummaryProps) {
  const { toast } = useToast();
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleStripeCheckout = () => {
    toast({
      title: "Demo Mode",
      description: "In production, this would process payment via Stripe. Try Payforme above to see third-party payment in action!",
      duration: 5000,
    });
  };

  if (items.length === 0) {
    return (
      <Card className="border-2 p-16 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted/50">
          <ShoppingCart className="h-10 w-10 text-muted-foreground" />
        </div>
        <p className="text-xl text-muted-foreground">Your cart is empty</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {items.map((item) => (
          <Card key={item.id} className="border-2 p-6" data-testid={`card-cart-item-${item.id}`}>
            <div className="flex gap-6">
              <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-muted">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex items-start justify-between">
                  <h3 className="text-lg font-bold" data-testid={`text-item-name-${item.id}`}>
                    {item.name}
                  </h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemoveItem(item.id)}
                    className="h-8 w-8 text-destructive"
                    data-testid={`button-remove-${item.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      data-testid={`button-decrease-${item.id}`}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center font-semibold" data-testid={`text-quantity-${item.id}`}>
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      data-testid={`button-increase-${item.id}`}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <span className="text-xl font-bold text-gradient-primary" data-testid={`text-item-total-${item.id}`}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 p-8">
        <div className="space-y-4">
          <div className="flex justify-between text-lg">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-semibold" data-testid="text-subtotal">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg">
            <span className="text-muted-foreground">Tax (8%)</span>
            <span className="font-semibold" data-testid="text-tax">${tax.toFixed(2)}</span>
          </div>
          <div className="border-t-2 pt-4">
            <div className="flex justify-between">
              <span className="text-2xl font-bold">Total</span>
              <span className="text-3xl font-bold text-gradient-primary" data-testid="text-total">
                ${total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-8 space-y-4">
          <p className="text-center text-sm font-semibold text-muted-foreground">Choose your payment method</p>
          <div className="grid gap-3">
            <Button
              onClick={onCheckout}
              size="lg"
              className="h-14 w-full rounded-full bg-primary text-lg"
              data-testid="button-payforme-checkout"
            >
              Pay using Payforme <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              onClick={handleStripeCheckout}
              variant="outline"
              size="lg"
              className="h-14 w-full rounded-full border-2 text-lg"
              data-testid="button-stripe-checkout"
            >
              Pay with Card (Stripe)
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
