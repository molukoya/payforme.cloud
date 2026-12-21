import { useSyncExternalStore } from "react";

/**
 * StyleFit: a sample store that shows Payforme at checkout.
 * Catalog, bag and "my orders" all live in the browser; only payment requests go to the server.
 */

export const DEMO_STORE_NAME = "StyleFit";
export const STORE_BASE = "/demo-store";
export const TAX_RATE = 0.08;
export const FREE_SHIPPING_MIN = 75;

export type CategorySlug = "shoes" | "audio" | "watches" | "bags" | "fitness" | "accessories";

export const categories: { slug: CategorySlug; name: string; image: string }[] = [
  { slug: "shoes", name: "Shoes", image: "/store/airstride-running-shoes.jpg" },
  { slug: "audio", name: "Audio", image: "/store/pulse-anc-headphones.jpg" },
  { slug: "watches", name: "Watches", image: "/store/tempo-fit-smart-watch.jpg" },
  { slug: "bags", name: "Bags", image: "/store/commuter-laptop-backpack.jpg" },
  { slug: "fitness", name: "Fitness", image: "/store/flow-yoga-mat.jpg" },
  { slug: "accessories", name: "Accessories", image: "/store/lumo-rimless-sunglasses.jpg" },
];

export interface ProductColor {
  name: string;
  hex: string;
}

export interface DemoProduct {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: CategorySlug;
  price: number;
  compareAt?: number;
  rating: number;
  reviews: number;
  badge?: "new" | "sale";
  image: string;
  colors: ProductColor[];
  sizes?: string[];
  soldOutSizes?: string[];
  description: string;
  details: string[];
}

