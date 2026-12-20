import { LogoMark } from "@/components/Logo";
import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft,
  Check,
  Crown,
  Zap,
  Rocket,
  CreditCard,
  Shield,
  AlertCircle
} from "lucide-react";

interface SubscriptionTier {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  monthlyPrice: string;
  yearlyPrice: string;
  features: string[];
  transactionLimit: number | null;
  maxTransactionAmount: string | null;
  sortOrder: number;
}

interface MerchantSubscription {
  id: string;
  merchantId: string;
  tierId: string;
  status: string;
  billingCycle: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  tier: SubscriptionTier;
}

export default function MerchantSubscription() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const { data: merchant, isLoading: merchantLoading, error: merchantError } = useQuery({
    queryKey: ['/api/merchant/me'],
  });

  const { data: tiers, isLoading: tiersLoading } = useQuery<SubscriptionTier[]>({
    queryKey: ['/api/subscription-tiers'],
    enabled: !!merchant,
  });

  const { data: currentSubscription, isLoading: subLoading } = useQuery<MerchantSubscription | null>({
    queryKey: ['/api/merchant/subscription'],
    enabled: !!merchant,
  });

  const subscribeMutation = useMutation({
    mutationFn: async (data: { tierId: string; billingCycle: string }) => {
      const res = await apiRequest('POST', '/api/merchant/subscription', data);
      return res.json();
    },
    onSuccess: (data) => {
      if (data.requiresPayment && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        queryClient.invalidateQueries({ queryKey: ['/api/merchant/subscription'] });
        toast({
          title: "Subscription Updated",
          description: "Your subscription has been updated successfully.",
        });
        navigate('/merchant/dashboard');
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update subscription",
        variant: "destructive",
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/merchant/subscription/cancel', {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/merchant/subscription'] });
      toast({
        title: "Subscription Cancelled",
        description: "Your subscription will be cancelled at the end of the billing period.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to cancel subscription",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (merchantError) {
      navigate("/merchant/login");
    }
  }, [merchantError, navigate]);

  useEffect(() => {
    if (currentSubscription) {
      setSelectedTier(currentSubscription.tierId);
      setBillingCycle(currentSubscription.billingCycle as 'monthly' | 'yearly');
    }
  }, [currentSubscription]);

  if (merchantLoading || tiersLoading || subLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!merchant) {
    return null;
  }

  const getTierIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'free': return <Shield className="h-6 w-6" />;
      case 'entry': return <Zap className="h-6 w-6" />;
      case 'pro': return <Rocket className="h-6 w-6" />;
      default: return <Crown className="h-6 w-6" />;
    }
  };

  const getTierColor = (name: string) => {
    switch (name.toLowerCase()) {
      case 'free': return 'from-slate-500 to-slate-600';
      case 'entry': return 'from-blue-500 to-blue-600';
      case 'pro': return 'from-purple-500 to-purple-600';
      default: return 'from-amber-500 to-amber-600';
    }
  };

  const getPrice = (tier: SubscriptionTier) => {
    return billingCycle === 'yearly' ? tier.yearlyPrice : tier.monthlyPrice;
  };

  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    if (num === 0) return 'Free';
    return `$${num.toFixed(2)}`;
  };

  const handleSubscribe = () => {
    if (!selectedTier) return;
    subscribeMutation.mutate({ tierId: selectedTier, billingCycle });
  };

  const isCurrentPlan = (tierId: string) => {
    return currentSubscription?.tierId === tierId && currentSubscription?.status === 'active';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto flex items-center gap-4 px-4 py-4">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate('/merchant/dashboard')}
            data-testid="button-back-dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <LogoMark className="h-10 w-10" title="Payforme" />
          <div>
            <h1 className="text-xl font-bold">Subscription Plans</h1>
            <p className="text-sm text-muted-foreground">Choose the plan that's right for your business</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl px-4 py-8">
        {currentSubscription && currentSubscription.status === 'cancelled' && (
          <Card className="mb-6 border-amber-200 bg-amber-50">
            <CardContent className="flex items-center gap-3 py-4">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <div>
                <p className="font-medium text-amber-800">Subscription Ending</p>
                <p className="text-sm text-amber-700">
                  Your current plan will be cancelled at the end of your billing period. 
                  Select a new plan below to continue using premium features.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-full p-1 shadow-sm border">
            <RadioGroup
              value={billingCycle}
              onValueChange={(v) => setBillingCycle(v as 'monthly' | 'yearly')}
              className="flex"
            >
              <div className="flex items-center">
                <RadioGroupItem value="monthly" id="monthly" className="sr-only" />
                <Label
                  htmlFor="monthly"
                  className={`px-6 py-2 rounded-full cursor-pointer transition-all ${
                    billingCycle === 'monthly' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'hover:bg-muted'
                  }`}
                  data-testid="radio-monthly"
                >
                  Monthly
                </Label>
              </div>
              <div className="flex items-center">
                <RadioGroupItem value="yearly" id="yearly" className="sr-only" />
                <Label
                  htmlFor="yearly"
                  className={`px-6 py-2 rounded-full cursor-pointer transition-all flex items-center gap-2 ${
                    billingCycle === 'yearly' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'hover:bg-muted'
                  }`}
                  data-testid="radio-yearly"
                >
                  Yearly
                  <Badge variant="secondary" className="text-xs">Save 20%</Badge>
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        {(!tiers || tiers.length === 0) ? (
          <Card className="text-center py-12">
            <CardContent>
              <Crown className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No Plans Available</h3>
              <p className="text-muted-foreground">
                Subscription plans are being configured. Please check back later.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tiers.map((tier) => {
              const price = getPrice(tier);
              const isSelected = selectedTier === tier.id;
              const isCurrent = isCurrentPlan(tier.id);
              
              return (
                <Card 
                  key={tier.id} 
                  className={`relative cursor-pointer transition-all hover:shadow-lg ${
                    isSelected ? 'ring-2 ring-primary shadow-lg' : ''
                  } ${isCurrent ? 'border-green-300' : ''}`}
                  onClick={() => setSelectedTier(tier.id)}
                  data-testid={`card-tier-${tier.name}`}
                >
                  {isCurrent && (
                    <Badge 
                      className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600"
                    >
                      Current Plan
                    </Badge>
                  )}
                  
                  <CardHeader className="text-center pb-2">
                    <div className={`w-14 h-14 mx-auto rounded-full bg-gradient-to-br ${getTierColor(tier.name)} flex items-center justify-center text-white mb-3`}>
                      {getTierIcon(tier.name)}
                    </div>
                    <CardTitle className="text-xl">{tier.displayName}</CardTitle>
                    {tier.description && (
                      <CardDescription>{tier.description}</CardDescription>
                    )}
                  </CardHeader>
                  
                  <CardContent className="text-center">
                    <div className="mb-6">
                      <span className="text-4xl font-bold">{formatPrice(price)}</span>
                      {parseFloat(price) > 0 && (
                        <span className="text-muted-foreground">
                          /{billingCycle === 'yearly' ? 'year' : 'month'}
                        </span>
                      )}
                    </div>

                    {tier.transactionLimit && (
                      <p className="text-sm text-muted-foreground mb-2">
                        Up to {tier.transactionLimit.toLocaleString()} transactions/month
                      </p>
                    )}
                    {tier.maxTransactionAmount && (
                      <p className="text-sm text-muted-foreground mb-4">
                        Max ${parseFloat(tier.maxTransactionAmount).toLocaleString()} per transaction
                      </p>
                    )}

                    <div className="space-y-2 text-left">
                      {tier.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>

                  <CardFooter>
                    <Button 
                      className="w-full"
                      variant={isSelected ? "default" : "outline"}
                      disabled={isCurrent}
                      data-testid={`button-select-${tier.name}`}
                    >
                      {isCurrent ? 'Current Plan' : isSelected ? 'Selected' : 'Select'}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}

        {selectedTier && (!currentSubscription || selectedTier !== currentSubscription.tierId) && (
          <div className="mt-8 flex justify-center">
            <Card className="w-full max-w-md">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-muted-foreground">Selected Plan</span>
                  <span className="font-medium">
                    {tiers?.find(t => t.id === selectedTier)?.displayName}
                  </span>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-muted-foreground">Billing</span>
                  <span className="font-medium capitalize">{billingCycle}</span>
                </div>
                <div className="flex items-center justify-between mb-6 text-lg">
                  <span className="font-medium">Total</span>
                  <span className="font-bold">
                    {formatPrice(getPrice(tiers?.find(t => t.id === selectedTier)!))}
                    {parseFloat(getPrice(tiers?.find(t => t.id === selectedTier)!)) > 0 && (
                      <span className="text-sm font-normal text-muted-foreground">
                        /{billingCycle === 'yearly' ? 'year' : 'month'}
                      </span>
                    )}
                  </span>
                </div>
                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleSubscribe}
                  disabled={subscribeMutation.isPending}
                  data-testid="button-subscribe"
                >
                  {subscribeMutation.isPending ? (
                    <Spinner size="sm" className="mr-2" />
                  ) : (
                    <CreditCard className="h-4 w-4 mr-2" />
                  )}
                  {parseFloat(getPrice(tiers?.find(t => t.id === selectedTier)!)) > 0 
                    ? 'Continue to Payment' 
                    : 'Activate Free Plan'
                  }
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {currentSubscription && currentSubscription.status === 'active' && currentSubscription.tier.name !== 'free' && (
          <div className="mt-8 text-center">
            <Button 
              variant="ghost" 
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={() => cancelMutation.mutate()}
              disabled={cancelMutation.isPending}
              data-testid="button-cancel-subscription"
            >
              {cancelMutation.isPending ? <Spinner size="sm" className="mr-2" /> : null}
              Cancel Subscription
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
