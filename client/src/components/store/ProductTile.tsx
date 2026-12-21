import { Link } from "wouter";
import { Stars } from "./StoreLayout";
import { STORE_BASE, addToBag, money, type DemoProduct } from "@/lib/demoStore";

export default function ProductTile({ product }: { product: DemoProduct }) {
  const href = `${STORE_BASE}/p/${product.slug}`;
  const quickAdd = () => addToBag(product.id, product.colors[0].name, product.sizes ? product.sizes.find((s) => !product.soldOutSizes?.includes(s)) : undefined);
  return (
    <div className="group" data-testid={`card-product-${product.id}`}>
      <div className="relative mb-3 aspect-square overflow-hidden rounded-2xl bg-muted">
        <Link href={href} aria-label={product.name}>
          <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </Link>
        {product.badge && (
          <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold text-white ${product.badge === "sale" ? "bg-brand-pink" : "bg-primary"}`}>
            {product.badge === "sale" ? "Sale" : "New"}
          </span>
        )}
        <button
          onClick={quickAdd}
          className="absolute inset-x-3 bottom-3 hidden h-10 rounded-[10px] bg-background text-[13.5px] font-semibold shadow-[0_6px_16px_-6px_rgba(0,0,0,.3)] group-hover:block"
          data-testid={`button-quick-add-${product.id}`}
        >
          + Quick add
        </button>
      </div>
      <Link href={href} className="block">
        <p className="text-xs font-semibold uppercase tracking-wider text-subtle">{product.brand}</p>
        <p className="mt-0.5 font-semibold leading-snug" data-testid={`text-product-name-${product.id}`}>
          {product.name}
        </p>
        <Stars rating={product.rating} reviews={product.reviews} className="mt-1" />
        <p className="mt-1 font-bold" data-testid={`text-price-${product.id}`}>
          {money(product.price)}
          {product.compareAt && <span className="ml-1.5 text-sm font-medium text-subtle line-through">{money(product.compareAt)}</span>}
        </p>
        <div className="mt-2 flex gap-1.5">
          {product.colors.map((c) => (
            <span key={c.name} title={c.name} className="h-3.5 w-3.5 rounded-full border" style={{ background: c.hex }} />
          ))}
        </div>
      </Link>
    </div>
  );
}
