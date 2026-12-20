import { Card } from "@/components/ui/card";
import { ShoppingCart, Send, CheckCircle } from "lucide-react";

export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Shop & Checkout",
      description: "Customer completes purchase, selects who pays instead of entering own payment.",
      icon: ShoppingCart,
    },
    {
      number: "02",
      title: "Send Payment Request",
      description: "Secure payment link delivered via email or SMS with full order details.",
      icon: Send,
    },
    {
      number: "03",
      title: "Payment Complete",
      description: "Both parties receive confirmation. Track with 4-digit PIN. No signup needed.",
      icon: CheckCircle,
    },
  ];

  return (
    <section className="w-full bg-muted/30 py-24 md:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-20 text-center">
          <h2 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl">
            How it works
          </h2>
          <p className="mx-auto max-w-2xl text-xl text-muted-foreground">
            From cart to payment in three simple steps
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <Card
              key={step.number}
              className="group relative overflow-hidden border-2 p-10 transition-all hover:border-primary hover-elevate"
              data-testid={`card-step-${step.number}`}
            >
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl gradient-primary">
                <step.icon className="h-10 w-10 text-white" />
              </div>
              <div className="mb-4 text-sm font-bold uppercase tracking-wider text-primary">{step.number}</div>
              <h3 className="mb-4 text-2xl font-bold">{step.title}</h3>
              <p className="text-lg text-muted-foreground">{step.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
