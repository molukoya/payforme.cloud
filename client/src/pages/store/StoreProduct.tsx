import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { ChevronDown, Truck, RotateCcw } from "lucide-react";
import { StoreLayout, Stars, PayformeBadge, QuantityStepper } from "@/components/store/StoreLayout";
import ProductTile from "@/components/store/ProductTile";
import { STORE_BASE, FREE_SHIPPING_MIN, addToBag, categories, demoProducts, money, productBySlug } from "@/lib/demoStore";

function Fold({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group border-b py-4" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
        {title}
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </details>
  );
}

export default function StoreProduct() {
  const { slug } = useParams<{ slug: string }>();
  const product = productBySlug(slug || "");
  const [color, setColor] = useState(product?.colors[0].name ?? "");
  const [size, setSize] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);
  const [view, setView] = useState(0);
  const [sizeError, setSizeError] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setColor(product?.colors[0].name ?? "");
    setSize(undefined);
    setQty(1);
    setView(0);
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!product) {
    return (
      <StoreLayout>
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <h1 className="text-3xl">Product not found</h1>
          <Link href={`${STORE_BASE}/c/all`} className="mt-6 inline-flex h-11 items-center rounded-[10px] bg-foreground px-5 font-semibold text-white">
            Browse all products
          </Link>
        </div>
      </StoreLayout>
    );
  }

  const cat = categories.find((c) => c.slug === product.category)!;
  const off = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
  const views = [
    { style: {} },
    { style: { transform: "scale(1.7)", transformOrigin: "50% 45%" } },
  ];
  const related = demoProducts.filter((p) => p.id !== product.id && p.category === product.category).concat(demoProducts.filter((p) => p.category !== product.category)).slice(0, 4);

  const add = () => {
    if (product.sizes && !size) {
      setSizeError(true);
      return;
    }
    addToBag(product.id, color, size, qty);
  };

  return (
    <StoreLayout>
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <p className="mt-5 hidden text-[13px] text-subtle sm:block">
          <Link href={STORE_BASE} className="hover:text-foreground">Home</Link> /{" "}
          <Link href={`${STORE_BASE}/c/${cat.slug}`} className="hover:text-foreground">{cat.name}</Link> / {product.name}
        </p>
        <div className="mt-0 grid gap-6 sm:mt-5 lg:grid-cols-[88px_minmax(0,1fr)_440px] lg:gap-8">
          <div className="hidden flex-col gap-3 lg:flex">
            {views.map((v, i) => (
              <button key={i} onClick={() => setView(i)} className={`aspect-square overflow-hidden rounded-xl bg-muted ${view === i ? "ring-2 ring-foreground" : "border"}`} aria-label={`View ${i + 1}`}>
                <img src={product.image} alt="" className="h-full w-full object-cover" style={v.style} />
              </button>
            ))}
          </div>
          <div className="-mx-4 sm:mx-0">
            <div className="relative aspect-square overflow-hidden bg-muted sm:rounded-[20px]">
              <img src={product.image} alt={product.name} className="h-full w-full object-cover transition-transform duration-300" style={views[view].style} data-testid="img-product-main" />
              {product.badge && (
                <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold text-white ${product.badge === "sale" ? "bg-brand-pink" : "bg-primary"}`}>
                  {product.badge === "sale" ? "Sale" : "New"}
                </span>
              )}
            </div>
            <div className="mt-3 flex justify-center gap-1.5 lg:hidden">
              {views.map((_, i) => (
                <button key={i} onClick={() => setView(i)} className={`h-[7px] rounded-full ${view === i ? "w-5 bg-foreground" : "w-[7px] bg-border"}`} aria-label={`View ${i + 1}`} />
              ))}
            </div>
          </div>

          <div className="lg:pl-2">
            <p className="text-[13px] font-bold uppercase tracking-wider text-primary">{product.brand}</p>
            <h1 className="mt-1.5 text-[28px] leading-tight sm:text-[34px]" data-testid="text-product-title">{product.name}</h1>
            <Stars rating={product.rating} reviews={product.reviews} className="mt-2" />
            <p className="mt-4 text-[26px] font-bold">
              {money(product.price)}
              {product.compareAt && (
                <>
                  <span className="ml-2 text-lg font-medium text-subtle line-through">{money(product.compareAt)}</span>
                  <span className="ml-2 rounded-full bg-brand-pink px-2.5 py-0.5 align-middle text-[13px] text-white">-{off}%</span>
                </>
              )}
            </p>
            <p className="text-[13px] text-muted-foreground">Tax calculated at checkout. Free shipping over ${FREE_SHIPPING_MIN}.</p>

            <div className="mt-6">
              <p className="mb-2 text-[13.5px] font-semibold">
                Color: <span className="font-normal text-muted-foreground">{color}</span>
              </p>
              <div className="flex gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setColor(c.name)}
                    title={c.name}
                    aria-label={c.name}
                    aria-pressed={color === c.name}
                    className={`h-9 w-9 rounded-full border ${color === c.name ? "ring-2 ring-foreground ring-offset-2" : ""}`}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </div>

            {product.sizes && (
              <div className="mt-6">
                <p className={`mb-2 text-[13.5px] font-semibold ${sizeError ? "text-destructive" : ""}`}>
                  {sizeError ? "Please pick a size" : "Size (US)"}
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {product.sizes.map((s) => {
                    const out = product.soldOutSizes?.includes(s);
                    return (
                      <button
                        key={s}
                        disabled={out}
                        onClick={() => {
                          setSize(s);
                          setSizeError(false);
                        }}
                        className={`h-11 rounded-[10px] border text-sm font-medium ${size === s ? "border-2 border-foreground font-bold" : ""} ${out ? "bg-surface text-subtle line-through" : "hover:border-foreground"}`}
                        data-testid={`button-size-${s}`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-6 flex gap-2.5">
              <QuantityStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} />
              <button onClick={add} className="h-12 flex-1 rounded-[10px] bg-foreground font-semibold text-white hover:bg-foreground/90" data-testid="button-add-to-bag">
                Add to bag · {money(product.price * qty)}
              </button>
            </div>
            <div className="mt-3 rounded-xl bg-primary-tint px-4 py-3 text-[13.5px] text-muted-foreground">
              <PayformeBadge /> available. Shop now, and <b className="text-foreground">ask someone else to pay</b> at checkout.
            </div>
            <p className="mt-4 flex items-center gap-2 text-[13px] font-semibold text-success">
              <span className="h-2 w-2 rounded-full bg-success" /> In stock · Ships in 1–2 business days
            </p>

            <div className="mt-5 border-t">
              <Fold title="Description" open>
                <p>{product.description}</p>
                <ul className="mt-3 list-disc space-y-1 pl-5">
                  {product.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </Fold>
              <Fold title="Shipping & returns">
                <p className="flex gap-2"><Truck className="mt-0.5 h-4 w-4 shrink-0" /> Free standard shipping on orders over ${FREE_SHIPPING_MIN}, otherwise $5.99. Express (1–2 days) is $12.</p>
                <p className="mt-2 flex gap-2"><RotateCcw className="mt-0.5 h-4 w-4 shrink-0" /> Free returns within 30 days.</p>
              </Fold>
              <Fold title={`Reviews (${product.reviews})`}>
                <Stars rating={product.rating} reviews={product.reviews} /> <span className="ml-1">average rating.</span>
              </Fold>
            </div>
          </div>
        </div>

        <section className="mt-16">
          <h2 className="mb-5 text-2xl sm:text-[30px]">You may also like</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductTile key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
