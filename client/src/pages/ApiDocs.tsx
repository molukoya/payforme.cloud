import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Code, Book, Zap, Shield } from "lucide-react";

export default function ApiDocs() {
  const quickStart = [
    {
      step: "1",
      title: "Get API Key",
      description: "Sign up for merchant account and get your API credentials from dashboard.",
    },
    {
      step: "2",
      title: "Install SDK",
      description: "npm install @payforme/sdk or use our REST API directly.",
    },
    {
      step: "3",
      title: "Initialize Client",
      description: "Import SDK and configure with your API key and environment.",
    },
    {
      step: "4",
      title: "Create Payment",
      description: "Call createPaymentRequest() with order details and payer information.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20">
        <section className="relative w-full gradient-primary py-20 md:py-28">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center text-white">
              <h1 className="mb-4 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl">
                API Documentation
              </h1>
              <p className="mx-auto max-w-2xl text-xl opacity-90 md:text-2xl">
                Integrate Payforme into your application in minutes
              </p>
            </div>
          </div>
        </section>

        <section className="w-full py-24 md:py-32 bg-muted/30">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-16 grid gap-8 md:grid-cols-4">
              <Card className="border-2 p-8 text-center hover:border-primary hover-elevate">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary">
                  <Code className="h-8 w-8 text-white" />
                </div>
                <h3 className="mb-2 text-xl font-bold">REST API</h3>
                <p className="text-muted-foreground">Simple HTTP endpoints</p>
              </Card>

              <Card className="border-2 p-8 text-center hover:border-primary hover-elevate">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary">
                  <Book className="h-8 w-8 text-white" />
                </div>
                <h3 className="mb-2 text-xl font-bold">SDKs</h3>
                <p className="text-muted-foreground">Node, Python, PHP, Ruby</p>
              </Card>

              <Card className="border-2 p-8 text-center hover:border-primary hover-elevate">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <h3 className="mb-2 text-xl font-bold">Webhooks</h3>
                <p className="text-muted-foreground">Real-time notifications</p>
              </Card>

              <Card className="border-2 p-8 text-center hover:border-primary hover-elevate">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <h3 className="mb-2 text-xl font-bold">Sandbox</h3>
                <p className="text-muted-foreground">Test environment included</p>
              </Card>
            </div>

            <div className="mb-16">
              <h2 className="mb-8 text-4xl font-bold">Quick Start</h2>
              <div className="grid gap-6 md:grid-cols-2">
                {quickStart.map((item) => (
                  <Card key={item.step} className="border-2 p-8 hover-elevate" data-testid={`card-step-${item.step}`}>
                    <div className="mb-4 text-4xl font-bold text-primary">Step {item.step}</div>
                    <h3 className="mb-3 text-2xl font-bold">{item.title}</h3>
                    <p className="text-lg text-muted-foreground">{item.description}</p>
                  </Card>
                ))}
              </div>
            </div>

            <Card className="border-2 bg-muted/30 p-10">
              <h2 className="mb-6 text-3xl font-bold">Example Integration</h2>
              <div className="overflow-x-auto rounded-xl bg-card p-6">
                <pre className="text-sm">
                  <code>{`// Initialize Payforme
import Payforme from '@payforme/sdk';

const client = new Payforme({
  apiKey: process.env.PAYFORME_API_KEY,
  environment: 'production'
});

// Create payment request
const payment = await client.createPaymentRequest({
  amount: 99.99,
  currency: 'USD',
  orderId: 'order_123',
  payerEmail: 'parent@example.com',
  buyerEmail: 'customer@example.com',
  items: [
    { name: 'Product', quantity: 1, price: 99.99 }
  ]
});

// Send payment link
console.log('Payment link:', payment.paymentUrl);`}</code>
                </pre>
              </div>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
