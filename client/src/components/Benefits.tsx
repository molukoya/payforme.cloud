import { Card } from "@/components/ui/card";
import { Gift, Users, Zap, Lock, TrendingUp, Sparkles } from "lucide-react";

export default function Benefits() {
  const benefits = [
    {
      icon: Gift,
      title: "Gift Economy",
      description: "Recipients request, givers pay. Perfect for birthdays, holidays, and special occasions.",
      gradient: "from-accent to-accent/70",
    },
    {
      icon: Users,
      title: "Parent Control",
      description: "Kids shop online. Parents approve and pay. Full visibility, total control.",
      gradient: "from-primary to-primary/70",
    },
    {
      icon: Zap,
      title: "Instant Setup",
      description: "5-minute integration. Drop-in replacement for standard checkout. Works with Stripe.",
      gradient: "from-secondary to-secondary/70",
    },
    {
      icon: Lock,
      title: "Zero Trust Issues",
      description: "Bank-level encryption. No stored cards. Transparent pricing. Industry compliance.",
      gradient: "from-success to-success/70",
    },
    {
      icon: TrendingUp,
      title: "Conversion Boost",
      description: "Unlock purchase scenarios impossible with traditional checkout. Expand your market.",
      gradient: "from-accent to-secondary",
    },
    {
      icon: Sparkles,
      title: "Frictionless UX",
      description: "No accounts. No passwords. Just a 4-digit PIN for order tracking. Pure simplicity.",
      gradient: "from-primary to-accent",
    },
  ];

  return (
    <section className="w-full bg-muted/30 py-16 md:py-20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-20 text-center">
          <h2 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl" style={{ background: 'linear-gradient(135deg, hsl(262 83% 58%), hsl(340 82% 52%), hsl(186 94% 45%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Built for trust
          </h2>
          <p className="mx-auto max-w-2xl text-xl font-semibold text-foreground">
            Every feature designed to increase confidence and conversions
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, index) => (
            <Card key={index} className="group border-2 p-8 transition-all hover:shadow-xl hover-elevate" data-testid={`card-benefit-${index}`}>
              <div className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${benefit.gradient} text-white`}>
                <benefit.icon className="h-7 w-7" />
              </div>
              <h3 className="mb-3 text-xl font-bold">{benefit.title}</h3>
              <p className="text-muted-foreground">{benefit.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
