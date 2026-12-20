import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Store, User, Wallet } from "lucide-react";
import { Link } from "wouter";

export default function Audiences() {
  const audiences = [
    {
      icon: Store,
      title: "For Merchants",
      description: "Boost sales with flexible payment. Integrate Payforme API and unlock new revenue.",
      cta: "Read API Docs",
      link: "/api-docs",
      color: "bg-primary",
      testId: "card-merchants",
    },
    {
      icon: User,
      title: "For Shoppers",
      description: "Shop now, someone else pays. Send secure payment request. No signup needed.",
      cta: "Try It Now",
      link: "/demo-store",
      color: "bg-secondary",
      testId: "card-shoppers",
    },
    {
      icon: Wallet,
      title: "For Payers",
      description: "Got a payment request? Click link, review order, pay securely. That's it.",
      cta: "Learn More",
      link: "/learn-more",
      color: "bg-accent",
      testId: "card-payers",
    },
  ];

  return (
    <section className="w-full bg-background py-16 md:py-20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-20 text-center">
          <h2 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl" style={{ background: 'linear-gradient(135deg, hsl(262 83% 58%), hsl(340 82% 52%), hsl(186 94% 45%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Built for everyone
          </h2>
          <p className="mx-auto max-w-2xl text-xl text-muted-foreground">
            Merchants sell more. Shoppers get help. Payers stay secure.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {audiences.map((audience) => (
            <Card
              key={audience.title}
              className="group overflow-hidden border-2 p-10 transition-all hover:border-primary hover-elevate"
              data-testid={audience.testId}
            >
              <div className={`mb-6 flex h-20 w-20 items-center justify-center rounded-2xl ${audience.color}`}>
                <audience.icon className="h-10 w-10 text-white" />
              </div>
              <h3 className="mb-4 text-3xl font-bold">{audience.title}</h3>
              <p className="mb-8 text-lg text-muted-foreground">{audience.description}</p>
              <Link href={audience.link}>
                <Button variant="outline" className="w-full" data-testid={`button-${audience.testId}`}>
                  {audience.cta}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
