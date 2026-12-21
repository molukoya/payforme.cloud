import { useState, type ReactNode, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { Search, ShoppingBag, User, Menu, Lock, Minus, Plus, Truck } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { LogoMark } from "@/components/Logo";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  STORE_BASE,
  FREE_SHIPPING_MIN,
  categories,
  money,
  removeLine,
  setBagOpen,
  setLineQuantity,
  useBag,
} from "@/lib/demoStore";

export function StoreWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-serif text-[26px] font-bold leading-none tracking-tight ${className}`}>
      Style<span className="text-primary">Fit</span>
    </span>
  );
}

export function PayformeBadge({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold ${light ? "text-white" : "text-foreground"} ${className}`}>
      <LogoMark className="h-[18px] w-[18px] rounded-[5px]" />
      Payforme
    </span>
  );
}

function DemoStrip() {
  return (
    <div className="bg-foreground px-3 py-2 text-center text-[12.5px] leading-snug text-white">
      <span className="gradient-primary mr-2 rounded-full px-2 py-0.5 text-[11px] font-bold">DEMO</span>
      StyleFit is a sample store. Nothing ships and no real card is charged.{" "}
      <Link href="/" className="whitespace-nowrap font-semibold underline underline-offset-2">
        Back to Payforme
      </Link>
    </div>
  );
}

const navLinks = [
  { href: `${STORE_BASE}/c/new`, label: "New in" },
  ...categories.map((c) => ({ href: `${STORE_BASE}/c/${c.slug}`, label: c.name })),
];

