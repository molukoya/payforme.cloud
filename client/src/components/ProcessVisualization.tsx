import { Card } from "@/components/ui/card";
import { ArrowRight, ShoppingCart, Send, CreditCard, CheckCircle } from "lucide-react";

export default function ProcessVisualization() {
  const steps = [
    {
      number: 1,
      icon: ShoppingCart,
      title: "Customer Shops",
      description: "Browse and add items to cart",
      color: "from-purple-500 to-purple-600",
    },
    {
      number: 2,
      icon: Send,
      title: "Select Payforme",
      description: "Choose to pay via someone else",
      color: "from-pink-500 to-pink-600",
    },
    {
      number: 3,
      icon: CreditCard,
      title: "Payer Receives Link",
      description: "Secure payment link sent via email/SMS",
      color: "from-cyan-500 to-cyan-600",
    },
    {
      number: 4,
      icon: CheckCircle,
      title: "Payment Complete",
      description: "Both parties get confirmation",
      color: "from-green-500 to-green-600",
    },
  ];

  return (
    <section className="w-full bg-gradient-to-br from-muted/30 to-background py-16 md:py-20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl" style={{ background: 'linear-gradient(135deg, hsl(262 83% 58%), hsl(340 82% 52%), hsl(186 94% 45%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            See Payforme in action
          </h2>
          <p className="mx-auto max-w-2xl text-xl font-semibold text-foreground">
            How third-party payment works from start to finish
          </p>
        </div>

        <div className="relative">
          <div className="absolute left-0 right-0 top-1/2 hidden h-1 -translate-y-1/2 bg-gradient-to-r from-purple-500 via-pink-500 via-cyan-500 to-green-500 lg:block" />

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.number} className="relative">
                <Card className="relative z-10 border-2 p-8 transition-all hover:border-primary hover:scale-105 hover-elevate">
                  <div className={`mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br ${step.color} shadow-xl`}>
                    <step.icon className="h-10 w-10 text-white" />
                  </div>
                  <div className="mb-3 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                      {step.number}
                    </div>
                    <h3 className="text-xl font-bold">{step.title}</h3>
                  </div>
                  <p className="text-muted-foreground">{step.description}</p>
                </Card>
                
                {index < steps.length - 1 && (
                  <div className="absolute -right-4 top-1/2 z-20 hidden -translate-y-1/2 lg:block">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-primary shadow-lg">
                      <ArrowRight className="h-6 w-6 text-white" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