export const demoProducts: DemoProduct[] = [
  {
    id: 1, slug: "airstride-running-shoes", name: "AirStride Running Shoes", brand: "StyleFit Run", category: "shoes",
    price: 109.99, compareAt: 129.99, rating: 4.8, reviews: 214, badge: "sale", image: "/store/airstride-running-shoes.jpg",
    colors: [{ name: "Violet / White", hex: "#7c3bed" }, { name: "Black", hex: "#111118" }, { name: "Cloud White", hex: "#ffffff" }],
    sizes: ["7", "8", "9", "10", "11", "12"], soldOutSizes: ["11"],
    description: "A light, springy daily trainer with a breathable knit upper and a cushioned air sole that stays comfortable from the first mile to the last.",
    details: ["Breathable engineered knit upper", "Air-cushioned midsole", "Grippy rubber outsole", "Weight: 9.2 oz (US 9)"],
  },
  {
    id: 2, slug: "pulse-anc-headphones", name: "Pulse ANC Wireless Headphones", brand: "Sonora", category: "audio",
    price: 149.99, compareAt: 179.99, rating: 4.6, reviews: 532, badge: "sale", image: "/store/pulse-anc-headphones.jpg",
    colors: [{ name: "Matte Black", hex: "#111118" }, { name: "Silver", hex: "#e4e4e7" }],
    description: "Over-ear headphones with active noise cancelling, soft memory-foam cushions and up to 40 hours of battery on one charge.",
    details: ["Active noise cancelling", "40-hour battery, USB-C fast charge", "Bluetooth 5.3 with multipoint", "Foldable, with travel case"],
  },
  {
    id: 3, slug: "tempo-fit-smart-watch", name: "Tempo Fit Smart Watch", brand: "Tempo", category: "watches",
    price: 199.99, rating: 4.7, reviews: 98, badge: "new", image: "/store/tempo-fit-smart-watch.jpg",
    colors: [{ name: "Midnight", hex: "#111118" }, { name: "Rose", hex: "#e92063" }, { name: "Lagoon", hex: "#06a3b7" }],
    description: "Track workouts, heart rate, sleep and steps on a bright always-on display. Water resistant to 50 m and up to 7 days per charge.",
    details: ["1.8\" always-on display", "Heart rate, SpO2 and sleep tracking", "Built-in GPS", "Water resistant to 50 m"],
  },
  {
    id: 4, slug: "commuter-laptop-backpack", name: "Commuter Laptop Backpack 22L", brand: "Carrygo", category: "bags",
    price: 59.99, compareAt: 74.99, rating: 4.5, reviews: 176, badge: "sale", image: "/store/commuter-laptop-backpack.jpg",
    colors: [{ name: "Graphite", hex: "#52525b" }, { name: "Black", hex: "#111118" }],
    description: "A clean, water-resistant everyday pack with a padded sleeve for laptops up to 16\", quick-grab pockets and a luggage strap.",
    details: ["Fits laptops up to 16\"", "Water-resistant shell", "Hidden back pocket", "Luggage pass-through strap"],
  },
  {
    id: 5, slug: "echo-wireless-earbuds", name: "Echo Wireless Earbuds", brand: "Sonora", category: "audio",
    price: 79.99, rating: 4.4, reviews: 311, badge: "new", image: "/store/echo-wireless-earbuds.jpg",
    colors: [{ name: "Black", hex: "#111118" }],
    description: "Pocket-size earbuds with punchy sound, a secure fit for workouts and a slim charging case that adds 24 hours of play.",
    details: ["8 h playback, 32 h with case", "Sweat and splash resistant (IPX5)", "Touch controls", "Three ear-tip sizes"],
  },
  {
    id: 6, slug: "roam-portable-speaker", name: "Roam Portable Speaker", brand: "Sonora", category: "audio",
    price: 69.99, rating: 4.5, reviews: 143, image: "/store/roam-portable-speaker.jpg",
    colors: [{ name: "Chalk", hex: "#f4f4f5" }, { name: "Black", hex: "#111118" }],
    description: "A wide, room-filling Bluetooth speaker for the desk or the picnic blanket, with 16 hours of battery.",
    details: ["Stereo drivers with passive bass", "16-hour battery", "Pair two for stereo", "Built-in mic for calls"],
  },
  {
    id: 7, slug: "splash-shower-speaker", name: "Splash Shower Speaker", brand: "Sonora", category: "audio",
    price: 24.99, rating: 4.2, reviews: 88, image: "/store/splash-shower-speaker.jpg",
    colors: [{ name: "Pink", hex: "#e92063" }, { name: "Teal", hex: "#06a3b7" }],
    description: "A waterproof mini speaker with a suction cup, made for shower playlists and poolside calls.",
    details: ["Waterproof (IPX7)", "Strong suction cup", "6-hour battery", "Answer calls with one tap"],
  },
  {
    id: 8, slug: "lumo-rimless-sunglasses", name: "Lumo Rimless Sunglasses", brand: "Lumo", category: "accessories",
    price: 39.99, rating: 4.4, reviews: 61, image: "/store/lumo-rimless-sunglasses.jpg",
    colors: [{ name: "Black / Gold", hex: "#111118" }],
    description: "Light rimless frames with dark polarized lenses and slim gold-tone arms.",
    details: ["Polarized lenses", "UV400 protection", "Includes soft pouch", "Frame width 140 mm"],
  },
  {
    id: 9, slug: "round-tint-sunglasses", name: "Round Tint Sunglasses", brand: "Lumo", category: "accessories",
    price: 34.99, rating: 4.3, reviews: 37, image: "/store/round-tint-sunglasses.jpg",
    colors: [{ name: "Sunset", hex: "#d97706" }, { name: "Ocean", hex: "#06a3b7" }],
    description: "Retro round frames with tinted lenses in two summer colours.",
    details: ["Tinted lenses", "UV400 protection", "Metal frame", "Frame width 136 mm"],
  },
  {
    id: 10, slug: "hydra-steel-bottle", name: "Hydra Steel Bottle 750 ml", brand: "Hydra", category: "fitness",
    price: 24.99, rating: 4.9, reviews: 402, badge: "new", image: "/store/hydra-steel-bottle.jpg",
    colors: [{ name: "White", hex: "#ffffff" }, { name: "Black", hex: "#111118" }],
    description: "Double-wall insulated steel that keeps drinks cold for 24 hours or hot for 12, with a leak-proof cap.",
    details: ["750 ml / 25 oz", "Cold 24 h, hot 12 h", "Leak-proof loop cap", "BPA free"],
  },
  {
    id: 11, slug: "flow-yoga-mat", name: "Flow Yoga Mat 6 mm", brand: "StyleFit Move", category: "fitness",
    price: 44.99, rating: 4.6, reviews: 129, image: "/store/flow-yoga-mat.jpg",
    colors: [{ name: "Lavender", hex: "#c4b5fd" }, { name: "Charcoal", hex: "#52525b" }],
    description: "A cushioned, non-slip mat for yoga, stretching and home workouts. Rolls up light with a carry strap.",
    details: ["6 mm cushioning", "Non-slip texture on both sides", "183 x 61 cm", "Carry strap included"],
  },
  {
    id: 12, slug: "grip-dumbbell-pair", name: "Grip Dumbbell Pair 2 kg", brand: "StyleFit Move", category: "fitness",
    price: 29.99, compareAt: 34.99, rating: 4.7, reviews: 75, badge: "sale", image: "/store/grip-dumbbell-pair.jpg",
    colors: [{ name: "Blush", hex: "#f9a8d4" }, { name: "Violet", hex: "#7c3bed" }],
    description: "Two soft-touch hex dumbbells that won't roll away, for toning, pilates and warm-ups.",
    details: ["Pair of 2 kg (4.4 lb)", "Soft-touch neoprene coat", "Hex shape stops rolling", "Easy-to-read weight label"],
  },
];

