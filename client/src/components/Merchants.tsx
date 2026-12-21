import { Link } from "wouter";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const points = [
  "Works beside your existing checkout",
  "Email or text message to the payer",
  "Test mode and a full demo store",
];

export default function Merchants() {
  return (
    <section id="merchants" className="scroll-mt-20 bg-foreground py-14 text-white md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className="text-4xl text-white sm:text-5xl">One API call for merchants</h2>
          <p className="mt-4 text-lg leading-relaxed text-subtle">
            Add Payforme next to your current checkout. Payers pay by card through your own payment provider, and you see every request
            in your merchant dashboard.
          </p>
          <ul className="mt-7 space-y-3 text-[15px] text-white/85">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-brand-cyan" /> {p}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/merchant/signup">
              <Button size="lg" className="h-12 w-full rounded-[10px] px-6 sm:w-auto" data-testid="button-merchant-signup">
                Create a merchant account
              </Button>
            </Link>
            <Link href="/docs">
              <Button
                size="lg"
                variant="outline"
                className="h-12 w-full rounded-[10px] border border-white/30 bg-transparent px-6 text-white hover:bg-white/10 sm:w-auto"
                data-testid="button-view-docs"
              >
                Read the docs
              </Button>
            </Link>
          </div>
        </div>

        <pre className="hidden overflow-x-auto md:block rounded-2xl border border-white/10 bg-white/5 p-6 font-mono text-[13px] leading-7 text-white/85">
          <code>
            <span className="text-subtle">{"// Create a payment request\n"}</span>
            <span className="text-primary-tint">await</span>
            {" fetch(\"https://payforme.cloud/api/payment-requests\", {\n  method: "}
            <span className="text-primary-tint">"POST"</span>
            {",\n  headers: { \"Content-Type\": "}
            <span className="text-primary-tint">"application/json"</span>
            {" },\n  body: JSON.stringify({\n    buyerEmail: "}
            <span className="text-primary-tint">"ada@email.com"</span>
            {",\n    payerContactType: "}
            <span className="text-primary-tint">"email"</span>
            {",\n    payerContact: "}
            <span className="text-primary-tint">"mum@email.com"</span>
            {",\n    items: cart.items,\n  }),\n});\n"}
            <span className="text-subtle">{"// The payer gets a secure link"}</span>
          </code>
        </pre>
      </div>
    </section>
  );
}
