import { Link } from "wouter";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroPhoto from "@assets/stock_images/hero_shopper_phone.jpg";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b bg-[radial-gradient(1100px_520px_at_80%_30%,hsl(var(--primary-tint))_0%,hsl(var(--primary-tint)/0)_70%)] pt-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 md:pb-24 md:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <span className="inline-block rounded-full bg-primary-tint px-3 py-1.5 text-[13px] font-semibold text-primary-dark">
            Third-party checkout for online stores
          </span>
          <h1
            className="mt-6 text-[2.75rem] font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[4.25rem]"
            data-testid="hero-title"
          >
            Checkout that lets <span className="text-gradient-primary">someone else pay.</span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Payforme adds a “Send to payer” option to any checkout. The shopper fills the cart, the payer gets a
            secure link and pays in seconds.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/demo-store">
              <Button size="lg" className="h-12 w-full rounded-[10px] px-6 text-base sm:w-auto" data-testid="button-try-demo-hero">
                Try the live demo <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
            <a href="#merchants">
              <Button size="lg" variant="outline" className="h-12 w-full rounded-[10px] px-6 text-base sm:w-auto" data-testid="button-add-to-store">
                Add it to your store
              </Button>
            </a>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
            <li>Payments by <b className="font-semibold text-foreground">Stripe</b></li>
            <li>No payer account needed</li>
            <li>Cards never touch the store</li>
          </ul>
        </div>

        {/* Product picture: a real shopper with the two Payforme cards over the photo */}
        <div className="relative mx-auto h-[450px] w-full max-w-[560px] sm:h-[520px]">
          <div className="absolute bottom-[70px] left-0 right-10 top-0 overflow-hidden rounded-3xl bg-primary-tint shadow-[0_30px_60px_-20px_hsl(var(--foreground)/0.35)] sm:bottom-auto sm:left-[30%] sm:right-0 sm:h-[470px]">
            <img
              src={heroPhoto}
              alt="Shopper holding her phone"
              className="h-full w-full object-cover object-[45%_15%]"
              width={1100}
              height={734}
              fetchPriority="high"
            />
          </div>

          <div className="absolute left-0 top-[150px] hidden w-[235px] rounded-2xl border bg-card p-[18px] shadow-[0_24px_48px_-16px_hsl(var(--foreground)/0.18)] sm:block">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle">Ada’s cart</div>
            <div className="flex justify-between border-b border-muted py-2 text-sm"><span>Running shoes</span><span>$109.99</span></div>
            <div className="flex justify-between border-b border-muted py-2 text-sm"><span>Laptop backpack</span><span>$59.99</span></div>
            <div className="mt-3 flex justify-between text-lg font-bold"><span>Total</span><span>$169.98</span></div>
            <div className="mt-3 rounded-[10px] bg-muted px-3 py-2.5 text-sm text-muted-foreground">To mum@email.com</div>
          </div>

          <div className="absolute bottom-0 right-0 w-[260px] rounded-2xl border bg-card p-4 shadow-[0_24px_48px_-16px_hsl(var(--foreground)/0.18)] sm:bottom-auto sm:top-[330px] sm:w-[300px] sm:p-[22px]">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle">Payment request</div>
            <p className="text-[15px] leading-normal">
              <b>Ada</b> asked you to pay for 2 items from <b>StyleFit</b>.
            </p>
            <div className="mt-3 flex justify-between text-lg font-bold"><span>To pay</span><span>$169.98</span></div>
            <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-success-tint px-3 py-2.5 text-sm font-semibold text-success">
              <Check className="h-4 w-4" /> Paid with Visa •••• 4242
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
