import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

export default function DemoCTA() {
  return (
    <section className="relative w-full overflow-hidden bg-background py-20">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-primary/30 via-secondary/30 to-accent/30 blur-3xl" />
      </div>

      <div className="container mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl" style={{ background: 'linear-gradient(135deg, hsl(262 83% 58%), hsl(340 82% 52%), hsl(186 94% 45%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          Ready to see it in action?
        </h2>
        <p className="mx-auto mb-12 max-w-2xl text-xl font-semibold text-foreground">
          Try our live demo store. Add products, create a payment request, and experience the complete flow.
        </p>
        <Link href="/demo-store">
          <Button size="lg" className="h-16 rounded-full bg-primary px-12 text-xl" data-testid="button-demo-store">
            Launch Demo Store <ArrowRight className="ml-2 h-6 w-6" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