function StoreHeader() {
  const [location, navigate] = useLocation();
  const { count } = useBag();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`${STORE_BASE}/c/all?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-[60px] max-w-7xl items-center gap-4 px-4 sm:px-8 lg:h-[68px] lg:gap-9">
        <button className="-ml-1 p-1 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu" data-testid="button-store-menu">
          <Menu className="h-6 w-6" />
        </button>
        <Link href={STORE_BASE} aria-label="StyleFit home" data-testid="link-store-home">
          <StoreWordmark />
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground lg:flex">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className={`hover:text-foreground ${location === l.href ? "text-foreground" : ""}`}>
              {l.label}
            </Link>
          ))}
          <Link href={`${STORE_BASE}/c/sale`} className="font-semibold text-brand-pink">
            Sale
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-4 sm:gap-5">
          <form onSubmit={submit} className="hidden items-center gap-2 rounded-full border bg-surface px-3.5 py-2 xl:flex">
            <Search className="h-4 w-4 text-subtle" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="w-44 bg-transparent text-sm outline-none placeholder:text-subtle"
              data-testid="input-store-search"
            />
          </form>
          <button className="xl:hidden" onClick={() => setSearchOpen((v) => !v)} aria-label="Search">
            <Search className="h-[22px] w-[22px]" />
          </button>
          <Link href={`${STORE_BASE}/orders`} aria-label="My orders" className="hidden sm:block" data-testid="link-my-orders">
            <User className="h-[22px] w-[22px]" />
          </Link>
          <button onClick={() => setBagOpen(true)} className="relative" aria-label={`Bag, ${count} items`} data-testid="button-open-bag">
            <ShoppingBag className="h-[22px] w-[22px]" />
            {count > 0 && (
              <span className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[10.5px] font-bold text-white" data-testid="badge-bag-count">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
      {searchOpen && (
        <form onSubmit={submit} className="border-t px-4 py-3 xl:hidden">
          <div className="mx-auto flex max-w-7xl items-center gap-2 rounded-full border bg-surface px-4 py-2.5">
            <Search className="h-4 w-4 text-subtle" />
            <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="flex-1 bg-transparent text-base outline-none" />
          </div>
        </form>
      )}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-[85%] max-w-sm p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Store categories</SheetDescription>
          <div className="border-b px-5 py-4">
            <StoreWordmark />
          </div>
          <nav className="flex flex-col px-2 py-2 text-base font-medium">
            {[...navLinks, { href: `${STORE_BASE}/c/sale`, label: "Sale" }, { href: `${STORE_BASE}/orders`, label: "My orders" }].map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className={`rounded-lg px-3 py-3 hover:bg-muted ${l.label === "Sale" ? "text-brand-pink" : ""}`}>
                {l.label}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}

function StoreFooter() {
  const col = (title: string, links: { href: string; label: string }[]) => (
    <div>
      <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-white">{title}</h4>
      {links.map((l) => (
        <Link key={l.label} href={l.href} className="mb-2 block hover:text-white">
          {l.label}
        </Link>
      ))}
    </div>
  );
  return (
    <footer className="mt-16 bg-foreground pb-8 pt-12 text-sm text-white/75">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 sm:px-8 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <StoreWordmark className="text-white" />
          <p className="mt-3 max-w-xs">Everyday gear for moving, listening and carrying. A demo store showing Payforme at checkout.</p>
        </div>
        {col("Shop", [
          { href: `${STORE_BASE}/c/new`, label: "New in" },
          { href: `${STORE_BASE}/c/shoes`, label: "Shoes" },
          { href: `${STORE_BASE}/c/audio`, label: "Audio" },
          { href: `${STORE_BASE}/c/sale`, label: "Sale" },
        ])}
        {col("Help", [
          { href: `${STORE_BASE}/orders`, label: "Track my order" },
          { href: "/contact", label: "Contact" },
          { href: "/privacy", label: "Privacy" },
          { href: "/terms", label: "Terms" },
        ])}
        <div>
          <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-wider text-white">We accept</h4>
          <p className="mb-2">Visa · Mastercard · Amex</p>
          <p>
            <PayformeBadge light /> <span className="text-white/60">Someone else pays</span>
          </p>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-7xl px-4 text-xs text-white/50 sm:px-8">© 2026 StyleFit (demo store) · Checkout powered by Payforme</p>
    </footer>
  );
}

export function QuantityStepper({ value, onChange, small = false }: { value: number; onChange: (n: number) => void; small?: boolean }) {
  const h = small ? "h-8" : "h-12";
  return (
    <div className={`inline-flex items-center rounded-[10px] border ${h}`}>
      <button type="button" onClick={() => onChange(value - 1)} className="grid h-full w-9 place-items-center" aria-label="Decrease quantity">
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-7 text-center text-sm font-semibold">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} className="grid h-full w-9 place-items-center" aria-label="Increase quantity">
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const left = FREE_SHIPPING_MIN - subtotal;
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_MIN) * 100);
  return (
    <div className="text-[13px] text-muted-foreground">
      {left > 0 ? (
        <>
          Add <b className="text-foreground">{money(left)}</b> more for free shipping
        </>
      ) : (
        <span className="inline-flex items-center gap-1.5">
          <Truck className="h-4 w-4 text-primary" /> You’ve unlocked <b className="text-foreground">free shipping</b>
        </span>
      )}
      <div className="mt-2 h-1.5 rounded-full bg-muted">
        <div className="gradient-primary h-full rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function BagDrawer() {
  const { items, count, subtotal, open } = useBag();
  const isMobile = useIsMobile();
  const [, navigate] = useLocation();
  const go = (href: string) => {
    setBagOpen(false);
    navigate(href);
  };
  return (
    <Sheet open={open} onOpenChange={setBagOpen}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={`flex flex-col gap-0 p-0 ${isMobile ? "max-h-[85vh] rounded-t-2xl" : "w-full sm:max-w-[420px]"}`}
        data-testid="bag-drawer"
      >
        <div className="border-b px-5 py-4">
          <SheetTitle className="text-[22px]">Your bag ({count})</SheetTitle>
          <SheetDescription className="sr-only">Items in your bag</SheetDescription>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-10 text-center">
            <ShoppingBag className="h-10 w-10 text-subtle" />
            <p className="text-muted-foreground">Your bag is empty.</p>
            <button onClick={() => go(`${STORE_BASE}/c/all`)} className="h-11 rounded-[10px] bg-foreground px-5 font-semibold text-white">
              Start shopping
            </button>
          </div>
        ) : (
          <>
            <div className="px-5 py-4">
              <FreeShippingBar subtotal={subtotal} />
            </div>
            <div className="flex-1 overflow-y-auto px-5">
              {items.map((i) => (
                <div key={i.key} className="flex gap-3 border-b py-4 last:border-0" data-testid={`bag-line-${i.product.id}`}>
                  <img src={i.product.image} alt="" className="h-[72px] w-[72px] rounded-[10px] bg-muted object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <p className="text-sm font-semibold">{i.product.name}</p>
                      <p className="text-sm font-semibold">{money(i.lineTotal)}</p>
                    </div>
                    <p className="text-[12.5px] text-subtle">
                      {i.color}
                      {i.size ? ` · US ${i.size}` : ""}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <QuantityStepper small value={i.quantity} onChange={(n) => setLineQuantity(i.key, n)} />
                      <button onClick={() => removeLine(i.key)} className="text-[12.5px] text-muted-foreground underline">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t px-5 py-4">
              <div className="flex justify-between text-base font-bold">
                <span>Subtotal</span>
                <span data-testid="text-bag-subtotal">{money(subtotal)}</span>
              </div>
              <p className="mb-3 mt-0.5 text-[12.5px] text-subtle">Shipping and tax calculated at checkout</p>
              <button onClick={() => go(`${STORE_BASE}/checkout`)} className="h-12 w-full rounded-[10px] bg-primary font-semibold text-white hover:bg-primary-dark" data-testid="button-bag-checkout">
                Checkout
              </button>
              <button onClick={() => go(`${STORE_BASE}/bag`)} className="mt-2 h-11 w-full rounded-[10px] border font-semibold">
                View bag
              </button>
              <p className="mt-3 text-center text-[12.5px] text-muted-foreground">
                Or ask someone else to pay with <PayformeBadge className="ml-0.5" />
              </p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

/** Full store chrome: demo strip, promo bar, header, footer and the bag drawer. */
export function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <DemoStrip />
      <div className="bg-primary-tint px-3 py-2 text-center text-[13px] font-semibold text-primary-dark">
        Free shipping on orders over ${FREE_SHIPPING_MIN} · 30-day free returns
      </div>
      <StoreHeader />
      <main>{children}</main>
      <StoreFooter />
      <BagDrawer />
    </div>
  );
}

/** Slim chrome for checkout and order pages, like a real store's checkout. */
export function CheckoutLayout({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <DemoStrip />
      <header className="border-b bg-background">
        <div className="mx-auto flex h-[64px] max-w-6xl items-center justify-between px-4 sm:px-8">
          <Link href={STORE_BASE} aria-label="StyleFit home">
            <StoreWordmark />
          </Link>
          {right ?? (
            <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
              <Lock className="h-4 w-4" /> Secure checkout
            </span>
          )}
        </div>
      </header>
      {children}
    </div>
  );
}

export function Stars({ rating, reviews, className = "" }: { rating: number; reviews?: number; className?: string }) {
  const full = Math.round(rating);
  return (
    <span className={`inline-flex items-center gap-1 text-[13px] ${className}`} aria-label={`Rated ${rating} out of 5`}>
      <span className="tracking-[1px] text-warning">{"★★★★★".slice(0, full)}<span className="text-border">{"★★★★★".slice(full)}</span></span>
      <span className="text-subtle">
        {rating.toFixed(1)}
        {reviews !== undefined ? ` (${reviews})` : ""}
      </span>
    </span>
  );
}

