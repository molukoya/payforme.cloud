import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { CheckCircle, Shield, Zap, CreditCard } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function LearnMore() {
  const features = [
    {
      icon: CreditCard,
      title: "Third-Party Payments",
      description: "Enable customers to request someone else to complete payment. Perfect for gifts, family support, and shared purchases.",
    },
    {
      icon: Zap,
      title: "Instant Integration",
      description: "Simple API integration takes minutes. Drop-in checkout widget or custom implementation. Your choice.",
    },
    {
      icon: Shield,
      title: "Secure & Compliant",
      description: "Bank-level encryption. PCI-DSS compliant. Fraud protection built-in. Your customers stay safe.",
    },
    {
      icon: CheckCircle,
      title: "No Signup Required",
      description: "Payers complete checkout instantly. 4-digit PIN for order tracking. Zero friction, maximum conversion.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20">
        <section className="w-full gradient-primary py-32 text-white">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl">
              <h1 className="mb-6 text-6xl font-bold tracking-tight sm:text-7xl md:text-8xl">
                Payment processing reimagined
              </h1>
              <p className="mb-8 text-2xl opacity-90">
                Payforme enables third-party payments at checkout. Someone else completes the purchase while your customer shops.
              </p>
              <Link href="/demo-store">
                <Button size="lg" variant="secondary" className="h-16 rounded-full px-12 text-xl" data-testid="button-try-demo">
                  Try Live Demo
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="w-full py-24 md:py-32">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-16 text-center">
              <h2 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl">
                Why Payforme?
              </h2>
              <p className="mx-auto max-w-2xl text-xl text-muted-foreground">
                Modern payment solution for modern commerce
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              {features.map((feature) => (
                <Card
                  key={feature.title}
                  className="border-2 p-10 hover:border-primary hover-elevate"
                  data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary">
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="mb-4 text-2xl font-bold">{feature.title}</h3>
                  <p className="text-lg text-muted-foreground">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