export const bestSellers = [1, 2, 3, 4, 5, 10, 11, 12];

export function productBySlug(slug: string) {
  return demoProducts.find((p) => p.slug === slug);
}

export function productById(id: number) {
  return demoProducts.find((p) => p.id === id);
}

export const money = (n: number) => `$${n.toFixed(2)}`;

/* ---------------- Bag ---------------- */

export interface BagLine {
  key: string;
  productId: number;
  color: string;
  size?: string;
  quantity: number;
}

export interface BagItem extends BagLine {
  product: DemoProduct;
  lineTotal: number;
}

const BAG_KEY = "stylefit-bag";
let bag: BagLine[] = read<BagLine[]>(BAG_KEY, []);
let bagOpen = false;
const listeners = new Set<() => void>();

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode); the bag then lives only in memory.
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function setBag(next: BagLine[]) {
  bag = next;
  write(BAG_KEY, bag);
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

if (typeof window !== "undefined") {
  // Keep tabs in sync (e.g. the payer page opened in a second tab).
  window.addEventListener("storage", (e) => {
    if (e.key === BAG_KEY) {
      bag = read<BagLine[]>(BAG_KEY, []);
      emit();
    }
  });
}

export function addToBag(productId: number, color: string, size: string | undefined, quantity = 1) {
  const key = `${productId}|${color}|${size ?? ""}`;
  const existing = bag.find((l) => l.key === key);
  setBag(
    existing
      ? bag.map((l) => (l.key === key ? { ...l, quantity: l.quantity + quantity } : l))
      : [...bag, { key, productId, color, size, quantity }],
  );
  setBagOpen(true);
}

export function setLineQuantity(key: string, quantity: number) {
  setBag(quantity <= 0 ? bag.filter((l) => l.key !== key) : bag.map((l) => (l.key === key ? { ...l, quantity } : l)));
}

export function removeLine(key: string) {
  setBag(bag.filter((l) => l.key !== key));
}

export function clearBag() {
  setBag([]);
}

export function setBagOpen(open: boolean) {
  bagOpen = open;
  emit();
}

export function useBag() {
  const lines = useSyncExternalStore(subscribe, () => bag);
  const open = useSyncExternalStore(subscribe, () => bagOpen);
  const items: BagItem[] = lines.flatMap((l) => {
    const product = productById(l.productId);
    return product ? [{ ...l, product, lineTotal: product.price * l.quantity }] : [];
  });
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = items.reduce((n, i) => n + i.lineTotal, 0);
  return { items, count, subtotal, open };
}

/* ---------------- Shipping ---------------- */

export interface ShippingOption {
  id: "standard" | "express";
  label: string;
  eta: string;
  cost: (subtotal: number) => number;
}

export const shippingOptions: ShippingOption[] = [
  { id: "standard", label: "Standard", eta: "3–5 business days", cost: (s) => (s >= FREE_SHIPPING_MIN ? 0 : 5.99) },
  { id: "express", label: "Express", eta: "1–2 business days", cost: () => 12 },
];

/* ---------------- My orders (this browser) ---------------- */

export interface LocalOrder {
  id: string; // payment request id, or "card-<n>" for a card order
  orderNumber: string;
  createdAt: string;
  payerName?: string;
  /** Card orders are not stored on the server, so their details live here. */
  snapshot?: {
    buyerName: string;
    buyerEmail: string;
    items: { name: string; variant: string; price: number; quantity: number; image: string }[];
    subtotal: number;
    shipping: number;
    tax: number;
    total: number;
    shippingMethod: string;
    address: string;
  };
}

const ORDERS_KEY = "stylefit-orders";

export function loadOrders(): LocalOrder[] {
  return read<LocalOrder[]>(ORDERS_KEY, []);
}

export function saveOrder(order: LocalOrder) {
  write(ORDERS_KEY, [order, ...loadOrders().filter((o) => o.id !== order.id)].slice(0, 30));
}

export function findOrder(id: string) {
  return loadOrders().find((o) => o.id === id);
}
