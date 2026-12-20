import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Spinner } from "@/components/ui/spinner";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  Copy, 
  Key, 
  Settings,
  RefreshCw,
  LogOut,
  BarChart3,
  CreditCard,
  Crown,
  ArrowRight,
  Code,
  FileCode2,
  Check
} from "lucide-react";
import type { MerchantStats, PaymentRequestWithItems, SubscriptionTier } from "@shared/schema";

function ApiIntegrationCode({ apiKey }: { apiKey: string }) {
  const [copiedPython, setCopiedPython] = useState(false);
  const [copiedPhp, setCopiedPhp] = useState(false);
  const [copiedApiKey, setCopiedApiKey] = useState(false);

  const copyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedApiKey(true);
    setTimeout(() => setCopiedApiKey(false), 2000);
  };

  const pythonCode = `import requests

# Payforme API Integration - Python
API_KEY = "YOUR_API_KEY_HERE"  # Replace with your API key from dashboard
API_BASE = "https://your-app-url.replit.app/api"

def create_payment_request(buyer_email, payer_contact, items, payer_contact_type="email"):
    """Create a new payment request via Payforme API"""
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "buyerEmail": buyer_email,
        "payerContactType": payer_contact_type,
        "payerContact": payer_contact,
        "items": items  # List of {"name": str, "price": float, "quantity": int}
    }
    
    response = requests.post(
        f"{API_BASE}/payment-requests",
        json=payload,
        headers=headers
    )
    
    return response.json()

# Example usage
items = [
    {"name": "Product A", "price": 29.99, "quantity": 1},
    {"name": "Product B", "price": 15.00, "quantity": 2}
]

result = create_payment_request(
    buyer_email="buyer@example.com",
    payer_contact="payer@example.com",
    items=items
)
print(f"Payment URL: {result['paymentUrl']}")`;

  const phpCode = `<?php
// Payforme API Integration - PHP
$API_KEY = "YOUR_API_KEY_HERE";  // Replace with your API key from dashboard
$API_BASE = "https://your-app-url.replit.app/api";

function createPaymentRequest($buyerEmail, $payerContact, $items, $payerContactType = "email") {
    global $API_KEY, $API_BASE;
    
    $payload = [
        "buyerEmail" => $buyerEmail,
        "payerContactType" => $payerContactType,
        "payerContact" => $payerContact,
        "items" => $items  // Array of ["name" => str, "price" => float, "quantity" => int]
    ];
    
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL => "$API_BASE/payment-requests",
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_HTTPHEADER => [
            "Authorization: Bearer $API_KEY",
            "Content-Type: application/json"
        ]
    ]);
    
    $response = curl_exec($ch);
    curl_close($ch);
    
    return json_decode($response, true);
}

// Example usage
$items = [
    ["name" => "Product A", "price" => 29.99, "quantity" => 1],
    ["name" => "Product B", "price" => 15.00, "quantity" => 2]
];

$result = createPaymentRequest(
    "buyer@example.com",
    "payer@example.com", 
    $items
);
echo "Payment URL: " . $result["paymentUrl"];
?>`;

  const copyCode = (code: string, language: 'python' | 'php') => {
    navigator.clipboard.writeText(code);
    if (language === 'python') {
      setCopiedPython(true);
      setTimeout(() => setCopiedPython(false), 2000);
    } else {
      setCopiedPhp(true);
      setTimeout(() => setCopiedPhp(false), 2000);
    }
  };

  return (
    <Card className="mt-6" data-testid="card-api-integration">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code className="h-5 w-5" />
          API Integration Code
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          Use the code below to integrate Payforme into your application. Replace the API base URL with your actual app URL and use your API key.
        </p>
        
        <div className="flex items-center gap-2 mb-6 p-3 rounded-lg bg-muted/50 border">
          <Key className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <span className="text-sm font-medium">Your API Key:</span>
          <code className="flex-1 text-sm font-mono text-muted-foreground truncate">{apiKey.slice(0, 20)}...</code>
          <Button
            variant="outline"
            size="sm"
            onClick={copyApiKey}
            data-testid="button-copy-api-key-integration"
          >
            {copiedApiKey ? (
              <><Check className="h-4 w-4 mr-1" /> Copied</>
            ) : (
              <><Copy className="h-4 w-4 mr-1" /> Copy Key</>
            )}
          </Button>
        </div>

        <Tabs defaultValue="python" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-[300px]">
            <TabsTrigger value="python" className="flex items-center gap-1" data-testid="tab-python">
              <FileCode2 className="h-4 w-4" />
              Python
            </TabsTrigger>
            <TabsTrigger value="php" className="flex items-center gap-1" data-testid="tab-php">
              <FileCode2 className="h-4 w-4" />
              PHP
            </TabsTrigger>
          </TabsList>
          <TabsContent value="python" className="mt-4">
            <div className="relative">
              <pre className="rounded-lg bg-slate-900 p-4 text-sm text-slate-100 overflow-x-auto max-h-[400px] overflow-y-auto">
                <code>{pythonCode}</code>
              </pre>
              <Button
                variant="outline"
                size="sm"
                className="absolute top-2 right-2 bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                onClick={() => copyCode(pythonCode, 'python')}
                data-testid="button-copy-python"
              >
                {copiedPython ? (
                  <><Check className="h-4 w-4 mr-1" /> Copied</>
                ) : (
                  <><Copy className="h-4 w-4 mr-1" /> Copy</>
                )}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="php" className="mt-4">
            <div className="relative">
              <pre className="rounded-lg bg-slate-900 p-4 text-sm text-slate-100 overflow-x-auto max-h-[400px] overflow-y-auto">
                <code>{phpCode}</code>
              </pre>
              <Button
                variant="outline"
                size="sm"
                className="absolute top-2 right-2 bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                onClick={() => copyCode(phpCode, 'php')}
                data-testid="button-copy-php"
              >
                {copiedPhp ? (
                  <><Check className="h-4 w-4 mr-1" /> Copied</>
                ) : (
                  <><Copy className="h-4 w-4 mr-1" /> Copy</>
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

interface MerchantSubscription {
  id: string;
  merchantId: string;
  tierId: string;
  status: string;
  billingCycle: string;
  currentPeriodEnd: string | null;
  tier: SubscriptionTier & { features: string[] };
}

interface MerchantProfile {
  id: string;
  email: string;
  businessName: string;
  website: string | null;
  payformeApiKey: string;
  stripePublicKey: string | null;
  hasStripeSecretKey: boolean;
  createdAt: string;
}

export default function MerchantDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: profile, isLoading: profileLoading, error: profileError } = useQuery<MerchantProfile>({
    queryKey: ['/api/merchant/me'],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<MerchantStats>({
    queryKey: ['/api/merchant/stats'],
    enabled: !!profile,
  });

  const { data: subscription } = useQuery<MerchantSubscription | null>({
    queryKey: ['/api/merchant/subscription'],
    enabled: !!profile,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/merchant/logout', {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.clear();
      navigate("/merchant/login");
    },
  });

  const regenerateKeyMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/merchant/regenerate-api-key', {});
      if (!res.ok) throw new Error('Failed to regenerate key');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/merchant/me'] });
      toast({ title: "API Key Regenerated", description: "Your new API key is ready to use." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to regenerate API key", variant: "destructive" });
    },
  });

  useEffect(() => {
    if (profileError) {
      navigate("/merchant/login");
    }
  }, [profileError, navigate]);

  const copyApiKey = () => {
    if (profile?.payformeApiKey) {
      navigator.clipboard.writeText(profile.payformeApiKey);
      toast({ title: "Copied!", description: "API key copied to clipboard." });
    }
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto flex min-h-[60vh] items-center justify-center">
          <Spinner size="lg" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/20">
      <Header />
      <main className="container mx-auto max-w-7xl px-4 py-8 pt-28">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{profile.businessName}</h1>
            <p className="text-muted-foreground">{profile.email}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/merchant/settings">
              <Button variant="outline" data-testid="button-merchant-settings">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
            </Link>
            <Button variant="ghost" onClick={() => logoutMutation.mutate()} data-testid="button-merchant-logout">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card data-testid="card-total-revenue">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${stats?.totalRevenue?.toFixed(2) || '0.00'}
              </div>
              <p className="text-xs text-muted-foreground">
                From {stats?.completedPayments || 0} completed payments
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-total-transactions">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.totalTransactions || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                All payment requests
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-pending-payments">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">
                {stats?.pendingPayments || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Awaiting payment
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-avg-transaction">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${stats?.averageTransactionValue?.toFixed(2) || '0.00'}
              </div>
              <p className="text-xs text-muted-foreground">
                Per transaction
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Payforme API Key
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <code className="flex-1 rounded bg-muted px-3 py-2 text-sm font-mono break-all" data-testid="text-api-key">
                  {profile.payformeApiKey}
                </code>
                <Button variant="outline" size="icon" onClick={copyApiKey} data-testid="button-copy-api-key">
                  <Copy className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => regenerateKeyMutation.mutate()}
                  disabled={regenerateKeyMutation.isPending}
                  data-testid="button-regenerate-api-key"
                >
                  <RefreshCw className={`h-4 w-4 ${regenerateKeyMutation.isPending ? 'animate-spin' : ''}`} />
                </Button>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Use this key to authenticate API requests from your application.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Stripe Integration
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profile.hasStripeSecretKey ? (
                <div className="flex items-center gap-2">
                  <Badge variant="default" className="bg-green-600">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    Connected
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Public Key: {profile.stripePublicKey?.slice(0, 20)}...
                  </span>
                </div>
              ) : (
                <div>
                  <Badge variant="secondary">Not Connected</Badge>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Connect your Stripe account in Settings to process payments.
                  </p>
                </div>
              )}
              <Link href="/merchant/settings">
                <Button variant="outline" className="mt-4" data-testid="button-configure-stripe">
                  Configure Stripe
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6" data-testid="card-subscription">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5" />
              Subscription Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            {subscription ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white">
                    <Crown className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold">{subscription.tier?.displayName || 'Free'} Plan</p>
                    <div className="flex items-center gap-2">
                      <Badge variant={subscription.status === 'active' ? 'default' : 'secondary'}>
                        {subscription.status === 'active' ? 'Active' : subscription.status}
                      </Badge>
                      {subscription.currentPeriodEnd && (
                        <span className="text-sm text-muted-foreground">
                          Renews {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <Link href="/merchant/subscription">
                  <Button variant="outline" data-testid="button-manage-subscription">
                    Manage Plan
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">No Active Subscription</p>
                  <p className="text-sm text-muted-foreground">
                    Choose a plan to unlock premium features and higher transaction limits.
                  </p>
                </div>
                <Link href="/merchant/subscription">
                  <Button data-testid="button-choose-plan">
                    Choose a Plan
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <ApiIntegrationCode apiKey={profile.payformeApiKey} />

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            ) : stats?.recentTransactions && stats.recentTransactions.length > 0 ? (
              <div className="space-y-4">
                {stats.recentTransactions.map((tx) => (
                  <div 
                    key={tx.id} 
                    className="flex items-center justify-between rounded-lg border p-4"
                    data-testid={`transaction-${tx.id}`}
                  >
                    <div>
                      <p className="font-medium">{tx.buyerEmail}</p>
                      <p className="text-sm text-muted-foreground">
                        {tx.items.length} item(s) - {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold">${tx.total}</span>
                      <Badge variant={tx.status === 'paid' ? 'default' : 'secondary'}>
                        {tx.status === 'paid' ? (
                          <><CheckCircle className="mr-1 h-3 w-3" /> Paid</>
                        ) : (
                          <><Clock className="mr-1 h-3 w-3" /> Pending</>
                        )}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-muted-foreground">
                No transactions yet. Integrate Payforme to start receiving payments.
              </p>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
