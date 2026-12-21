import { useMemo, useState } from "react";
import { Link, useParams, useSearch } from "wouter";
import { StoreLayout } from "@/components/store/StoreLayout";
import ProductTile from "@/components/store/ProductTile";
import { STORE_BASE, categories, demoProducts } from "@/lib/demoStore";

type Sort = "featured" | "low" | "high" | "rating";

export default function StoreCategory() {
  const { slug = "all" } = useParams<{ slug: string }>();
  const q = (new URLSearchParams(useSearch()).get("q") || "").trim().toLowerCase();
  const [sort, setSort] = useState<Sort>("featured");

  const cat = categories.find((c) => c.slug === slug);
  const title = q ? `Results for “${q}”` : cat ? cat.name : slug === "sale" ? "Sale" : slug === "new" ? "New in" : "All products";

  const products = useMemo(() => {
    let list = demoProducts.filter((p) => {
      if (cat) return p.category === cat.slug;
      if (slug === "sale") return !!p.compareAt;
      if (slug === "new") return p.badge === "new";
      return true;
    });
    if (q) list = list.filter((p) => `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q));
    const sorted = [...list];
    if (sort === "low") sorted.sort((a, b) => a.price - b.price);
    if (sort === "high") sorted.sort((a, b) => b.price - a.price);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [cat, slug, q, sort]);

  const chips = [{ slug: "all", name: "All" }, ...categories, { slug: "sale", name: "Sale" }];

  return (
    <StoreLayout>
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <p className="mt-5 text-[13px] text-subtle">
          <Link href={STORE_BASE} className="hover:text-foreground">Home</Link> / {title}
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-[40px]">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{products.length} {products.length === 1 ? "product" : "products"}</p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 rounded-[10px] border bg-background px-3 text-sm" data-testid="select-sort">
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>
        <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {chips.map((c) => (
            <Link
              key={c.slug}
              href={`${STORE_BASE}/c/${c.slug}`}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium ${c.slug === slug && !q ? "border-foreground bg-foreground text-white" : "hover:bg-muted"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
        {products.length === 0 ? (
          <div className="mt-10 rounded-2xl border p-12 text-center">
            <p className="text-lg font-semibold">No products found</p>
            <p className="mt-1 text-muted-foreground">Try another search or browse all products.</p>
            <Link href={`${STORE_BASE}/c/all`} className="mt-5 inline-flex h-11 items-center rounded-[10px] bg-foreground px-5 font-semibold text-white">
              View all products
            </Link>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {products.map((p) => (
              <ProductTile key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
