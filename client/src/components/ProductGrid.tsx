import ProductCard from "./ProductCard";
import { useToast } from "@/hooks/use-toast";
import { demoProducts } from "@/lib/demoStore";

interface ProductGridProps {
  onAddToCart: (productId: number) => void;
}

export default function ProductGrid({ onAddToCart }: ProductGridProps) {
  const { toast } = useToast();

  const handleAddToCart = (productId: number) => {
    onAddToCart(productId);
    const product = demoProducts.find((p) => p.id === productId);
    toast({
      title: "Added to cart",
      description: `${product?.name} is in your cart.`,
    });
  };

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {demoProducts.map((product) => (
        <ProductCard key={product.id} {...product} onAddToCart={handleAddToCart} />
      ))}
    </div>
  );
}
