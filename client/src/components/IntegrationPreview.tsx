import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";
import { Code2, Zap } from "lucide-react";

export default function IntegrationPreview() {
  const codeExample = `// Drop-in replacement for Stripe Checkout
import Payforme from '@payforme/sdk';

const relay = new Payforme(process.env.PAYFORME_KEY);

// Create a payment request
const request = await relay.createRequest({
  amount: 99.99,
  items: cart.items,
  payerEmail: 'parent@email.com',
  buyerEmail: 'teen@email.com'
});

// That's it! Payer gets a secure link.`;

  return (
    <section className="w-full bg-foreground py-16 text-background md:py-20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl" style={{ background: 'linear-gradient(135deg, hsl(186 94% 70%), hsl(340 82% 70%), hsl(262 83% 70%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Five lines of code
          </h2>
          <p className="mx-auto max-w-2xl text-xl font-semibold text-background">
            Drop-in replacement for your existing checkout. Works with Stripe.
          </p>
        </div>

        <div className="mx-auto max-w-4xl">
          <Card className="overflow-hidden border-2 border-background/10 bg-background/5">
            <div className="border-b border-background/10 bg-background/10 px-6 py-4">
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-background" />
                <span className="font-mono text-sm text-background">integration.ts</span>
              </div>
            </div>
            <pre className="overflow-x-auto p-6">
              <code className="text-sm text-background" data-testid="code-example">{codeExample}</code>
            </pre>
          </Card>

          <div className="mt-12 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
            <Link href="/docs">
              <Button size="lg" variant="outline" className="h-14 rounded-full border-2 border-background bg-transparent px-8 text-lg text-background hover:bg-background hover:text-foreground" data-testid="button-view-docs">
                View Full Docs
              </Button>
            </Link>
            <div className="flex items-center gap-3 text-background/70">
              <Zap className="h-5 w-5" />
              <span>5-minute setup · No breaking changes</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
