import { useState } from "react";
import ProductCard from "./ProductCard";
import { useToast } from "@/hooks/use-toast";
import sneakersImg from "@assets/generated_images/Demo_store_sneakers_product_66e442f1.png";
import headphonesImg from "@assets/generated_images/Demo_store_headphones_product_a6aa34ca.png";
import smartwatchImg from "@assets/generated_images/Demo_store_smartwatch_product_f8d515b1.png";
import backpackImg from "@assets/generated_images/Demo_store_backpack_product_13a644fb.png";

// TODO: remove mock functionality
const mockProducts = [
  { id: 1, name: "Athletic Sneakers", price: 89.99, image: sneakersImg, category: "Footwear" },
  { id: 2, name: "Wireless Headphones", price: 149.99, image: headphonesImg, category: "Electronics" },
  { id: 3, name: "Smart Watch", price: 199.99, image: smartwatchImg, category: "Wearables" },
  { id: 4, name: "Laptop Backpack", price: 59.99, image: backpackImg, category: "Accessories" },
  { id: 5, name: "Running Shoes", price: 109.99, image: sneakersImg, category: "Footwear" },
  { id: 6, name: "Bluetooth Speaker", price: 79.99, image: headphonesImg, category: "Electronics" },
];

interface ProductGridProps {
  onAddToCart: (productId: number) => void;
}

export default function ProductGrid({ onAddToCart }: ProductGridProps) {
  const { toast } = useToast();

  const handleAddToCart = (productId: number) => {
    onAddToCart(productId);
    const product = mockProducts.find(p => p.id === productId);
    toast({
      title: "Added to cart",
      description: `${product?.name} has been added to your cart.`,
    });
  };

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {mockProducts.map((product) => (
        <ProductCard
          key={product.id}
          id={product.id}
          name={product.name}
          price={product.price}
          image={product.image}
          category={product.category}
          onAddToCart={handleAddToCart}
        />
      ))}
    </div>
  );
}
