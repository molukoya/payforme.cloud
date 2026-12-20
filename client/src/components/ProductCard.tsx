import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus } from "lucide-react";

interface ProductCardProps {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  onAddToCart: (id: number) => void;
}

export default function ProductCard({ id, name, price, image, category, onAddToCart }: ProductCardProps) {
  return (
    <Card className="group overflow-hidden border-2 transition-all hover:border-primary hover-elevate" data-testid={`card-product-${id}`}>
      <div className="aspect-square overflow-hidden bg-muted/30">
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          data-testid={`img-product-${id}`}
        />
      </div>
      <div className="p-6">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{category}</div>
        <h3 className="mb-3 text-xl font-bold" data-testid={`text-product-name-${id}`}>
          {name}
        </h3>
        <div className="flex items-center justify-between">
          <span className="text-3xl font-bold text-gradient-primary" data-testid={`text-price-${id}`}>
            ${price.toFixed(2)}
          </span>
          <Button
            onClick={() => onAddToCart(id)}
            className="gradient-accent h-11 w-11 rounded-full p-0"
            data-testid={`button-add-to-cart-${id}`}
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
