import sneakersImg from "@assets/generated_images/Demo_store_sneakers_product_66e442f1.png";
import headphonesImg from "@assets/generated_images/Demo_store_headphones_product_a6aa34ca.png";
import smartwatchImg from "@assets/generated_images/Demo_store_smartwatch_product_f8d515b1.png";
import backpackImg from "@assets/generated_images/Demo_store_backpack_product_13a644fb.png";

export const DEMO_STORE_NAME = "StyleFit";

export interface DemoProduct {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
}

export const demoProducts: DemoProduct[] = [
  { id: 1, name: "Running Shoes", price: 109.99, image: sneakersImg, category: "Footwear" },
  { id: 2, name: "Wireless Headphones", price: 149.99, image: headphonesImg, category: "Audio" },
  { id: 3, name: "Smart Watch", price: 199.99, image: smartwatchImg, category: "Wearables" },
  { id: 4, name: "Laptop Backpack", price: 59.99, image: backpackImg, category: "Bags" },
];

export type DemoCart = Record<number, number>;

const CART_KEY = "payforme-demo-cart";

export function loadDemoCart(): DemoCart {
  try {
    const raw = sessionStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as DemoCart) : {};
  } catch {
    return {};
  }
}

export function saveDemoCart(cart: DemoCart) {
  try {
    sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // Storage can be unavailable (private mode); the cart then lives only in memory.
  }
}

export function cartItems(cart: DemoCart) {
  return demoProducts
    .filter((p) => (cart[p.id] || 0) > 0)
    .map((p) => ({ id: p.id, name: p.name, price: p.price, image: p.image, quantity: cart[p.id] }));
}
