import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Code, Book, Zap, Shield } from "lucide-react";

export default function ApiDocs() {
  const quickStart = [
    {
      step: "1",
      title: "Create a merchant account",
      description: "Sign up to see every payment request and its status in your dashboard.",
    },
    {
      step: "2",
      title: "Send a payment request",
      description: "POST the cart to /api/payment-requests with the shopper’s email and the payer’s email or phone.",
    },
    {
      step: "3",
      title: "The payer gets a link",
      description: "Payforme sends the payer a secure link to review the order and pay by card.",
    },
    {
      step: "4",
      title: "Track the result",
      description: "Each request shows as pending, paid or cancelled in your dashboard.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20">
        <section className="relative w-full bg-primary py-20 md:py-28">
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
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
                  <Code className="h-8 w-8 text-white" />
                </div>
                <h3 className="mb-2 text-xl font-bold">REST API</h3>
                <p className="text-muted-foreground">Simple HTTP endpoints</p>
              </Card>

              <Card className="border-2 p-8 text-center hover:border-primary hover-elevate">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
                  <Book className="h-8 w-8 text-white" />
                </div>
                <h3 className="mb-2 text-xl font-bold">SDKs</h3>
                <p className="text-muted-foreground">Node, Python, PHP, Ruby</p>
              </Card>

              <Card className="border-2 p-8 text-center hover:border-primary hover-elevate">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <h3 className="mb-2 text-xl font-bold">Webhooks</h3>
                <p className="text-muted-foreground">Real-time notifications</p>
              </Card>

              <Card className="border-2 p-8 text-center hover:border-primary hover-elevate">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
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
                  <code>{`// No SDK needed: send the cart to the REST API
const res = await fetch("https://payforme.cloud/api/payment-requests", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    buyerEmail: "ada@example.com",     // the shopper
    payerContactType: "email",         // or "phone" for a text message
    payerContact: "parent@example.com",
    items: [{ name: "Running Shoes", price: 109.99, quantity: 1 }],
  }),
});

const request = await res.json();
// The payer is emailed a link to:
console.log(\`https://payforme.cloud/pay/\${request.id}\`);`}</code>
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
