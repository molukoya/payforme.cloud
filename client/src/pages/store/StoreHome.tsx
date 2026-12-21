import { Link } from "wouter";
import { Truck, RotateCcw, Gift, ShieldCheck } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import ProductTile from "@/components/store/ProductTile";
import { STORE_BASE, bestSellers, categories, productById } from "@/lib/demoStore";

const perks = [
  { icon: Truck, title: "Free shipping", body: "On orders over $75", tone: "bg-primary-tint text-primary" },
  { icon: RotateCcw, title: "30-day returns", body: "Free and easy", tone: "bg-brand-cyan-tint text-brand-cyan" },
  { icon: Gift, title: "Ask someone to pay", body: "With Payforme at checkout", tone: "bg-brand-pink-tint text-brand-pink" },
  { icon: ShieldCheck, title: "Secure checkout", body: "Cards handled by a secure payment provider", tone: "bg-success-tint text-success" },
];

export default function StoreHome() {
  return (
    <StoreLayout>
      <div className="mx-auto max-w-7xl px-4 pt-3 sm:px-8 sm:pt-6">
        <section className="relative overflow-hidden rounded-2xl bg-[#f6f1ee] sm:rounded-[20px] md:h-[440px]">
          <img src="/store/hero-winter.jpg" alt="Shopper carrying bags" className="h-60 w-full object-cover object-[center_30%] md:absolute md:right-0 md:top-0 md:h-full md:w-[62%]" />
          <div className="relative flex h-full max-w-[580px] flex-col justify-center px-5 py-6 md:bg-[linear-gradient(90deg,#f6f1ee_62%,rgba(246,241,238,0))] md:px-14 md:py-16">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-pink">Winter drop · Up to 30% off</p>
            <h1 className="mt-3 text-[34px] leading-[1.05] md:text-[52px]">Gear up for the new season</h1>
            <p className="mt-3 max-w-md text-[15px] text-muted-foreground md:text-[17px]">
              Sneakers, sound and smart watches, picked for everyday moves. At checkout, pay yourself or ask someone to pay.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={`${STORE_BASE}/c/new`} className="inline-flex h-12 items-center rounded-[10px] bg-primary px-6 font-semibold text-white hover:bg-primary-dark" data-testid="button-shop-new">
                Shop new in
              </Link>
              <Link href={`${STORE_BASE}/c/sale`} className="inline-flex h-12 items-center rounded-[10px] border bg-background px-6 font-semibold">
                Shop sale
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {perks.map((p) => (
            <div key={p.title} className="flex items-center gap-3 text-[13.5px] text-muted-foreground">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${p.tone}`}>
                <p.icon className="h-5 w-5" />
              </span>
              <span>
                <b className="block text-sm text-foreground">{p.title}</b>
                {p.body}
              </span>
            </div>
          ))}
        </section>

        <section className="mt-12">
          <h2 className="mb-5 text-2xl sm:text-[30px]">Shop by category</h2>
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-6 sm:gap-4 sm:px-0">
            {categories.map((c) => (
              <Link key={c.slug} href={`${STORE_BASE}/c/${c.slug}`} className="w-24 shrink-0 text-center text-sm font-semibold sm:w-auto" data-testid={`link-category-${c.slug}`}>
                <div className="mb-2 aspect-square overflow-hidden rounded-2xl border bg-surface">
                  <img src={c.image} alt="" className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
                </div>
                {c.name}
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <div className="mb-5 flex items-end justify-between">
            <h2 className="text-2xl sm:text-[30px]">Best sellers</h2>
            <Link href={`${STORE_BASE}/c/all`} className="text-sm font-semibold text-primary">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {bestSellers.map((id) => {
              const p = productById(id)!;
              return <ProductTile key={id} product={p} />;
            })}
          </div>
        </section>

        <section className="gradient-primary mt-14 flex flex-col gap-6 rounded-[20px] px-6 py-8 text-white md:flex-row md:items-center md:gap-10 md:px-12 md:py-10">
          <div>
            <h2 className="text-[26px] leading-tight md:text-[32px]">Shopping for you, paid by someone else</h2>
            <p className="mt-2 max-w-xl opacity-90">Choose “Ask someone to pay” at checkout. We send them a secure link, they pay, and your order ships.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 md:ml-auto md:w-[480px] md:shrink-0">
            {["Fill your bag", "Send the bill to a payer", "They pay, it ships"].map((t, i) => (
              <div key={t} className="rounded-2xl bg-white/15 px-4 py-3.5 text-[13.5px]">
                <b className="block font-serif text-2xl">{i + 1}</b>
                {t}
              </div>
            ))}
          </div>
        </section>
      </div>
    </StoreLayout>
  );
}
