import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code2, BookOpen, Zap } from "lucide-react";

export default function APIDocs() {
  const endpoints = [
    {
      method: "POST",
      path: "/api/payment-requests",
      description: "Create a new payment request",
      params: [
        { name: "buyerEmail", type: "string", required: true, description: "Email of the shopper who made the cart" },
        { name: "payerContactType", type: "string", required: true, description: "\"email\" or \"phone\"" },
        { name: "payerContact", type: "string", required: true, description: "Payer's email address or phone number" },
        { name: "items", type: "array", required: true, description: "Items with name, price (USD) and quantity" },
        { name: "merchantId", type: "string", required: false, description: "Your merchant ID, to see the request in your dashboard" },
      ],
    },
    {
      method: "GET",
      path: "/api/payment-requests/:id",
      description: "Get payment request details",
      params: [{ name: "id", type: "string", required: true, description: "Payment request ID" }],
    },
    {
      method: "POST",
      path: "/api/payment-requests/:id/decline",
      description: "Payer declines a pending request (the shopper is emailed)",
      params: [{ name: "id", type: "string", required: true, description: "Payment request ID" }],
    },
  ];

  const quickStart = {
    javascript: `// No SDK needed: send the cart to the REST API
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
console.log(\`https://payforme.cloud/pay/\${request.id}\`);`,
    python: `# No SDK needed: send the cart to the REST API
import requests

res = requests.post(
    "https://payforme.cloud/api/payment-requests",
    json={
        "buyerEmail": "ada@example.com",      # the shopper
        "payerContactType": "email",          # or "phone" for a text message
        "payerContact": "parent@example.com",
        "items": [{"name": "Running Shoes", "price": 109.99, "quantity": 1}],
    },
)

request = res.json()
# The payer is emailed a link to:
print(f"https://payforme.cloud/pay/{request['id']}")`,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-16 p-6">
      <div className="text-center">
        <h1 className="mb-6 text-5xl font-bold md:text-6xl lg:text-7xl">API Documentation</h1>
        <p className="mx-auto max-w-3xl text-xl text-muted-foreground">
          Integrate Payforme into your application in minutes
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-2 p-8 hover-elevate">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <Zap className="h-7 w-7 text-white" />
          </div>
          <h3 className="mb-3 text-xl font-bold">Quick Start</h3>
          <p className="text-muted-foreground">Up and running in under 5 minutes</p>
        </Card>
        <Card className="border-2 p-8 hover-elevate">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-success">
            <Code2 className="h-7 w-7 text-white" />
          </div>
          <h3 className="mb-3 text-xl font-bold">RESTful API</h3>
          <p className="text-muted-foreground">Simple endpoints with JSON responses</p>
        </Card>
        <Card className="border-2 p-8 hover-elevate">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <BookOpen className="h-7 w-7 text-white" />
          </div>
          <h3 className="mb-3 text-xl font-bold">Code Examples</h3>
          <p className="text-muted-foreground">Multiple languages supported</p>
        </Card>
      </div>

      <Card className="border-2 p-8 md:p-12">
        <h2 className="mb-8 text-3xl font-bold md:text-4xl">Quick Start Guide</h2>
        <Tabs defaultValue="javascript" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="javascript" data-testid="tab-quickstart-javascript">JavaScript</TabsTrigger>
            <TabsTrigger value="python" data-testid="tab-quickstart-python">Python</TabsTrigger>
          </TabsList>
          {Object.entries(quickStart).map(([lang, code]) => (
            <TabsContent key={lang} value={lang}>
              <pre className="overflow-x-auto rounded-2xl bg-foreground p-6 text-background">
                <code className="text-sm" data-testid={`code-quickstart-${lang}`}>
                  {code}
                </code>
              </pre>
            </TabsContent>
          ))}
        </Tabs>
      </Card>

      <div className="space-y-6">
        <h2 className="text-3xl font-bold md:text-4xl">API Endpoints</h2>
        {endpoints.map((endpoint, index) => (
          <Card key={index} className="border-2 p-8" data-testid={`card-endpoint-${index}`}>
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <span
                className={`rounded-xl px-4 py-2 text-sm font-bold ${
                  endpoint.method === "POST"
                    ? "bg-success-tint text-success"
                    : "bg-primary-tint text-primary"
                }`}
              >
                {endpoint.method}
              </span>
              <code className="text-lg font-mono font-semibold">{endpoint.path}</code>
            </div>
            <p className="mb-6 text-lg text-muted-foreground">{endpoint.description}</p>
            <div className="space-y-3">
              <h4 className="font-semibold">Parameters:</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b-2">
                    <tr className="text-left">
                      <th className="pb-3 pr-4 font-semibold">Name</th>
                      <th className="pb-3 pr-4 font-semibold">Type</th>
                      <th className="pb-3 pr-4 font-semibold">Required</th>
                      <th className="pb-3 font-semibold">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {endpoint.params.map((param, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="py-3 pr-4 font-mono text-xs font-semibold">{param.name}</td>
                        <td className="py-3 pr-4 text-muted-foreground">{param.type}</td>
                        <td className="py-3 pr-4">
                          {param.required ? (
                            <span className="font-semibold text-destructive">Yes</span>
                          ) : (
                            <span className="text-muted-foreground">No</span>
                          )}
                        </td>
                        <td className="py-3 text-muted-foreground">{param.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
