import { Button } from "@/components/ui/button";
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
    <div className="group overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg" data-testid={`card-product-${id}`}>
      <div className="aspect-square overflow-hidden bg-muted">
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
          data-testid={`img-product-${id}`}
        />
      </div>
      <div className="p-5">
        <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-subtle">{category}</div>
        <h3 className="mb-4 text-lg font-bold" data-testid={`text-product-name-${id}`}>
          {name}
        </h3>
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold" data-testid={`text-price-${id}`}>
            ${price.toFixed(2)}
          </span>
          <Button
            onClick={() => onAddToCart(id)}
            variant="outline"
            className="h-10 rounded-[10px] px-3"
            aria-label={`Add ${name} to cart`}
            data-testid={`button-add-to-cart-${id}`}
          >
            <Plus className="mr-1 h-4 w-4" /> Add
          </Button>
        </div>
      </div>
    </div>
  );
}
