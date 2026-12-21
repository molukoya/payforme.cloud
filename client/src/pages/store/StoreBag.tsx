import { Link } from "wouter";
import { ShoppingBag } from "lucide-react";
import { StoreLayout, QuantityStepper, FreeShippingBar, PayformeBadge } from "@/components/store/StoreLayout";
import { STORE_BASE, TAX_RATE, money, removeLine, setLineQuantity, useBag } from "@/lib/demoStore";

export default function StoreBag() {
  const { items, subtotal, count } = useBag();
  return (
    <StoreLayout>
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <h1 className="mt-8 text-3xl sm:text-[40px]">Your bag</h1>
        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border p-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-subtle" />
            <p className="mt-3 text-lg font-semibold">Your bag is empty</p>
            <p className="mt-1 text-muted-foreground">Find something you like and it will show up here.</p>
            <Link href={`${STORE_BASE}/c/all`} className="mt-5 inline-flex h-11 items-center rounded-[10px] bg-foreground px-5 font-semibold text-white" data-testid="button-go-to-store">
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div>
              <p className="mb-2 text-sm text-muted-foreground">{count} {count === 1 ? "item" : "items"}</p>
              {items.map((i) => (
                <div key={i.key} className="flex gap-4 border-b py-5" data-testid={`bag-row-${i.product.id}`}>
                  <Link href={`${STORE_BASE}/p/${i.product.slug}`}>
                    <img src={i.product.image} alt="" className="h-24 w-24 rounded-xl bg-muted object-cover sm:h-28 sm:w-28" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-subtle">{i.product.brand}</p>
                        <Link href={`${STORE_BASE}/p/${i.product.slug}`} className="font-semibold">{i.product.name}</Link>
                        <p className="text-[13px] text-muted-foreground">{i.color}{i.size ? ` · US ${i.size}` : ""}</p>
                      </div>
                      <p className="font-bold">{money(i.lineTotal)}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-4">
                      <QuantityStepper small value={i.quantity} onChange={(n) => setLineQuantity(i.key, n)} />
                      <button onClick={() => removeLine(i.key)} className="text-[13px] text-muted-foreground underline">Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <aside className="h-fit rounded-2xl border bg-surface p-6 lg:sticky lg:top-24">
              <h2 className="mb-4 text-xl">Order summary</h2>
              <FreeShippingBar subtotal={subtotal} />
              <div className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{money(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Estimated tax</span><span>{money(subtotal * TAX_RATE)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>Calculated at checkout</span></div>
              </div>
              <div className="mt-4 flex justify-between border-t pt-4 text-lg font-bold"><span>Estimated total</span><span>{money(subtotal * (1 + TAX_RATE))}</span></div>
              <Link href={`${STORE_BASE}/checkout`} className="mt-5 flex h-12 items-center justify-center rounded-[10px] bg-primary font-semibold text-white hover:bg-primary-dark" data-testid="button-checkout">
                Checkout
              </Link>
              <p className="mt-3 text-center text-[12.5px] text-muted-foreground">Pay by card, or ask someone to pay with <PayformeBadge /></p>
            </aside>
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
