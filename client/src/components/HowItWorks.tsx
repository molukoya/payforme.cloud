import { ShoppingCart, Send, CheckCircle2 } from "lucide-react";

const steps = [
  { icon: ShoppingCart, title: "Shop", body: "The shopper fills their cart on the store, the same as always.", iconClass: "bg-primary" },
  { icon: Send, title: "Send", body: "At checkout they choose Payforme and enter the payer’s email or phone.", iconClass: "bg-brand-pink" },
  { icon: CheckCircle2, title: "Paid", body: "The payer opens the link, checks the order and pays by card.", iconClass: "bg-success" },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 bg-gradient-to-b from-primary-tint to-brand-pink-tint py-14 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 className="text-center text-4xl text-gradient-brand sm:text-5xl md:text-6xl">How it works</h2>
        <p className="mt-3 text-center text-lg font-semibold text-foreground">Three steps. No account for the payer.</p>
        <ol className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-6">
          {steps.map(({ icon: Icon, title, body, iconClass }, i) => (
            <li
              key={title}
              className="flex items-start gap-4 rounded-2xl border bg-card p-4 shadow-sm md:block md:p-7"
              data-testid={`step-${i + 1}`}
            >
              <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white md:mb-5 md:h-12 md:w-12 ${iconClass}`}>
                <Icon className="h-5 w-5 md:h-6 md:w-6" />
              </div>
              <div>
                <h3 className="text-lg md:mb-2 md:text-xl">
                  <span className="mr-1.5 text-subtle">{i + 1}.</span>
                  {title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground md:text-base">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
