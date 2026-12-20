import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Spinner } from "@/components/ui/spinner";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ArrowLeft, CreditCard, Shield, CheckCircle } from "lucide-react";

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

export default function MerchantSettings() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [stripePublicKey, setStripePublicKey] = useState("");
  const [stripeSecretKey, setStripeSecretKey] = useState("");

  const { data: profile, isLoading, error } = useQuery<MerchantProfile>({
    queryKey: ['/api/merchant/me'],
  });

  useEffect(() => {
    if (error) {
      navigate("/merchant/login");
    }
  }, [error, navigate]);

  useEffect(() => {
    if (profile?.stripePublicKey) {
      setStripePublicKey(profile.stripePublicKey);
    }
  }, [profile]);

  const updateStripeKeysMutation = useMutation({
    mutationFn: async (data: { publicKey: string; secretKey: string }) => {
      const res = await apiRequest('POST', '/api/merchant/stripe-keys', data);
      if (!res.ok) throw new Error('Failed to update Stripe keys');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/merchant/me'] });
      toast({ title: "Stripe Keys Updated", description: "Your Stripe integration is now configured." });
      setStripeSecretKey("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update Stripe keys", variant: "destructive" });
    },
  });

  const handleStripeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripePublicKey.startsWith('pk_')) {
      toast({ title: "Error", description: "Public key should start with pk_", variant: "destructive" });
      return;
    }
    
    if (!stripeSecretKey.startsWith('sk_') && !stripeSecretKey.startsWith('rk_')) {
      toast({ title: "Error", description: "Secret key should start with sk_ or rk_", variant: "destructive" });
      return;
    }
    
    updateStripeKeysMutation.mutate({ publicKey: stripePublicKey, secretKey: stripeSecretKey });
  };

  if (isLoading) {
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
      <main className="container mx-auto max-w-3xl px-4 py-8 pt-28">
        <div className="mb-8">
          <Link href="/merchant/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your merchant account settings</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Stripe Integration
            </CardTitle>
            <CardDescription>
              Connect your Stripe account to process payments through Payforme
            </CardDescription>
          </CardHeader>
          <CardContent>
            {profile.hasStripeSecretKey && (
              <div className="mb-6 flex items-center gap-2 rounded-lg bg-green-50 p-4 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                <CheckCircle className="h-5 w-5" />
                <span>Stripe is connected and ready to process payments</span>
              </div>
            )}
            
            <form onSubmit={handleStripeSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="stripePublicKey">Stripe Publishable Key</Label>
                <Input
                  id="stripePublicKey"
                  type="text"
                  placeholder="pk_live_... or pk_test_..."
                  value={stripePublicKey}
                  onChange={(e) => setStripePublicKey(e.target.value)}
                  required
                  data-testid="input-stripe-public-key"
                />
                <p className="text-xs text-muted-foreground">
                  Found in your Stripe Dashboard under Developers &gt; API Keys
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="stripeSecretKey">Stripe Secret Key</Label>
                <Input
                  id="stripeSecretKey"
                  type="password"
                  placeholder="sk_live_... or sk_test_..."
                  value={stripeSecretKey}
                  onChange={(e) => setStripeSecretKey(e.target.value)}
                  required
                  data-testid="input-stripe-secret-key"
                />
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Shield className="h-3 w-3" />
                  Your secret key is encrypted before storage
                </div>
              </div>

              <Button
                type="submit"
                disabled={updateStripeKeysMutation.isPending}
                data-testid="button-save-stripe-keys"
              >
                {updateStripeKeysMutation.isPending ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Saving...
                  </>
                ) : (
                  'Save Stripe Keys'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-muted-foreground">Business Name</Label>
              <p className="font-medium">{profile.businessName}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Email</Label>
              <p className="font-medium">{profile.email}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Website</Label>
              <p className="font-medium">{profile.website || 'Not set'}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Member Since</Label>
              <p className="font-medium">{new Date(profile.createdAt).toLocaleDateString()}</p>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
